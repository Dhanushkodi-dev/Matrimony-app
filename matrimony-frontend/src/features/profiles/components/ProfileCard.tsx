import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Heart,
  Lock,
  Sparkles,
  MapPin,
  GraduationCap,
  Users,
  Check,
  Eye,
} from 'lucide-react';
import { PremiumBadge } from './PremiumBadge';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import type { ProfileCardData, InterestState } from '../types';

export interface ProfileCardProps {
  profile: ProfileCardData;
  isViewerPremium?: boolean;
  onSendInterest?: (profileId: string) => void;
  onToggleShortlist?: (profileId: string, current: boolean) => void;
  onViewProfile?: (profileId: string) => void;
  onUpgradeClick?: () => void;
  className?: string;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  isViewerPremium = false,
  onSendInterest,
  onToggleShortlist,
  onViewProfile,
  onUpgradeClick,
  className = '',
}) => {
  const [interestState, setInterestState] = useState<InterestState>(
    profile.interestStatus || 'none',
  );
  const [isShortlisted, setIsShortlisted] = useState<boolean>(
    Boolean(profile.isShortlisted),
  );

  const handleInterestClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (interestState === 'none') {
      setInterestState('pending');
      onSendInterest?.(profile.id);
    }
  };

  const handleShortlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isShortlisted;
    setIsShortlisted(nextState);
    onToggleShortlist?.(profile.id, nextState);
  };

  const handleCardClick = () => {
    onViewProfile?.(profile.id);
  };

  return (
    <Card
      onClick={handleCardClick}
      className={`group relative bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 cursor-pointer flex flex-col ${className}`}
    >
      {/* Photo Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-100">
        <img
          src={
            profile.photoUrl ||
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'
          }
          alt={profile.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
          <div className="flex items-center gap-1.5 flex-wrap">
            {profile.isPremiumUser && <PremiumBadge plan="gold" size="sm" />}
            {profile.matchScore !== undefined && (
              <Badge
                variant="royal"
                className="gap-1 bg-white/90 backdrop-blur-md text-[#B22222] border-none font-extrabold shadow-sm"
              >
                <Sparkles className="w-3 h-3 text-[#DAA520]" />
                <span>{profile.matchScore}% Match</span>
              </Badge>
            )}
          </div>

          {/* Shortlist bookmark button */}
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={handleShortlistClick}
            className={`p-2 rounded-full backdrop-blur-md transition-all shadow-md ${
              isShortlisted
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-500 scale-105'
                : 'bg-white/80 text-slate-700 hover:bg-white hover:text-red-600'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isShortlisted ? 'fill-slate-950' : ''}`}
            />
          </Button>
        </div>

        {/* Bottom Details on Image */}
        <div className="absolute bottom-3 left-3 right-3 z-10 text-white space-y-1">
          <div className="flex items-baseline gap-2">
            <h3 className="font-extrabold text-lg sm:text-xl drop-shadow-sm tracking-tight truncate">
              {profile.name}
            </h3>
            <span className="text-sm font-semibold opacity-90">
              {profile.age} yrs
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-200">
            <span className="flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 text-red-300 shrink-0" />
              <span>{profile.city}</span>
            </span>
            {profile.height && (
              <>
                <span>•</span>
                <span>{profile.height}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Body Details */}
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-semibold text-slate-800">
              {profile.caste}
            </span>
            {profile.subCaste && (
              <span className="text-slate-500 truncate">({profile.subCaste})</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{profile.education}</span>
          </div>

          {profile.occupation && (
            <div className="text-[11px] text-slate-500 pl-5 truncate">
              Works as: <span className="font-medium text-slate-700">{profile.occupation}</span>
            </div>
          )}
        </div>

        {/* Actions Area */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
          {interestState === 'none' && (
            <Button
              type="button"
              variant="royal"
              size="sm"
              onClick={handleInterestClick}
              className="flex-1 font-bold text-xs"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Send Interest</span>
            </Button>
          )}

          {interestState === 'pending' && (
            <Button
              disabled
              variant="secondary"
              size="sm"
              className="flex-1 text-xs bg-amber-50 text-amber-800 border border-amber-200"
            >
              <Check className="w-3.5 h-3.5 text-amber-600" />
              <span>Interest Sent</span>
            </Button>
          )}

          {interestState === 'matched' && (
            <Button
              type="button"
              variant="success"
              size="sm"
              onClick={handleCardClick}
              className="flex-1 text-xs"
            >
              <span>Connected! Message</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCardClick}
            className="px-3"
          >
            <Eye className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ProfileCard;
