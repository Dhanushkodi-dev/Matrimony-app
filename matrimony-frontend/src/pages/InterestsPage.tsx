import React, { useState } from 'react';
import { Check, X, Clock, Heart, MessageSquare, ArrowRight, RefreshCw, UserX } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useInterests } from '@/features/interests';
import { messagesService } from '@/features/messages/api/messagesService';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const InterestsPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'received' | 'sent'>('received');
  const {
    receivedList,
    sentList,
    loading,
    actionLoading,
    respondToInterest,
  } = useInterests();

  const handleAction = async (id: string, action: 'accept' | 'decline' | 'withdraw') => {
    try {
      await respondToInterest(id, action);
    } catch (err) {
      console.error('Failed to respond to interest', err);
    }
  };

  const currentList = tab === 'received' ? receivedList : sentList;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-900 text-xs font-semibold mb-2">
            <Heart className="w-3.5 h-3.5 text-red-700" />
            Matrimonial Interests
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Interests & Requests</h1>
          <p className="text-xs text-slate-500">
            Manage interest requests sent and received from prospective partners.
          </p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setTab('received')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
              tab === 'received'
                ? 'bg-white text-red-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Received ({receivedList.length})
          </button>
          <button
            onClick={() => setTab('sent')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
              tab === 'sent'
                ? 'bg-white text-red-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sent ({sentList.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-8 h-8 animate-spin text-red-800" />
        </div>
      ) : currentList.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-amber-100 shadow-xs">
          <Heart className="w-12 h-12 text-amber-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">
            No {tab === 'received' ? 'received' : 'sent'} interests yet
          </h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            {tab === 'received'
              ? 'When other members express interest in your profile, their requests will show here.'
              : 'Browse profiles and click "Send Interest" to connect with compatible partners.'}
          </p>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-800 text-white rounded-xl text-xs font-semibold hover:bg-red-900 transition"
          >
            <span>Explore Profiles</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {currentList.map((item: any) => {
            const userObj = tab === 'received' ? (item.senderUser || item.sender) : (item.targetUser || item.receiver);
            const profile = userObj?.profile || userObj;
            const photo =
              profile?.photos && profile.photos.length > 0
                ? profile.photos[0]
                : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100';

            const name = profile?.fullName || userObj?.fullName || 'Member';
            const occupation = profile?.occupation || 'Professional';
            const city = profile?.city || 'Tamil Nadu';
            const caste = profile?.caste || 'Tamil Community';
            const itemId = item.id || item._id;

            return (
              <div
                key={itemId}
                className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={photo}
                    alt={name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-slate-100 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{name}</h3>
                      <Badge variant="secondary" className="text-[10px] text-amber-800 bg-amber-50">
                        {caste}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {occupation} • {city}
                    </p>
                    {item.message && (
                      <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg mt-2 italic border border-slate-100">
                        "{item.message}"
                      </p>
                    )}
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {item.status === 'pending' && tab === 'received' && (
                    <>
                      <Button
                        size="sm"
                        variant="royal"
                        disabled={actionLoading === itemId}
                        onClick={() => handleAction(itemId, 'accept')}
                        className="gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionLoading === itemId}
                        onClick={() => handleAction(itemId, 'decline')}
                        className="gap-1 text-slate-600 hover:text-red-600"
                      >
                        <X className="w-3.5 h-3.5" /> Decline
                      </Button>
                    </>
                  )}

                  {item.status === 'pending' && tab === 'sent' && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="royal"
                        onClick={async () => {
                          const targetId = userObj?.id || userObj?._id || item.targetUser?.id;
                          if (targetId) {
                            try {
                              const res = await messagesService.startConversation(targetId);
                              navigate(`/messages?matchId=${res.conversation?.matchId || (res as any)?.matchId}`);
                            } catch {
                              navigate(`/messages?user=${targetId}`);
                            }
                          }
                        }}
                        className="gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Start Chat
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionLoading === itemId}
                        onClick={() => handleAction(itemId, 'withdraw')}
                        className="gap-1 text-slate-500 hover:text-red-600"
                      >
                        <UserX className="w-3.5 h-3.5" /> Withdraw
                      </Button>
                    </div>
                  )}

                  {item.status === 'accepted' && (
                    <div className="flex items-center gap-2">
                      <Badge variant="success" className="text-xs">
                        Accepted
                      </Badge>
                      <Link to="/messages">
                        <Button size="sm" variant="royal" className="gap-1">
                          <MessageSquare className="w-3.5 h-3.5" /> Chat Now
                        </Button>
                      </Link>
                    </div>
                  )}

                  {(item.status === 'declined' || item.status === 'rejected') && (
                    <Badge variant="destructive" className="text-xs">
                      Declined
                    </Badge>
                  )}

                  {item.status === 'withdrawn' && (
                    <Badge variant="secondary" className="text-xs">
                      Withdrawn
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InterestsPage;
