import React from 'react';
import { Heart, ShieldCheck, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-white font-bold text-lg">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <span>SoulMilan Matrimony</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Trusted Indian matrimony portal designed to unite hearts with genuine, verified profiles and smart matchmaking technology.
            </p>
            <div className="flex items-center space-x-3 text-xs text-slate-400">
              <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Verified</span>
              <span className="flex items-center gap-1"><Award className="w-4 h-4 text-amber-400" /> Top Rated</span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/search" className="hover:text-rose-400">Search Matches</Link></li>
              <li><Link to="/dashboard" className="hover:text-rose-400">My Dashboard</Link></li>
              <li><Link to="/plans" className="hover:text-rose-400">Membership Plans</Link></li>
              <li><Link to="/onboarding" className="hover:text-rose-400">Register Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Community & Trust</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/interests" className="hover:text-rose-400">Interest Requests</Link></li>
              <li><Link to="/messages" className="hover:text-rose-400">Secure Messaging</Link></li>
              <li><Link to="/admin" className="hover:text-rose-400">Admin Control Room</Link></li>
              <li><Link to="/settings" className="hover:text-rose-400">Privacy & Settings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Need Assistance?</h4>
            <p className="text-xs text-slate-400 mb-3">
              Our matchmaking support advisors are here 24/7 to guide your journey.
            </p>
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
              <p className="text-xs font-semibold text-white">Call Helpline:</p>
              <p className="text-sm font-bold text-rose-400 mt-0.5">+91 (960) 032-5408</p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SoulMilan Matrimony. Built with Vite, React, TypeScript & Tailwind CSS.</p>
          <div className="flex space-x-4 mt-3 md:mt-0">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Safety Tips</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
