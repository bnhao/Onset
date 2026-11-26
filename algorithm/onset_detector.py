#!/usr/bin/env python3
"""
Onset — v1 Contactless Sleep-Onset & Sliding-Window Wake Algorithm (Prototype)
Zero external dependencies (Python 3 stdlib only).

Architecture:
  1. Audio DSP (30s epochs, 15s hop):
     - 10 Hz RMS breathing envelope with adaptive noise-floor subtraction (fan/AC rejection)
     - Robust transient / sheet-rustling detector (MAD-based motion density)
     - Respiratory-band DFT (0.12 - 0.45 Hz => 7.2 - 27.0 br/min)
     - Respiratory Regularity Index (RRI): spectral concentration of breathing cadence
  2. Personal Awake Baseline:
     - Learns user's awake breathing rate during initial settling period
  3. Temporal State Machine (OnsetEngine):
     - LATENCY -> ASLEEP via sustained 5-minute confirmation + backdated onset lock
     - Hard wake reset on phone interaction or large movement
     - 15-minute sliding wake window avoiding Slow-Wave Sleep (SWS), capped by Circadian Anchor

Usage:
  python3 algorithm/onset_detector.py                 # Run full-night synthetic demo
  python3 algorithm/onset_detector.py --wav night.wav # Analyze a 16-bit mono WAV recording
"""

from __future__ import annotations

import argparse
import math
import random
import statistics
import struct
import wave
from dataclasses import dataclass
from typing import List, Optional, Tuple


# ---------------------------------------------------------------------------
# 1. Data Structures
# ---------------------------------------------------------------------------

@dataclass
class EpochFeatures:
    timestamp_min: float       # Minutes elapsed since "Engage Onset Sleep"
    breathing_rate_bpm: float  # Estimated breaths per minute
    regularity_index: float    # 0.0 (erratic/awake) .. 1.0 (metronomic/deep NREM)
    motion_density: float      # 0.0 (still) .. 1.0 (restless / tossing)
    phone_interacted: bool = False


@dataclass
class EngineDecision:
    timestamp_min: float
    state: str                 # LATENCY | ASLEEP | WAKE_WINDOW | ALARM_TRIGGERED
    sleep_score: float
    onset_locked_min: Optional[float]
    target_wake_min: Optional[float]
    alarm_reason: Optional[str] = None


# ---------------------------------------------------------------------------
# 2. Pure-Python DSP Feature Extractor (Maps 1:1 to Swift Accelerate / vDSP)
# ---------------------------------------------------------------------------

