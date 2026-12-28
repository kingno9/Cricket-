import { useState } from 'react';
import { Delete, Lock, ShieldCheck } from 'lucide-react';
import { CricketBetLogoMark } from './SportsIcons';

import type { Language } from '../lib/i18n';

export function AgeGateModal({
  open,
  lang = 'en',
  onConfirm,
}: {
  open: boolean;
  lang?: Language;
  onConfirm: () => void;
}) {
  if (!open) return null;
  const hi = lang === 'hi';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#0a1833]/70 backdrop-blur-sm">
      <div className="w-full max-w-[330px] bg-white rounded-3xl cb-card-shadow p-5 text-center space-y-3">
        <div className="flex justify-center">
          <CricketBetLogoMark className="w-11 h-10" />
        </div>
        <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full px-3 py-0.5 text-[10.5px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          {hi ? '18+ जिम्मेदार खेल' : '18+ Responsible Play'}
        </div>
        <h2 className="font-display text-lg font-extrabold text-[#0a1833]">
          {hi ? 'आयु सत्यापन' : 'Age Verification'}
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          {hi
            ? 'CricketBet उपयोग करने से पहले पुष्टि करें कि आपकी आयु 18 वर्ष या उससे अधिक है और आप स्थानीय नियमों को समझते हैं।'
            : 'Please confirm that you are 18 years or older and understand local laws before using CricketBet.'}
        </p>
        <button
          type="button"
          onClick={onConfirm}
          className="w-full h-11 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white font-display font-bold text-sm shadow-[0_6px_16px_rgba(11,87,245,0.3)] cursor-pointer"
        >
          {hi ? 'मैं 18+ हूँ · आगे बढ़ें' : 'I am 18+ · Continue'}
        </button>
      </div>
    </div>
  );
}

export function PinLockScreen({
  expectedPin,
  lang = 'en',
  onUnlock,
}: {
  expectedPin: string;
  lang?: Language;
  onUnlock: () => void;
}) {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(false);
  const hi = lang === 'hi';

  const pressDigit = (d: string) => {
    if (digits.length >= 4) return;
    const next = digits + d;
    setDigits(next);
    setError(false);
    if (next.length === 4) {
      if (next === expectedPin) {
        onUnlock();
      } else {
        setError(true);
        window.setTimeout(() => setDigits(''), 320);
      }
    }
  };

  const backspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div className="fixed inset-0 z-[90] bg-[#edf2f9] flex items-center justify-center p-4">
      <div className="w-full max-w-[300px] bg-white rounded-3xl cb-card-shadow p-6 text-center">
        <div className="w-11 h-11 rounded-2xl bg-[#eff4ff] text-[#0b57f5] flex items-center justify-center mx-auto mb-3">
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="font-display text-lg font-extrabold text-[#0a1833]">
          {hi ? 'ऐप लॉक है' : 'App Locked'}
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5">
          {hi ? 'अनलॉक करने के लिए 4-अंकीय PIN डालें' : 'Enter your 4-digit PIN to unlock'}
        </p>

        <div className="flex items-center justify-center gap-3 my-5">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`w-3.5 h-3.5 rounded-full transition ${
                error
                  ? 'bg-[#f02835]'
                  : idx < digits.length
                  ? 'bg-[#0b57f5] scale-110'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-[11px] font-bold text-[#f02835] mb-2">
            {hi ? 'गलत PIN' : 'Incorrect PIN'}
          </p>
        )}

        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => pressDigit(n)}
              className="h-12 rounded-xl bg-[#f4f7fc] hover:bg-[#e7eefb] font-display text-lg font-extrabold text-[#0a1833] cursor-pointer active:scale-95 transition"
            >
              {n}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => pressDigit('0')}
            className="h-12 rounded-xl bg-[#f4f7fc] hover:bg-[#e7eefb] font-display text-lg font-extrabold text-[#0a1833] cursor-pointer active:scale-95 transition"
          >
            0
          </button>
          <button
            type="button"
            onClick={backspace}
            aria-label="Delete digit"
            className="h-12 rounded-xl bg-[#f4f7fc] hover:bg-[#e7eefb] flex items-center justify-center text-slate-600 cursor-pointer active:scale-95 transition"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
