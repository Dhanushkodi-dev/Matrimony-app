import React from 'react';
import { Link } from 'react-router-dom';
import { HeartCrack, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="text-center space-y-4 max-w-md">
        <div className="w-16 h-16 mx-auto bg-rose-50 text-rose-500 rounded-3xl flex items-center justify-center shadow-xs">
          <HeartCrack className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-800">Page Not Found</h1>
        <p className="text-xs text-slate-500">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to SoulMilan Home</span>
        </Link>
      </div>
    </div>
  );
};
