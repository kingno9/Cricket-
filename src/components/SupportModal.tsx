import { useState } from 'react';
import { Headphones, MessageSquare, Send, X } from 'lucide-react';
import type { Language } from '../lib/i18n';
import type { SupportTicket } from '../types';

interface SupportModalProps {
  open: boolean;
  tickets: SupportTicket[];
  lang?: Language;
  onClose: () => void;
  onSubmitTicket: (topic: SupportTicket['topic'], message: string) => void;
}

const TOPICS: SupportTicket['topic'][] = ['Wallet', 'Bet', 'KYC', 'Other'];
const TOPIC_HI: Record<SupportTicket['topic'], string> = {
  Wallet: 'वॉलेट',
  Bet: 'बेट',
  KYC: 'KYC',
  Other: 'अन्य',
};

export function SupportModal({
  open,
  tickets,
  lang = 'en',
  onClose,
  onSubmitTicket,
}: SupportModalProps) {
  const [topic, setTopic] = useState<SupportTicket['topic']>('Wallet');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const hi = lang === 'hi';

  if (!open) return null;

  const handleSend = () => {
    if (message.trim().length < 5) {
      setError(
        hi
          ? 'कृपया अपनी समस्या लिखें (कम से कम 5 अक्षर)।'
          : 'Please describe your issue (at least 5 characters).'
      );
      return;
    }
    setError(null);
    onSubmitTicket(topic, message.trim());
    setMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div
        className="fixed inset-0 bg-[#0a1833]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[430px] max-h-[85vh] bg-white rounded-t-3xl shadow-2xl px-4 pt-2.5 pb-5 flex flex-col">
        <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#eff4ff] text-[#0b57f5] flex items-center justify-center">
              <Headphones className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-extrabold text-[#0a1833]">
                {hi ? '24/7 सपोर्ट डेस्क' : '24/7 Support Desk'}
              </h3>
              <p className="text-[10px] text-slate-500">
                {hi ? 'टिकट बनाएं या जवाब देखें' : 'Create a ticket or view replies'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close support"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Ticket Form */}
        <div className="pt-3 space-y-2.5">
          <div className="grid grid-cols-4 gap-1.5">
            {TOPICS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTopic(item)}
                className={`h-8 rounded-lg text-[10.5px] font-bold cursor-pointer transition ${
                  topic === item
                    ? 'bg-[#0b57f5] text-white'
                    : 'bg-[#edf2f9] text-slate-600 hover:bg-[#dce6f7]'
                }`}
              >
                {hi ? TOPIC_HI[item] : item}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            maxLength={400}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setError(null);
            }}
            placeholder={
              hi
                ? 'जमा, निकासी, बेट्स या KYC के बारे में अपना सवाल लिखें...'
                : 'Write your question about deposit, withdrawal, bets, or KYC...'
            }
            className="w-full rounded-xl border border-[#cfdbe9] p-2.5 text-xs font-medium text-[#0a1833] resize-none focus:outline-none focus:ring-2 focus:ring-[#0b57f5]"
          />

          {error && <p className="text-[11px] font-semibold text-[#f02835]">{error}</p>}

          <button
            type="button"
            onClick={handleSend}
            className="w-full h-10 rounded-full bg-[#0b57f5] hover:bg-[#0847cc] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {hi ? 'सपोर्ट टिकट भेजें' : 'Submit Support Ticket'}
          </button>
        </div>

        {/* Ticket History */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex-1 overflow-y-auto space-y-2">
          <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" />
            {hi ? `आपके टिकट (${tickets.length})` : `Your Tickets (${tickets.length})`}
          </p>
          {tickets.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">
              {hi ? 'अभी कोई सपोर्ट टिकट नहीं है।' : 'No support tickets yet.'}
            </p>
          ) : (
            tickets.map((tk) => (
              <div
                key={tk.id}
                className="rounded-xl bg-[#f4f7fc] border border-[#e6edf8] p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold text-[#0b57f5]">{tk.topic}</span>
                  <span className="text-slate-400">{tk.createdAt}</span>
                </div>
                <p className="text-xs text-[#0a1833]">{tk.message}</p>
                {tk.reply && (
                  <div className="rounded-lg bg-white border border-emerald-100 p-2 text-[11px] text-emerald-800">
                    <span className="font-bold">Support:</span> {tk.reply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
