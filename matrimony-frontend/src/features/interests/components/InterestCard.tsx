import React from 'react';
import { Check, X, Clock, MessageSquare, ArrowRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import type { InterestAction, InterestItemData } from '../types';

export interface InterestCardProps {
  item: InterestItemData;
  isReceived: boolean;
  actionLoading?: string | null;
  onRespond?: (id: string, action: InterestAction) => void;
}

export const InterestCard: React.FC<InterestCardProps> = ({
  item,
  isReceived,
  actionLoading,
  onRespond,
}) => {
  const profile = isReceived ? item.sender : item.receiver;
  const targetUserId = profile?._id;
  const photo =
    profile?.photos && profile.photos.length > 0
      ? profile.photos[0]
      : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80';

  const statusBadge = () => {
    switch (item.status) {
      case 'accepted':
        return (
          <Badge variant="success" className="gap-1">
            <Check className="w-3 h-3" />
            <span>Accepted</span>
          </Badge>
        );
      case 'declined':
        return (
          <Badge variant="destructive" className="gap-1">
            <X className="w-3 h-3" />
            <span>Declined</span>
          </Badge>
        );
      case 'withdrawn':
        return (
          <Badge variant="secondary" className="gap-1">
            <span>Withdrawn</span>
          </Badge>
        );
      case 'pending':
      default:
        return (
          <Badge variant="royal" className="gap-1">
            <Clock className="w-3 h-3" />
            <span>Pending</span>
          </Badge>
        );
    }
  };

  return (
    <Card className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow overflow-hidden">
      <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="w-16 h-16 rounded-2xl border border-slate-200 shadow-xs">
            <AvatarImage src={photo} alt={profile?.fullName || 'Member'} className="object-cover" />
            <AvatarFallback>{profile?.fullName?.slice(0, 2).toUpperCase() || 'MB'}</AvatarFallback>
          </Avatar>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-base">
                {profile?.fullName || 'Verified Member'}
              </h3>
              {statusBadge()}
            </div>

            <p className="text-xs text-slate-500">
              {profile?.city || 'Tamil Nadu'} • {profile?.occupation || 'Professional'}
            </p>

            <span className="text-[11px] text-slate-400 block">
              {isReceived ? 'Received on' : 'Sent on'}{' '}
              {new Date(item.createdAt).toLocaleDateString('en-IN', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>

            {item.message && (
              <p className="text-xs italic text-slate-600 bg-slate-50 p-2 rounded-lg mt-1 border border-slate-100">
                "{item.message}"
              </p>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          {isReceived && item.status === 'pending' && (
            <>
              <Button
                variant="royal"
                size="sm"
                disabled={actionLoading === item._id}
                onClick={() => onRespond?.(item._id, 'accept')}
                className="gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Accept</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={actionLoading === item._id}
                onClick={() => onRespond?.(item._id, 'decline')}
                className="text-slate-600 hover:text-red-600"
              >
                <X className="w-4 h-4" />
                <span>Decline</span>
              </Button>
            </>
          )}

          {!isReceived && item.status === 'pending' && (
            <Button
              variant="outline"
              size="sm"
              disabled={actionLoading === item._id}
              onClick={() => onRespond?.(item._id, 'withdraw')}
              className="text-slate-500 hover:text-red-600"
            >
              <span>Withdraw</span>
            </Button>
          )}

          {item.status === 'accepted' && (
            <Link to={`/messages?user=${targetUserId}`}>
              <Button variant="success" size="sm" className="gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Start Chat</span>
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default InterestCard;
