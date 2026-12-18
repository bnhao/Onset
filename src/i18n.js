import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      nav: {
        skip: 'Skip to main content',
        problem: 'Problem',
        solution: 'How it works',
        demo: 'Walkthrough',
        personas: "Who it's for",
        tech: 'Sensing',
        joinWaitlist: 'Join waitlist',
        menu: 'Menu',
      },
      hero: {
        headline: 'The alarm that starts when you fall asleep',
        sub: 'Onset waits until you actually fall asleep, then counts your full night from there. Best with Apple Watch, and it works from your nightstand too.',
        ctaSub: 'iPhone and Apple Watch beta in Q1 2027',
        tryDemo: 'Walk through a night',
        sceneAlt: 'A dark bedroom at 1 a.m. with a phone face-down on a wooden nightstand beside a dim bedside lamp',
        tonight: 'Tonight: 7h 30m counted from sleep onset',
        offlineNote: 'Processed on your devices',
      },
      timeline: {
        awake: 'Awake',
        light: 'Light',
        deep: 'Deep',
        inBed: 'In bed',
        asleep: 'Asleep',
        wake: 'Wake',
        wakeWindow: '15m wake window',
        latest: 'Latest wake',
        fallingAsleep: 'Falling asleep',
        anchorHit: 'Capped by latest wake',
      },
      waitlist: {
        title: 'Join the iOS beta waitlist',
        subtitle: 'Tell us how you sleep and what you will track it with. We will send an immediate confirmation to your inbox and invite you in waves as beta slots open.',
        emailLabel: 'Email address',
        emailHint: 'We will send your waitlist confirmation here.',
        emailPlaceholder: 'you@example.com',
        submitButton: 'Join waitlist',
        submitting: 'Sending…',
        roleLabel: 'Which sounds closest to you?',
        roles: {
          developer: 'Developer or night owl',
          shiftWorker: 'Shift worker',
          biohacker: 'Athlete or recovery-focused',
          other: 'Light or anxious sleeper',
        },
        deviceLabel: 'What you will sleep with',
        devices: {
          nightstand: 'iPhone on the nightstand',
          mattress: 'iPhone near the pillow',
          appleWatch: 'Apple Watch',
        },
        successTitle: "You're on the waitlist",
        successEmailSent: 'We just sent a confirmation email to {{email}} with your beta spot details.',
        successSimulated: 'Spot reserved for {{email}}. Your confirmation is queued for the iOS TestFlight beta.',
        resendNote: 'Check your spam folder if it does not arrive within a minute.',
        sharePrompt: 'Know someone losing sleep to the clock?',
        copyLink: 'Copy invite link',
        linkCopied: 'Link copied',
        resetForm: 'Use a different email',
        validation: {
          errorLabel: 'Error',
          invalidEmail: 'Enter an email address in the format you@example.com.',
          emptyEmail: 'Enter your email address to receive your confirmation.',
          serverError: 'Could not complete signup right now. Try again in a moment.',
        },
        privacyNote: 'One confirmation email now, one invite when the beta opens. Your sleep data never leaves your devices.',
      },
      demo: {
        headline: 'Walk through one night',
        sub: 'Adjust the sleep duration or latest wake time on the phone, then step through how Onset handles the night from lights out to waking in light sleep.',
        setupTitle: 'Tonight',
        durationLabel: 'Target sleep',
        circadianAnchorLabel: 'Latest wake time',
        cycleAnchorAria: 'Change latest wake time ({{time}})',
        anchorActive: 'Wakes you by {{time}} even if sleep comes late',
        anchorOff: 'Counts full duration with no hard cutoff',
        hardwareStatus: 'Microphone ready',
        airplaneBadge: 'On-device',
        signalQuality: 'Airplane mode',
        startSleepBtn: 'Start night',
        stopSleepBtn: 'End night',
        tapToInspect: 'Inspect live sensor readings',
        hideInspect: 'Hide sensor readings',
        simulationControls: 'Night stages',
        phase: 'Stage {{n}} of 5',
        prev: 'Previous stage',
        next: 'Next stage',
        reset: 'Back to setup',
        phoneStatus: {
          latency: 'Listening for sleep onset',
          onset: 'Asleep at 23:44',
          sliding: 'In 15m wake window',
          wake: 'Waking gently',
        },
        stages: {
          setup: {
            name: 'Setup',
            desc: 'Pick the hours of actual sleep you want, set an optional latest wake time, and tap Engage on your Apple Watch, or set your iPhone face-down on the nightstand.',
          },
          latency: {
            name: 'Falling asleep',
            desc: 'The screen goes pure black and hides the clock. Onset follows your heart rate and stillness (or your breathing, in nightstand mode) while you unwind, without counting these minutes against your night.',
          },
          onset: {
            name: 'Onset (+14m)',
            desc: 'At 23:44 your heart rate settles into a steady light-sleep rhythm and movement stops. Your {{duration}} countdown begins here.',
          },
          sliding: {
            name: 'Wake window',
            desc: 'In the final 15 minutes before {{wake}}, Onset watches for a transition into light sleep so the alarm never pulls you out of deep slow-wave sleep.',
          },
          wake: {
            name: 'Gentle wake',
            desc: 'A gradual acoustic chime brings you up at {{wake}} in light sleep, with the full {{asleep}} of real sleep behind you.',
          },
        },
        telemetry: {
          breathingRate: 'Breathing',
          cadenceStability: 'Rhythm stability',
          inBed: 'Time in bed',
          asleep: 'Actual sleep',
          traditionalComparison: 'That same night on a fixed alarm',
          tradAlarmLoss: 'A fixed {{duration}} alarm set at 23:30 rings at {{fixedWake}}, shorting you the 14 minutes spent falling asleep.',
          onsetGuaranteed: 'Onset starts counting at 23:44 and wakes you at {{wake}} after {{asleep}} asleep.',
          onsetCapped: 'Your {{anchor}} latest wake time stepped in so your morning schedule stayed intact ({{asleep}} asleep).',
          stateLabels: {
            awake: 'Awake',
            fallingAsleep: 'Settling',
            lightSleep: 'Light sleep',
            deepSleep: 'Deep sleep',
          },
        },
      },
      agitation: {
        headline: 'Your alarm assumes you fell asleep the moment you set it',
        intro: 'Every fixed alarm measures time in bed, not time asleep. That quiet mismatch compounds every week.',
        stats: {
          latency: {
            value: '10–20m',
            label: 'Typical time to fall asleep',
            desc: 'Counted as sleep by every fixed alarm',
          },
          realSleep: {
            value: '6h 40m',
            label: 'Actual sleep inside a “7-hour” alarm',
            desc: 'Before accounting for brief wake-ups overnight',
          },
          debt: {
            value: '2.3 h',
            label: 'Shorted every single week',
            desc: 'Nearly ten hours of lost recovery a month',
          },
        },
        latencyGap: {
          title: 'The uncounted gap',
          desc: 'Setting an alarm for 7:00 a.m. at midnight only gives you seven hours if you lose consciousness in zero seconds. In practice, sleep arrives fifteen or twenty minutes later—and your morning alarm never gives that window back.',
        },
        orthosomnia: {
          title: 'Clock-watching math',
          desc: 'Lying in the dark calculating “if I fall asleep right now, I still get 6 hours and 12 minutes” raises sympathetic arousal and cortisol. Checking the clock actively pushes sleep further away.',
        },
      },
      solution: {
        headline: 'Built around when sleep actually starts',
        features: {
          latencyTracking: {
            title: 'Counts forward from sleep onset',
            desc: 'Your Apple Watch detects the shift into a settled heart rate and quiet stillness (or, without a Watch, your iPhone listens for steady sleep breathing), then Onset starts the duration you asked for.',
            detail: 'Take ten minutes or forty—your sleep duration stays intact, with no mental math in the dark.',
          },
          circadianAnchoring: {
            title: 'Protected by a latest wake time',
            desc: 'Set the latest time you can afford to wake up. If sleep comes unusually late, Onset still wakes you on time so you never miss a morning commitment.',
            detail: 'Your target duration leads most nights; the latest wake time only steps in when needed.',
          },
          minimalistUI: {
            title: 'One duration, one tap, pure black',
            desc: 'Ask for the sleep you need and set the phone down. OLED pixels turn completely off—no glowing clock, no readiness score, no morning guilt graph.',
            detail: 'Designed to disappear at night so bedroom light never suppresses melatonin.',
          },
        },
      },
      personas: {
        headline: "For people who can't afford a short night",
        painLabel: 'What happens now',
        helpLabel: 'With Onset',
        cards: {
          developer: {
            title: 'Developers & night owls',
            pain: 'You close the laptop at 1:30 a.m. with your mind still racing, set an alarm for 8:30, and lose half an hour unwinding while the clock ticks.',
            solution: 'Ask for 7 hours and Onset waits until your breathing settles before starting the clock, with an 8:45 latest wake time as backup.',
            tag: 'Late nights',
          },
          shiftWorker: {
            title: 'Shift workers',
            pain: 'Rotating schedules make falling asleep unpredictable. Lying awake for 35 minutes cuts straight into an already tight recovery window.',
            solution: 'Lock in a hard latest wake time for your next shift while making sure every possible minute is counted from real sleep.',
            tag: 'Rotating hours',
          },
          biohacker: {
            title: 'Athletes & light sleepers',
            pain: 'Getting yanked out of slow-wave sleep leaves you groggy for hours, and a fixed alarm has no idea which stage you are in.',
            solution: 'A 15-minute wake window aims for light sleep, using the Apple Watch you already train with.',
            tag: 'Clean recovery',
          },
        },
      },
      tech: {
        headline: 'Your Watch knows when you fall asleep',
        notice: {
          title: 'Best with Apple Watch, works without it',
          desc: 'Your Apple Watch reads the moment your heart rate settles and you go still, which is the most accurate way Onset detects sleep. No Watch? Nightstand mode listens for your breathing from your iPhone instead. Either way, everything is processed on your devices and no bedroom audio is ever recorded or uploaded.',
        },
        watch: {
          badge: 'Recommended',
          title: 'On your wrist',
          desc: 'Wear your Apple Watch to bed. Onset follows your heart rate and movement as you settle, starts counting at sleep onset, and rings on both your wrist and your iPhone.',
          specs: [
            'Heart rate and motion from the Watch you already own',
            '15-minute light-sleep wake window',
            'Alarm on your wrist and your iPhone',
            'Nothing saved to Apple Health or sent to the cloud',
          ],
        },
        nightstand: {
          badge: 'Beta',
          title: 'On the nightstand',
          desc: 'No Watch, or prefer not to sleep in one? Place your iPhone within arm’s reach and Onset listens for steady sleep breathing through the built-in microphone. In a noisy or shared room, rest it on the corner of the mattress to add motion sensing. Nightstand mode is still in beta, so set a latest wake time as a safety net.',
          specs: [
            'Contactless breathing and stillness detection',
            'Optional on-mattress motion sensing for noisy rooms',
            'Works offline in airplane mode',
            'Zero audio saved to disk or sent to the cloud',
          ],
        },
      },
      footer: {
        copy: '© 2027 Onset. Built for quiet nights.',
        privacy: 'Privacy',
        support: 'Support',
      },
    },
  },
  fr: {
    translation: {
      nav: {
        skip: 'Aller au contenu principal',
        problem: 'Problème',
        solution: 'Fonctionnement',
        demo: 'Simulation',
        personas: 'Pour qui',
        tech: 'Capteurs',
        joinWaitlist: "Liste d'attente",
        menu: 'Menu',
      },
      hero: {
        headline: 'Le réveil qui démarre quand vous vous endormez',
        sub: 'Onset attend que vous soyez vraiment endormi, puis compte votre nuit complète à partir de cet instant. Idéal avec l’Apple Watch, et possible depuis la table de chevet.',
        ctaSub: 'Bêta iPhone et Apple Watch au T1 2027',
        tryDemo: 'Parcourir une nuit',
        sceneAlt: 'Une chambre sombre à 1 h du matin avec un téléphone posé face contre une table de chevet en bois près d’une lampe tamisée',
        tonight: 'Cette nuit : 7h 30m comptées dès l’endormissement',
        offlineNote: 'Traité sur vos appareils',
      },
      timeline: {
        awake: 'Éveil',
        light: 'Léger',
        deep: 'Profond',
        inBed: 'Au lit',
        asleep: 'Endormi',
        wake: 'Réveil',
        wakeWindow: 'Fenêtre 15 min',
        latest: 'Au plus tard',
        fallingAsleep: 'Endormissement',
        anchorHit: 'Limité par l’heure max',
      },
      waitlist: {
        title: 'Rejoindre la bêta iOS',
        subtitle: 'Indiquez votre profil et l’appareil que vous utiliserez. Nous vous envoyons immédiatement un e-mail de confirmation et ouvrons les accès par vagues.',
        emailLabel: 'Adresse e-mail',
        emailHint: 'Votre confirmation d’inscription sera envoyée à cette adresse.',
        emailPlaceholder: 'vous@exemple.fr',
        submitButton: "S'inscrire",
        submitting: 'Envoi…',
        roleLabel: 'Quel profil vous correspond le mieux ?',
        roles: {
          developer: 'Développeur ou couche-tard',
          shiftWorker: 'Horaires décalés',
          biohacker: 'Athlète ou récupération',
          other: 'Sommeil léger ou anxieux',
        },
        deviceLabel: 'Avec quoi dormirez-vous',
        devices: {
          nightstand: 'iPhone sur la table de chevet',
          mattress: 'iPhone près de l’oreiller',
          appleWatch: 'Apple Watch',
        },
        successTitle: 'Vous êtes sur la liste',
        successEmailSent: 'Un e-mail de confirmation vient d’être envoyé à {{email}} avec le récapitulatif de votre inscription.',
        successSimulated: 'Place réservée pour {{email}}. Vous recevrez votre invitation dès l’ouverture de la bêta iOS.',
        resendNote: 'Vérifiez vos courriers indésirables si rien n’apparaît d’ici une minute.',
        sharePrompt: 'Un proche perd du sommeil à regarder l’heure ?',
        copyLink: "Copier le lien d'invitation",
        linkCopied: 'Lien copié',
        resetForm: 'Utiliser une autre adresse',
        validation: {
          errorLabel: 'Erreur',
          invalidEmail: 'Saisissez une adresse au format vous@exemple.fr.',
          emptyEmail: 'Saisissez votre adresse e-mail pour recevoir la confirmation.',
          serverError: 'Inscription momentanément indisponible. Réessayez dans un instant.',
        },
        privacyNote: 'Un e-mail de confirmation maintenant, une invitation à l’ouverture de la bêta. Vos données de sommeil restent sur vos appareils.',
      },
      demo: {
        headline: 'Parcourez une nuit complète',
        sub: 'Ajustez la durée de sommeil ou l’heure limite sur le téléphone, puis observez comment Onset accompagne la nuit jusqu’au réveil en sommeil léger.',
        setupTitle: 'Cette nuit',
        durationLabel: 'Sommeil visé',
        circadianAnchorLabel: 'Réveil au plus tard',
        cycleAnchorAria: "Modifier l'heure maximale de réveil ({{time}})",
        anchorActive: 'Réveil garanti avant {{time}} même si le sommeil tarde',
        anchorOff: 'Compte toute la durée sans heure limite',
        hardwareStatus: 'Microphone prêt',
        airplaneBadge: 'Local',
        signalQuality: 'Mode avion',
        startSleepBtn: 'Commencer la nuit',
        stopSleepBtn: 'Terminer la nuit',
        tapToInspect: 'Voir les mesures en direct',
        hideInspect: 'Masquer les mesures',
        simulationControls: 'Étapes de la nuit',
        phase: 'Étape {{n}} sur 5',
        prev: 'Étape précédente',
        next: 'Étape suivante',
        reset: 'Retour au réglage',
        phoneStatus: {
          latency: 'Écoute de l’endormissement',
          onset: 'Endormi à 23:44',
          sliding: 'Fenêtre de réveil (15 min)',
          wake: 'Réveil progressif',
        },
        stages: {
          setup: {
            name: 'Réglage',
            desc: 'Choisissez vos heures de vrai sommeil, fixez si besoin une heure maximale, puis touchez Démarrer sur votre Apple Watch ou posez l’iPhone face contre la table de chevet.',
          },
          latency: {
            name: 'Endormissement',
            desc: 'L’écran devient totalement noir et masque l’heure. Onset suit votre fréquence cardiaque et votre immobilité (ou votre respiration, en mode table de chevet) sans décompter ces minutes de votre nuit.',
          },
          onset: {
            name: 'Sommeil (+14 min)',
            desc: 'À 23:44, le rythme cardiaque se stabilise en sommeil léger et les mouvements cessent. Votre décompte de {{duration}} démarre ici.',
          },
          sliding: {
            name: 'Fenêtre de réveil',
            desc: 'Dans les 15 dernières minutes avant {{wake}}, Onset attend une phase de sommeil léger pour éviter un réveil brutal en sommeil profond.',
          },
          wake: {
            name: 'Réveil doux',
            desc: 'Un son progressif vous éveille à {{wake}} en sommeil léger, après {{asleep}} de sommeil effectif.',
          },
        },
        telemetry: {
          breathingRate: 'Respiration',
          cadenceStability: 'Stabilité du rythme',
          inBed: 'Temps au lit',
          asleep: 'Sommeil réel',
          traditionalComparison: 'La même nuit avec un réveil classique',
          tradAlarmLoss: 'Un réveil fixe de {{duration}} réglé à 23:30 sonne à {{fixedWake}} et vous ampute des 14 minutes passées à trouver le sommeil.',
          onsetGuaranteed: 'Onset démarre à 23:44 et vous réveille à {{wake}}, après {{asleep}} de vrai sommeil.',
          onsetCapped: 'Votre limite de {{anchor}} a protégé votre matinée ({{asleep}} de sommeil réel).',
          stateLabels: {
            awake: 'Éveillé',
            fallingAsleep: 'Apaisement',
            lightSleep: 'Sommeil léger',
            deepSleep: 'Sommeil profond',
          },
        },
      },
      agitation: {
        headline: "Votre réveil suppose que vous dormez dès que vous l'avez réglé",
        intro: 'Un réveil classique mesure le temps passé au lit, jamais le temps réellement dormi. Cet écart discret s’accumule chaque semaine.',
        stats: {
          latency: {
            value: '10–20 min',
            label: "Temps habituel d'endormissement",
            desc: 'Compté à tort comme du sommeil par un réveil fixe',
          },
          realSleep: {
            value: '6h 40m',
            label: 'Sommeil réel dans une nuit dite de « 7 heures »',
            desc: 'Avant même les micro-réveils nocturnes',
          },
          debt: {
            value: '2,3 h',
            label: 'Perdues chaque semaine',
            desc: 'Près de dix heures de récupération en moins par mois',
          },
        },
        latencyGap: {
          title: 'Les minutes fantômes',
          desc: 'Régler une alarme à 7 h 00 à minuit ne donne sept heures de sommeil que si vous perdez connaissance à la seconde même. En réalité, l’endormissement prend quinze à vingt minutes que votre alarme ne vous rend jamais.',
        },
        orthosomnia: {
          title: 'L’arithmétique de l’insomnie',
          desc: 'Calculer dans le noir « si je m’endors tout de suite, il me reste 6 heures et 12 minutes » stimule le cortisol et le système nerveux. Regarder l’heure repousse précisément le sommeil que vous cherchez.',
        },
      },
      solution: {
        headline: 'Pensé autour du vrai début du sommeil',
        features: {
          latencyTracking: {
            title: "Décompte à partir de l'endormissement",
            desc: "Votre Apple Watch repère l'apaisement du rythme cardiaque et l'immobilité (ou, sans montre, l'iPhone écoute votre respiration), puis Onset lance la durée demandée.",
            detail: 'Que vous mettiez dix ou quarante minutes à dormir, votre nuit reste complète.',
          },
          circadianAnchoring: {
            title: 'Protégé par une heure maximale',
            desc: "Fixez l'heure limite à ne pas dépasser. Si le sommeil arrive très tard, Onset vous réveille malgré tout à temps pour votre matinée.",
            detail: "Votre durée cible prime chaque nuit ; l'heure limite n'intervient qu'en dernier recours.",
          },
          minimalistUI: {
            title: 'Une durée, un geste, le noir complet',
            desc: "Choisissez votre durée et posez le téléphone. Les pixels OLED s'éteignent entièrement : ni horloge lumineuse, ni score anxiogène.",
            detail: "Conçu pour s'effacer dans la chambre sans jamais freiner la mélatonine.",
          },
        },
      },
      personas: {
        headline: 'Pour ceux qui ne peuvent pas se permettre une nuit tronquée',
        painLabel: "Aujourd'hui",
        helpLabel: 'Avec Onset',
        cards: {
          developer: {
            title: 'Développeurs et couche-tard',
            pain: "Vous fermez l'ordinateur à 1 h 30 l'esprit encore vif, réglez 8 h 30 et perdez une demi-heure à redescendre pendant que le réveil tourne.",
            solution: "Demandez 7 heures : Onset attend que votre respiration s'apaise avant de compter, avec un réveil maximal à 8 h 45 en sécurité.",
            tag: 'Soirées tardives',
          },
          shiftWorker: {
            title: 'Horaires décalés',
            pain: "Les roulements dérèglent l'endormissement. Trente-cinq minutes d'attente entament directement une fenêtre de repos déjà courte.",
            solution: 'Verrouillez une heure limite avant votre prise de poste tout en comptant chaque minute depuis le sommeil réel.',
            tag: 'Rythmes variables',
          },
          biohacker: {
            title: 'Athlètes et dormeurs légers',
            pain: 'Être tiré du sommeil lent profond laisse vaseux toute la matinée, et un réveil fixe ignore dans quelle phase vous êtes.',
            solution: 'Une fenêtre de 15 minutes vise le sommeil léger, avec l’Apple Watch que vous portez déjà à l’entraînement.',
            tag: 'Récupération nette',
          },
        },
      },
      tech: {
        headline: 'Votre montre sait quand vous vous endormez',
        notice: {
          title: 'Idéal avec l’Apple Watch, possible sans',
          desc: "Votre Apple Watch repère l'instant où votre fréquence cardiaque s'apaise et où vous cessez de bouger : c'est la détection la plus précise d'Onset. Pas de montre ? Le mode table de chevet écoute votre respiration depuis l'iPhone. Dans les deux cas, tout est traité sur vos appareils et aucun audio n'est enregistré ni transmis.",
        },
        watch: {
          badge: 'Recommandé',
          title: 'Au poignet',
          desc: "Gardez votre Apple Watch pour dormir. Onset suit votre fréquence cardiaque et vos mouvements, démarre le décompte à l'endormissement et sonne au poignet comme sur l'iPhone.",
          specs: [
            'Fréquence cardiaque et mouvements de votre montre',
            'Fenêtre de réveil de 15 minutes en sommeil léger',
            "Alarme au poignet et sur l'iPhone",
            'Rien enregistré dans Santé ni envoyé dans le cloud',
          ],
        },
        nightstand: {
          badge: 'Bêta',
          title: 'Sur la table de chevet',
          desc: "Pas de montre, ou pas envie de dormir avec ? Posez l'iPhone à portée de main : Onset écoute la régularité de votre respiration via le microphone. Dans une chambre bruyante ou partagée, posez-le au coin du matelas pour ajouter la détection de mouvement. Ce mode est encore en bêta : fixez une heure de réveil maximale par sécurité.",
          specs: [
            'Détection sans contact de la respiration et du calme',
            'Détection de mouvement sur le matelas en option',
            'Fonctionne hors ligne en mode avion',
            'Aucun fichier audio stocké ni envoyé dans le cloud',
          ],
        },
      },
      footer: {
        copy: '© 2027 Onset. Conçu pour des nuits calmes.',
        privacy: 'Confidentialité',
        support: 'Assistance',
      },
    },
  },
};

function syncDocumentLang(lng) {
  if (typeof document === 'undefined') return;
  const normalized = lng?.startsWith('fr') ? 'fr' : 'en';
  document.documentElement.lang = normalized;
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
  })
  .then(() => {
    syncDocumentLang(i18n.language);
  });

i18n.on('languageChanged', syncDocumentLang);

export default i18n;
