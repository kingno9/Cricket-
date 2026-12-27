import { Headphones, ShieldCheck, Wallet, Zap } from 'lucide-react';
import type { Translations } from '../lib/i18n';

interface FeatureStripProps {
  t?: Translations;
  onSelectFeature: (featureKey: 'odds' | 'fair' | 'payout' | 'support') => void;
}

export function FeatureStrip({ t, onSelectFeature }: FeatureStripProps) {
  const features = [
    {
      key: 'odds' as const,
      title: t?.liveOdds ?? 'Live Odds',
      subtitle: t?.liveOddsSub ?? 'Real-Time',
      Icon: Zap,
      filled: true,
    },
    {
      key: 'fair' as const,
      title: t?.secureFair ?? 'Secure & Fair',
      subtitle: t?.secureFairSub ?? 'Play Confidently',
      Icon: ShieldCheck,
      filled: true,
    },
    {
      key: 'payout' as const,
      title: t?.instantPayout ?? 'Instant Payout',
      subtitle: t?.instantPayoutSub ?? 'Fast Withdrawal',
      Icon: Wallet,
      filled: true,
    },
    {
      key: 'support' as const,
      title: t?.support247 ?? '24/7 Support',
      subtitle: t?.support247Sub ?? "We're Here",
      Icon: Headphones,
      filled: false,
    },
  ];

  return (
    <section
      aria-label="Platform highlights"
      className="bg-white rounded-xl cb-card-shadow grid grid-cols-4 divide-x divide-[#e4ecf7] py-2.5"
    >
      {features.map(({ key, title, subtitle, Icon, filled }) => (
        <button
          key={key}
          type="button"
          onClick={() => onSelectFeature(key)}
          className="px-1 flex flex-col items-center text-center group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0b57f5]"
        >
          <div className="mb-1 text-[#0b57f5] transition-transform duration-150 group-hover:-translate-y-0.5">
            {filled ? (
              <Icon className="w-5 h-5 fill-[#0b57f5] stroke-white" strokeWidth={1.8} />
            ) : (
              <Icon className="w-5 h-5 stroke-[#0b57f5]" strokeWidth={2.4} />
            )}
          </div>
          <span className="text-[9.5px] font-extrabold text-[#0a1833] leading-tight whitespace-nowrap">
            {title}
          </span>
          <span className="text-[8.5px] font-medium text-[#2c4063] leading-tight mt-0.5 whitespace-nowrap">
            {subtitle}
          </span>
        </button>
      ))}
    </section>
  );
}
