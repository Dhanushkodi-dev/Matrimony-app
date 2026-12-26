import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useAuthStore } from '../store/useAuthStore';

export const Layout: React.FC = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {isAuthenticated && <Navbar />}
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      {isAuthenticated && <Footer />}
    </div>
  );
};
