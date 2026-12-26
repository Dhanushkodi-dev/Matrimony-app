import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Heart, Trash2, MapPin, Briefcase, GraduationCap, ArrowRight, RefreshCw } from 'lucide-react';
import { useShortlists } from '@/features/shortlists';
import { interestsService } from '@/features/interests/api/interestsService';
import { Button } from '@/components/ui/button';

export const ShortlistPage: React.FC = () => {
  const { shortlists, loading, removeShortlist } = useShortlists();
  const [interestSent, setInterestSent] = useState<Record<string, boolean>>({});

  const handleSendInterest = async (toUserId: string) => {
    try {
      await interestsService.sendInterest(toUserId);
      setInterestSent((prev) => ({ ...prev, [toUserId]: true }));
    } catch (err) {
      console.error('Failed to send interest', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold mb-2">
              <Bookmark className="w-3.5 h-3.5 text-amber-700" />
              Saved Profiles
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              My Shortlisted Profiles
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Profiles you have bookmarked for family review and matchmaking consideration.
            </p>
          </div>
          <Link
            to="/search"
            className="self-start sm:self-auto px-4 py-2 bg-red-800 text-white rounded-xl text-sm font-semibold hover:bg-red-900 transition flex items-center gap-1.5 shadow-sm"
          >
            <span>Explore More Profiles</span> <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <RefreshCw className="w-8 h-8 animate-spin text-red-800" />
          </div>
        ) : shortlists.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-amber-100 max-w-lg mx-auto shadow-sm">
            <Bookmark className="w-12 h-12 text-amber-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800 mb-1">No profiles shortlisted yet</h3>
            <p className="text-sm text-slate-500 mb-6">
              When browsing matches, click the Bookmark icon to save profiles to this list.
            </p>
            <Link
              to="/search"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-800 text-white text-sm font-semibold rounded-xl hover:bg-red-900 transition shadow"
            >
              Browse Matches
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shortlists.map((item: any) => {
              const p = item.profile;
              if (!p) return null;
              const photo =
                p.photos && p.photos.length > 0
                  ? p.photos[0]
                  : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';

              const age = p.dateOfBirth
                ? Math.floor(
                    (Date.now() - new Date(p.dateOfBirth).getTime()) /
                      (365.25 * 24 * 60 * 60 * 1000),
                  )
                : null;

              const targetUserId = typeof p.userId === 'object' ? p.userId?._id : p.userId;
              const profileId = p._id || p.id;

              return (
                <div
                  key={item._id || item.id}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col"
                >
                  <div className="relative h-60 overflow-hidden bg-slate-100">
                    <img
                      src={photo}
                      alt={p.fullName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 flex gap-2">
                      <button
                        onClick={() => removeShortlist(profileId)}
                        className="p-2 bg-white/90 backdrop-blur rounded-full text-rose-600 hover:bg-white shadow transition cursor-pointer"
                        title="Remove from shortlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 text-white">
                      <h3 className="text-lg font-bold">{p.fullName}</h3>
                      <div className="text-xs text-amber-200">
                        {p.caste || 'Tamil Community'} {p.subCaste ? `• ${p.subCaste}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5 text-xs text-slate-600">
                      {age && (
                        <div className="font-semibold text-slate-800">
                          {age} yrs • {p.height ? `${p.height} cm` : 'Height unstated'}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {p.city || 'Location'}, {p.state || 'Tamil Nadu'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{p.occupation || 'Professional'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{p.education || 'Graduate'}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                      <Link
                        to={`/profile/${profileId}`}
                        className="flex-1 py-2 text-center text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition"
                      >
                        View Profile
                      </Link>

                      <Button
                        size="sm"
                        variant={interestSent[targetUserId || profileId] ? 'secondary' : 'royal'}
                        onClick={() => handleSendInterest(targetUserId || profileId)}
                        disabled={interestSent[targetUserId || profileId]}
                        className="gap-1.5 text-xs"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        {interestSent[targetUserId || profileId] ? 'Sent' : 'Interest'}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShortlistPage;
