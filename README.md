# Onset — Sleep Duration Management

> **Stop tracking sleep. Start engineering it.**  
> The first smart alarm that counts forward from when you actually fall asleep — not when you set it. Best with **Apple Watch** (heart rate + motion), with an iPhone **nightstand mode (beta)** for people who don't sleep in a watch. Everything runs on your devices.

---

## ⚡ The Paradigm Shift

Traditional alarms make an assumption that is biologically broken: **that you fall asleep the instant your head hits the pillow.**

* **The Sleep Latency Gap:** The average human takes 10 to 20 minutes to transition from wakefulness to genuine sleep. Fixed-time alarms ignore this gap, creating an accumulated weekly sleep deficit of ~2.3 hours.
* **Orthosomnia (Sleep Math Anxiety):** Lying in bed calculating *"If I fall asleep right now, I'll get 6 hours and 43 minutes"* spikes cortisol, engages the sympathetic nervous system, and pushes sleep onset even further away.
* **The Onset Solution:** Onset passively lowers cortisol by stripping the clock from your pre-sleep routine. It waits for biometric confirmation of sleep onset before initiating your target biological duration.
* **Circadian Anchoring:** A configurable hard-ceiling wake-up time prevents schedule drift and jetlag-like phase delays, ensuring you remain anchored to your natural circadian rhythm.

---

## 📱 Features

- **Interactive Live Demo:** Experience the 5 stages of the biological sleep lifecycle in-browser:
  1. *Setup:* Target sleep duration + Circadian Anchor fail-safe.
  2. *Latency Gap:* Clock suppressed, cortisol dropping, awaiting loss of consciousness.
  3. *Sleep Onset Detected:* Apple Watch heart rate and stillness (or iPhone breathing in nightstand mode) confirm sleep onset; timer engages.
  4. *Sliding Window:* Tracks respiratory stability and light-sleep transitions to avoid Slow-Wave Sleep (SWS) awakenings, protecting Human Growth Hormone (HGH) release.
  5. *Optimal Wake:* Gentle progressive acoustic wake sequence during light sleep.
- **Pure OLED Black Minimalist UI:** One input, one button, pure black screen (`#000000`) with zero visual light pollution to prevent melatonin suppression — fully compatible with Airplane Mode.
- **Priority Waitlist System:** Submittable waitlist with real email validation, persona selection (*Overloaded Developer*, *Shift Worker*, *Biohacker*), phone setup preference, and browser local storage persistence.
- **Internationalization (i18n):** Complete runtime English (`en`) and French (`fr`) translations powered by `react-i18next`.
- **High Performance:** Below-the-fold components are lazy loaded via `React.lazy` and `Suspense` into distinct production chunks.

---

## 🛠️ 1.0 Architecture (Watch-first, iPhone nightstand beta)

> **Why Watch-first:** on real nights measured against Apple Sleep, Watch onset landed within ~5 minutes on 4 of 5 nights, while iPhone nightstand mode was within 2 minutes on 2 of 3 nights but 71 minutes late on the third. Until nightstand mode has a larger validated sample, 1.0 leads with the Watch and labels the phone mode as beta. See the app repo (`bnhao/onset-alarm-ios`, `HANDOFF.md`).

* **Primary Mode (Apple Watch):** **Wrist heart rate + CoreMotion**
  * Detects the drop into a settled heart rate and stillness, then starts the target duration.
  * Smart wake window in the final 15 minutes; the alarm rings on both the Watch and the iPhone (AlarmKit).
  * Workouts used for live heart rate are always discarded, never saved to Apple Health.
* **Nightstand Mode (beta, no Watch):** **iPhone microphone breathing + optional on-mattress CoreMotion**
  * Analyzes breathing cadence and stillness in memory; never saves raw bedroom audio.
  * Works fully offline in airplane mode.
  * Recommended with a latest wake time as a safety net while accuracy is validated.

---

## 🚀 Tech Stack

* **Framework:** [React 18](https://react.dev/) + [Vite 6](https://vitejs.dev/)
* **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) with `@tailwindcss/vite`
* **Animations:** [Framer Motion](https://www.framer.com/motion/)
* **i18n:** `react-i18next` + `i18next-browser-languagedetector`
* **Icons:** Inline optimized SVG icons

---

## 💻 Getting Started

### Prerequisites

* Node.js 18+
* npm or pnpm / yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/bnhao/Onset.git
cd Onset

# Install dependencies
npm install
```

### Development

```bash
# Start Vite development server
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
# Compile and bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 📄 License

MIT License © 2027 Onset. Engineered for sleep.

