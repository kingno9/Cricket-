import { useState } from 'react';
import { Gift, Layers, TrendingUp, X } from 'lucide-react';

import type { Language } from '../lib/i18n';

interface OnboardingTourProps {
  open: boolean;
  lang?: Language;
  onFinish: () => void;
}

const STEPS_BY_LANG = {
  en: [
    {
      Icon: TrendingUp,
      title: 'Live Odds & Match Depth',
      body: 'Tap any live match card to view the Manhattan run graph, Playing XI, Points Table, and Top Scorers. Swipe a card right to save it to Favorites.',
    },
    {
      Icon: Layers,
      title: 'Combo & Bet Builder',
      body: 'Pick odds from multiple matches for a Combo bet, or combine different markets from the same match to unlock Bet Builder automatically.',
    },
    {
      Icon: Gift,
      title: 'Auto Cash-Out & Rewards',
      body: 'Lock profits with 50% Partial or Auto Cash-Out thresholds, claim your daily check-in streak bonus, and track unlockable badges.',
    },
  ],
  hi: [
    {
      Icon: TrendingUp,
      title: 'लाइव ऑड्स और पूरा स्कोरकार्ड',
      body: 'किसी भी लाइव मैच कार्ड पर टैप करके रन ग्राफ, प्लेइंग XI, पॉइंट्स टेबल और टॉप स्कोरर देखें। कार्ड को दाएं स्वाइप करके पसंदीदा में जोड़ें।',
    },
    {
      Icon: Layers,
      title: 'कॉम्बो और बेट बिल्डर',
      body: 'अलग-अलग मैच से कॉम्बो बनाएं, या एक ही मैच के अलग मार्केट चुनकर अपने आप बेट बिल्डर टिकट बनाएं।',
    },
    {
      Icon: Gift,
      title: 'ऑटो कैश-आउट और रिवार्ड्स',
      body: '50% आंशिक या ऑटो कैश-आउट से लाभ सुरक्षित करें, डेली स्ट्रीक बोनस लें और अपने बैज ट्रैक करें।',
    },
  ],
};

export function OnboardingTour({ open, lang = 'en', onFinish }: OnboardingTourProps) {
  const [step, setStep] = useState(0);

  if (!open) return null;

  const hi = lang === 'hi';
  const STEPS = STEPS_BY_LANG[lang];
  const current = STEPS[step];
  const Icon = current.Icon;
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0a1833]/65 backdrop-blur-[2px]"
        onClick={onFinish}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[340px] bg-white rounded-3xl p-5 shadow-2xl text-center space-y-4">
        <button
          type="button"
          onClick={onFinish}
          aria-label="Skip tour"
          className="absolute right-3.5 top-3.5 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-[#eff4ff] text-[#0b57f5] flex items-center justify-center mx-auto">
          <Icon className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-extrabold text-[#0a1833]">
            {current.title}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">{current.body}</p>
        </div>

        <div className="flex items-center justify-center gap-1.5">
          {STEPS.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx === step ? 'w-5 bg-[#0b57f5]' : 'w-1.5 bg-slate-200'
              }`}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onFinish}
            className="h-10 px-4 rounded-full bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer"
          >
            {hi ? 'स्किप' : 'Skip'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (isLast) {
                setStep(0);
                onFinish();
              } else {
                setStep((s) => s + 1);
              }
            }}
            className="flex-1 h-10 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white text-xs font-bold cursor-pointer"
          >
            {isLast ? (hi ? 'शुरू करें' : 'Get Started') : hi ? 'आगे' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
