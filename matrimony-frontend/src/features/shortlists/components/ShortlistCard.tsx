import React from 'react';
import { Bookmark, Heart, Trash2, MapPin, Briefcase, GraduationCap, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import type { ShortlistItem } from '../types';

export interface ShortlistCardProps {
  item: ShortlistItem;
  interestSent?: boolean;
  onRemove?: (profileId: string) => void;
  onSendInterest?: (userId: string) => void;
}

export const ShortlistCard: React.FC<ShortlistCardProps> = ({
  item,
  interestSent = false,
  onRemove,
  onSendInterest,
}) => {
  const profile = item.profile;
  const profileId = profile?._id || (profile as any)?.id;
  const targetUserId =
    typeof profile?.userId === 'object' ? (profile?.userId as any)?._id : profile?.userId;
  const photo =
    profile?.photos && profile.photos.length > 0
      ? profile.photos[0]
      : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';

  const age = profile?.dateOfBirth
    ? Math.floor(
        (new Date().getTime() - new Date(profile.dateOfBirth).getTime()) /
          (365.25 * 24 * 60 * 60 * 1000)
      )
    : 26;

  return (
    <Card className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={photo}
          alt={profile?.fullName || 'Profile'}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

        <Button
          type="button"
          size="icon-sm"
          variant="destructive"
          onClick={() => onRemove?.(profileId)}
          className="absolute top-3 right-3 p-2 bg-red-600/90 hover:bg-red-700 text-white rounded-full shadow-md"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>

        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="flex items-baseline gap-2">
            <h3 className="font-extrabold text-lg truncate">{profile?.fullName}</h3>
            <span className="text-sm font-semibold opacity-90">{age} yrs</span>
          </div>
          <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3 text-red-300" />
            <span>
              {profile?.city || 'Chennai'}, {profile?.state || 'Tamil Nadu'}
            </span>
          </p>
        </div>
      </div>

      <CardContent className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">{profile?.caste || 'Tamil Community'}</span>
            {profile?.subCaste && <span className="text-slate-400">({profile?.subCaste})</span>}
          </div>

          <div className="flex items-center gap-2">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{profile?.education || 'Graduate'}</span>
          </div>

          <div className="flex items-center gap-2">
            <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{profile?.occupation || 'Employed'}</span>
          </div>

          {item.notes && (
            <p className="text-[11px] bg-amber-50 text-amber-900 border border-amber-200/60 p-2 rounded-xl italic">
              Note: "{item.notes}"
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
          {interestSent ? (
            <Button
              disabled
              variant="secondary"
              size="sm"
              className="flex-1 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200"
            >
              <Heart className="w-3.5 h-3.5 fill-emerald-600" />
              <span>Interest Sent</span>
            </Button>
          ) : (
            <Button
              variant="royal"
              size="sm"
              onClick={() => onSendInterest?.(targetUserId || profileId)}
              className="flex-1 text-xs font-bold"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Express Interest</span>
            </Button>
          )}

          <Link to={`/profile/${profileId}`}>
            <Button variant="outline" size="sm" className="px-3">
              <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default ShortlistCard;
