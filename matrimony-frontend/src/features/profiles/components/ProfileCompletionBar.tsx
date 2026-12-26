import React from 'react';
import { Sparkles, CheckCircle2, ChevronRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

export interface ProfileCompletionBarProps {
  percentage: number;
  missingItems?: string[];
  tips?: string[];
}

export const ProfileCompletionBar: React.FC<ProfileCompletionBarProps> = ({
  percentage,
  missingItems = [],
  tips = [],
}) => {
  const isComplete = percentage >= 100;
  const displayItems = tips.length > 0 ? tips : missingItems;

  return (
    <Card className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <CardContent className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-800">Profile Strength</span>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-red-100 text-[#B22222]">
                {percentage}%
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {isComplete
                ? 'Your profile is 100% complete! You get maximum visibility and responses.'
                : 'Completed profiles receive up to 5x more match requests and photo views.'}
            </p>
          </div>

          {!isComplete && (
            <Link to="/profile/completion">
              <Button
                variant="royal"
                size="sm"
                className="gap-1.5 whitespace-nowrap"
              >
                <span>Complete Profile</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          )}
        </div>

        {/* Shadcn Progress Component */}
        <Progress value={percentage} className="h-2.5 bg-slate-100" />

        {/* Suggestion tags */}
        {!isComplete && displayItems.length > 0 && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#DAA520]" />
              Recommended additions:
            </span>
            {displayItems.slice(0, 3).map((item, idx) => (
              <span
                key={idx}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/60 text-slate-700 flex items-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3 text-slate-400" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        )}

        {isComplete && (
          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-700 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>All verification milestones and horoscope data updated.</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProfileCompletionBar;