def extract_epoch_features(
    samples: List[float],
    sample_rate: int,
    timestamp_min: float,
    phone_interacted: bool = False,
) -> EpochFeatures:
    """Extract breathing rate, regularity, and motion density from a 30s audio buffer."""
    # Step A: Downsample into 10 Hz RMS envelope (100 ms frames)
    env_rate = 10
    frame_len = max(1, sample_rate // env_rate)
    num_frames = len(samples) // frame_len
    if num_frames < 50:
        return EpochFeatures(timestamp_min, 16.0, 0.0, 1.0, phone_interacted)

    rms: List[float] = []
    for i in range(num_frames):
        start = i * frame_len
        chunk = samples[start : start + frame_len]
        energy = sum(x * x for x in chunk) / frame_len
        rms.append(math.sqrt(energy))

    # Step B: Adaptive noise floor subtraction (20th percentile cancels steady fan/AC)
    sorted_rms = sorted(rms)
    noise_floor = sorted_rms[int(0.20 * len(sorted_rms))]
    clean_env = [max(0.0, v - noise_floor) for v in rms]

    # Step C: Motion / sheet-rustling transient density via Median Absolute Deviation
    med = statistics.median(clean_env)
    abs_devs = [abs(v - med) for v in clean_env]
    mad = statistics.median(abs_devs) + 1e-6
    burst_threshold = med + 4.5 * mad
    bursts = sum(1 for v in clean_env if v > burst_threshold)
    motion_density = min(1.0, bursts / max(1, len(clean_env) * 0.12))

    # Clip extreme transients so a single cough/rustle doesn't corrupt the breathing spectrum
    clipped = [min(v, burst_threshold) for v in clean_env]

    # Step D: Light moving-average smoothing (0.5s window) + zero-mean + Hann window
    smooth: List[float] = []
    for i in range(len(clipped)):
        lo = max(0, i - 2)
        hi = min(len(clipped), i + 3)
        smooth.append(sum(clipped[lo:hi]) / (hi - lo))

    mean_val = sum(smooth) / len(smooth)
    n = len(smooth)
    windowed = [
        (smooth[i] - mean_val) * (0.5 - 0.5 * math.cos(2.0 * math.pi * i / (n - 1)))
        for i in range(n)
    ]

    # Step E: Respiratory-band DFT (0.12 Hz .. 0.45 Hz => 7.2 .. 27.0 breaths/min)
    # Note: RMS envelope of inhale+exhale peaks at 1x or 2x breathing cadence depending on mic;
    # here we scan the fundamental respiratory band at 0.01 Hz resolution.
    freqs = [0.12 + k * 0.01 for k in range(34)]
    powers: List[float] = []
    for f in freqs:
        re = 0.0
        im = 0.0
        w = 2.0 * math.pi * f / env_rate
        for idx, val in enumerate(windowed):
            angle = w * idx
            re += val * math.cos(angle)
            im -= val * math.sin(angle)
        powers.append(re * re + im * im)

    total_power = sum(powers) + 1e-12
    peak_idx = max(range(len(powers)), key=lambda i: powers[i])
    peak_freq = freqs[peak_idx]
    breathing_rate_bpm = peak_freq * 60.0

    # Respiratory Regularity Index (RRI): fraction of band power tightly concentrated at peak (+/- 0.01 Hz)
    lo_bin = max(0, peak_idx - 1)
    hi_bin = min(len(powers), peak_idx + 2)
    peak_band_power = sum(powers[lo_bin:hi_bin])
    regularity_index = min(1.0, peak_band_power / total_power)

    return EpochFeatures(
        timestamp_min=timestamp_min,
        breathing_rate_bpm=round(breathing_rate_bpm, 2),
        regularity_index=round(regularity_index, 3),
        motion_density=round(motion_density, 3),
        phone_interacted=phone_interacted,
    )


# ---------------------------------------------------------------------------
# 3. Temporal Sleep-Onset & Sliding-Window Wake State Machine
# ---------------------------------------------------------------------------

class OnsetEngine:
    def __init__(
        self,
        target_sleep_min: float = 450.0,     # 7h 30m
        anchor_ceiling_min: float = 495.0,   # Hard ceiling (e.g., 8h 15m after bedtime)
        wake_window_min: float = 15.0,       # 15-min optimal wake window
        confirm_minutes: float = 5.0,        # Sustained stillness + rhythm required to lock onset
        epoch_step_min: float = 0.5,         # 30s epoch step
    ):
        self.target_sleep_min = target_sleep_min
        self.anchor_ceiling_min = anchor_ceiling_min
        self.wake_window_min = wake_window_min
        self.confirm_epochs = max(1, int(round(confirm_minutes / epoch_step_min)))
        self.epoch_step_min = epoch_step_min

        self.state = "LATENCY"
        self.baseline_rates: List[float] = []
        self.baseline_bpm: float = 16.0
        self.sleep_streak_start: Optional[float] = None
        self.sleep_streak_count: int = 0
        self.onset_locked_min: Optional[float] = None
        self.target_wake_min: Optional[float] = None

    def _compute_sleep_score(self, feat: EpochFeatures) -> float:
        if feat.phone_interacted:
            return 0.0

        # Breathing drop relative to personal awake baseline (needs >=10% drop to start scoring; 22% => 1.0)
        rate_drop = (self.baseline_bpm - feat.breathing_rate_bpm) / max(1.0, self.baseline_bpm)
        rate_component = max(0.0, min(1.0, (rate_drop - 0.08) / 0.16))

        # Regularity (RRI > 0.40 starts looking rhythmic; >= 0.70 is tightly metronomic)
        rri_component = max(0.0, min(1.0, (feat.regularity_index - 0.35) / 0.35))

        # Stillness
        stillness_component = max(0.0, 1.0 - feat.motion_density)

        return round(0.40 * rate_component + 0.40 * rri_component + 0.20 * stillness_component, 3)

    def _compute_light_sleep_cue(self, feat: EpochFeatures) -> float:
        """Higher score = lighter sleep / micro-arousal (safe to wake without SWS grogginess)."""
        # Deep SWS has very low breathing rate, very high regularity, near-zero motion.
        # Light sleep shows mild breathing variability, slightly higher rate, or subtle motion.
        rate_uptick = max(0.0, min(1.0, (feat.breathing_rate_bpm - 11.5) / 4.0))
        variability = max(0.0, min(1.0, (0.85 - feat.regularity_index) / 0.35))
        subtle_motion = max(0.0, min(1.0, feat.motion_density / 0.30))
        return round(0.35 * rate_uptick + 0.35 * variability + 0.30 * subtle_motion, 3)

    def step(self, feat: EpochFeatures) -> EngineDecision:
        if self.state == "ALARM_TRIGGERED":
            return EngineDecision(
                feat.timestamp_min, self.state, 0.0, self.onset_locked_min, self.target_wake_min
            )

        # Learn awake baseline during first 3 minutes while not already asleep
        if self.state == "LATENCY" and feat.timestamp_min <= 3.0 and not feat.phone_interacted:
            self.baseline_rates.append(feat.breathing_rate_bpm)
            self.baseline_bpm = statistics.median(self.baseline_rates)

        sleep_score = self._compute_sleep_score(feat)

        # Hard fail-safe: Circadian Anchor ceiling ALWAYS fires alarm even if onset never locked
        if feat.timestamp_min >= self.anchor_ceiling_min:
            self.state = "ALARM_TRIGGERED"
            return EngineDecision(
                feat.timestamp_min,
                self.state,
                sleep_score,
                self.onset_locked_min,
                self.anchor_ceiling_min,
                alarm_reason="Circadian Anchor hard ceiling reached",
            )

        # Phase 1: LATENCY -> confirm sustained sleep, then backdate onset
        if self.state == "LATENCY":
            if sleep_score >= 0.72 and feat.motion_density < 0.25 and not feat.phone_interacted:
                if self.sleep_streak_count == 0:
                    self.sleep_streak_start = feat.timestamp_min
                self.sleep_streak_count += 1
                if self.sleep_streak_count >= self.confirm_epochs:
                    self.onset_locked_min = self.sleep_streak_start
                    self.target_wake_min = min(
                        self.onset_locked_min + self.target_sleep_min,
                        self.anchor_ceiling_min,
                    )
                    self.state = "ASLEEP"
            else:
                self.sleep_streak_count = 0
                self.sleep_streak_start = None

            return EngineDecision(
                feat.timestamp_min, self.state, sleep_score, self.onset_locked_min, self.target_wake_min
            )

        # Phase 2: ASLEEP -> wait for 15-minute sliding wake window
        assert self.target_wake_min is not None
        window_start = self.target_wake_min - self.wake_window_min
        if self.state == "ASLEEP" and feat.timestamp_min >= window_start:
            self.state = "WAKE_WINDOW"

        # Phase 3: WAKE_WINDOW -> fire on first light-sleep cue or exact target_wake_min
        if self.state == "WAKE_WINDOW":
            light_score = self._compute_light_sleep_cue(feat)
            if light_score >= 0.55:
                self.state = "ALARM_TRIGGERED"
                return EngineDecision(
                    feat.timestamp_min,
                    self.state,
                    sleep_score,
                    self.onset_locked_min,
                    self.target_wake_min,
                    alarm_reason=f"Optimal light-sleep wake cue (score={light_score})",
                )
            if feat.timestamp_min >= self.target_wake_min:
                self.state = "ALARM_TRIGGERED"
                return EngineDecision(
                    feat.timestamp_min,
                    self.state,
                    sleep_score,
                    self.onset_locked_min,
                    self.target_wake_min,
                    alarm_reason="100% target sleep duration completed",
                )

        return EngineDecision(
            feat.timestamp_min, self.state, sleep_score, self.onset_locked_min, self.target_wake_min
        )


# ---------------------------------------------------------------------------
# 4. Synthetic Night Generator & Real WAV Runner
# ---------------------------------------------------------------------------

def synthesize_epoch_audio(
    bpm: float,
    regularity: float,
    motion_bursts: int,
    sample_rate: int = 4000,
    duration_sec: int = 30,
    rng: Optional[random.Random] = None,
) -> List[float]:
    """Generate a realistic 30s audio epoch (fan hum + breathing + optional rustling)."""
    rng = rng or random.Random(42)
    n = sample_rate * duration_sec
    f_breath = bpm / 60.0
    samples: List[float] = []
    phase = 0.0
    dt = 1.0 / sample_rate

    burst_centers = [rng.randint(0, n - 1) for _ in range(motion_bursts)]
    cur_f = f_breath
    pause_mult = 1.0
    for i in range(n):
        # Awake breathing has irregular pauses, sighs, and variable breath lengths
        if i % (sample_rate * 2) == 0:
            jitter = (1.0 - regularity) * rng.uniform(-0.12, 0.14)
            cur_f = max(0.10, f_breath + jitter)
            pause_mult = 0.2 if (regularity < 0.5 and rng.random() < 0.25) else 1.0
        phase += 2.0 * math.pi * cur_f * dt

        # Breath airflow envelope (0..1) modulated onto broadband noise + steady fan hum
        breath_env = pause_mult * (0.5 * (1.0 + math.sin(phase)) ** 2)
        white = rng.uniform(-1.0, 1.0)
        fan_hum = 0.03 * white
        breath_sound = (0.14 * breath_env) * white
        val = fan_hum + breath_sound

        # Inject rustling transient bursts
        for c in burst_centers:
            if abs(i - c) < int(0.35 * sample_rate):
                val += 0.55 * rng.uniform(-1.0, 1.0)
                break
        samples.append(val)
    return samples


def run_synthetic_demo() -> None:
    print("=== Onset v1 Contactless Algorithm — Full-Night Simulation ===")
    print("Target sleep: 7h 30m (450m) | Circadian Anchor: 8h 15m (495m) | Wake window: 15m\n")

    engine = OnsetEngine(target_sleep_min=450.0, anchor_ceiling_min=495.0, wake_window_min=15.0)
    rng = random.Random(7)

    # Simulate an entire night at 0.5 min (30s) intervals:
    #   0-8m   : Awake settling in bed (irregular 16.5 br/min + rustling)
    #   8-14m  : Quiet motionless wake! (still, but irregular breathing — must NOT false-trigger)
    #   14-456m: True sleep (deep SWS cycles: 11.5-12.5 br/min, metronomic regularity)
    #   456m+  : Transitions to light sleep inside wake window (449..464m)
    prev_state = None
    for step_idx in range(0, 960):
        t_min = step_idx * 0.5
        if t_min < 8.0:
            samples = synthesize_epoch_audio(16.5, regularity=0.25, motion_bursts=3, rng=rng)
            feat = extract_epoch_features(samples, 4000, t_min)
        elif t_min < 14.0:
            # Hard test case: lying completely still while still awake!
            samples = synthesize_epoch_audio(15.2, regularity=0.30, motion_bursts=0, rng=rng)
            feat = extract_epoch_features(samples, 4000, t_min)
        elif t_min < 456.0:
            # Fast-forward middle of sleep with realistic feature profile (same DSP schema)
            if t_min < 22.0 or t_min > 445.0:
                samples = synthesize_epoch_audio(12.0, regularity=0.95, motion_bursts=0, rng=rng)
                feat = extract_epoch_features(samples, 4000, t_min)
            else:
                feat = EpochFeatures(t_min, 11.8, 0.90, 0.0)
        else:
            # Light sleep transition inside wake window
            samples = synthesize_epoch_audio(14.5, regularity=0.55, motion_bursts=1, rng=rng)
            feat = extract_epoch_features(samples, 4000, t_min)

        decision = engine.step(feat)

        # Print key transitions & sample snapshots
        if decision.state != prev_state or t_min in (0.0, 5.0, 11.0, 14.0, 19.0, 449.0):
            print(
                f"t={t_min:5.1f}m | state={decision.state:<15} | "
                f"br={feat.breathing_rate_bpm:4.1f}/m | RRI={feat.regularity_index:.2f} | "
                f"motion={feat.motion_density:.2f} | score={decision.sleep_score:.2f}"
            )
            if decision.state == "ASLEEP" and prev_state == "LATENCY":
                print(
                    f"  --> SLEEP ONSET LOCKED (backdated to t={decision.onset_locked_min:.1f}m; "
                    f"true onset=14.0m) | target wake={decision.target_wake_min:.1f}m"
                )
            if decision.alarm_reason:
                actual_sleep = decision.timestamp_min - (decision.onset_locked_min or 0.0)
                print(f"  --> WAKE FIRED at t={decision.timestamp_min:.1f}m: {decision.alarm_reason}")
                print(f"      Delivered biological sleep: {actual_sleep:.1f}m ({actual_sleep/60:.2f}h)")
                break
            prev_state = decision.state


def run_wav_file(path: str, target_min: float, anchor_min: float) -> None:
    with wave.open(path, "rb") as wf:
        if wf.getnchannels() != 1 or wf.getsampwidth() != 2:
            raise ValueError("Please provide a 16-bit mono WAV file.")
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
        samples = [s / 32768.0 for (s,) in struct.iter_unpack("<h", raw)]

    engine = OnsetEngine(target_sleep_min=target_min, anchor_ceiling_min=anchor_min)
    epoch_len = sr * 30
    hop_len = sr * 30
    for idx, start in enumerate(range(0, len(samples) - epoch_len + 1, hop_len)):
        t_min = idx * 0.5
        feat = extract_epoch_features(samples[start : start + epoch_len], sr, t_min)
        decision = engine.step(feat)
        print(
            f"t={t_min:5.1f}m | {decision.state:<15} | br={feat.breathing_rate_bpm:4.1f}/m | "
            f"RRI={feat.regularity_index:.2f} | motion={feat.motion_density:.2f} | score={decision.sleep_score:.2f}"
        )
        if decision.state == "ALARM_TRIGGERED":
            print(f"ALARM: {decision.alarm_reason}")
            break


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Onset v1 Sleep-Onset Prototype")
    parser.add_argument("--wav", type=str, help="Path to 16-bit mono WAV file")
    parser.add_argument("--target", type=float, default=450.0, help="Target sleep duration in minutes")
    parser.add_argument("--anchor", type=float, default=495.0, help="Circadian Anchor ceiling in minutes")
    args = parser.parse_args()

    if args.wav:
        run_wav_file(args.wav, args.target, args.anchor)
    else:
        run_synthetic_demo()
