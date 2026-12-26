import React from 'react';
import { Crown, Sparkles, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface PremiumBadgeProps {
  plan?: 'free' | 'silver' | 'gold' | 'platinum' | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const PremiumBadge: React.FC<PremiumBadgeProps> = ({
  plan = 'free',
  size = 'md',
  showIcon = true,
  className = '',
}) => {
  if (!plan || plan === 'free') return null;

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  const planConfigs: Record<string, { label: string; bgClass: string; icon: any }> = {
    silver: {
      label: 'Silver Spark',
      bgClass: 'bg-gradient-to-r from-slate-200 via-slate-100 to-zinc-200 text-slate-800 border-slate-300 shadow-xs',
      icon: Sparkles,
    },
    gold: {
      label: 'Gold Matchmaker',
      bgClass: 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-amber-950 font-bold border-amber-300 shadow-sm shadow-amber-500/20',
      icon: Crown,
    },
    platinum: {
      label: 'Platinum Elite',
      bgClass: 'bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 text-white font-bold border-purple-400 shadow-md shadow-purple-900/30',
      icon: Crown,
    },
  };

  const config = planConfigs[plan] || {
    label: 'Verified Member',
    bgClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: ShieldCheck,
  };

  const IconComponent = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn(
        'inline-flex items-center rounded-full font-semibold border transition-all select-none',
        config.bgClass,
        sizeClasses[size],
        className
      )}
    >
      {showIcon && <IconComponent className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />}
      <span>{config.label}</span>
    </Badge>
  );
};

export default PremiumBadge;
