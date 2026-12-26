import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  Search,
  LayoutDashboard,
  MessageSquare,
  Sparkles,
  Bell,
  Settings,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Crown,
  Bookmark,
  Compass,
  ShieldCheck,
  Edit3,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { PremiumBadge } from './PremiumBadge';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

export interface NavbarProps {
  unreadNotificationCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  unreadNotificationCount = 0,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Search', path: '/search', icon: Search },
    { name: 'Shortlist', path: '/shortlist', icon: Bookmark },
    { name: 'Horoscope', path: '/horoscope', icon: Compass },
    { name: 'Interests', path: '/interests', icon: Sparkles },
    { name: 'Messages', path: '/messages', icon: MessageSquare },
  ];

  const isActive = (path: string) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 1. Brand Logo (Left) */}
          <Link to="/dashboard" className="flex items-center space-x-2.5 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#B22222] to-[#DAA520] flex items-center justify-center text-white shadow-md shadow-red-900/20 group-hover:scale-105 transition-transform">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl bg-gradient-to-r from-[#B22222] via-red-700 to-[#DAA520] bg-clip-text text-transparent tracking-tight leading-none">
                SoulMilan
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#DAA520] mt-0.5">
                Matrimony
              </span>
            </div>
          </Link>

          {/* 2. Nav Links (Center) */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${active
                    ? 'bg-red-50 text-[#B22222] font-bold shadow-xs'
                    : 'text-[#2C3E50] hover:text-[#B22222] hover:bg-slate-50'
                    }`}
                >
                  <Icon
                    className={`w-4 h-4 ${active ? 'text-[#B22222]' : 'text-slate-400'
                      }`}
                  />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* 3. Notification Bell & Profile Avatar Dropdown (Right) */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated && user ? (
              <>
                {/* Notification Bell with Badge */}
                <Link
                  to="/notifications"
                  aria-label="Notifications"
                  className="relative p-2 text-[#2C3E50] hover:text-[#B22222] hover:bg-slate-100 rounded-xl transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute top-1 right-1 flex items-center justify-center min-w-4.5 h-4.5 px-1 text-[10px] font-black text-white bg-[#B22222] rounded-full ring-2 ring-white animate-pulse">
                      {unreadNotificationCount > 99
                        ? '99+'
                        : unreadNotificationCount}
                    </span>
                  )}
                </Link>

                {/* Profile Avatar with Shadcn DropdownMenu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="flex items-center space-x-2 p-1 pr-2.5 rounded-full border border-slate-200 hover:border-[#DAA520] bg-slate-50/80 hover:bg-white transition-all shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-[#B22222]"
                    >
                      <img
                        src={
                          user.photoUrl ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'
                        }
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover ring-2 ring-[#DAA520]/80"
                      />
                      <span className="text-xs font-bold text-[#2C3E50] max-w-28 truncate">
                        {user.name}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5 shadow-xl border-slate-200">
                    <DropdownMenuLabel className="px-3 py-2 font-normal">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {user.email}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        {user.membershipPlan && user.membershipPlan !== 'free' ? (
                          <PremiumBadge size="sm" />
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-500 uppercase px-1.5 py-0.5 rounded bg-slate-100">
                            Free Plan
                          </span>
                        )}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    <DropdownMenuItem asChild>
                      <Link
                        to={`/profile/${user.id}`}
                        className="flex items-center px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <UserIcon className="w-4 h-4 mr-2.5 text-slate-400" />
                        <span>My Profile</span>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild>
                      <Link
                        to="/profile/edit"
                        className="flex items-center px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4 mr-2.5 text-slate-400" />
                        <span>Edit Profile</span>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild>
                      <Link
                        to="/profile/completion"
                        className="flex items-center px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 mr-2.5 text-emerald-600" />
                        <span>Profile Completion</span>
                      </Link>
                    </DropdownMenuItem>

                    {user.role === 'admin' && (
                      <DropdownMenuItem asChild>
                        <Link
                          to="/admin"
                          className="flex items-center px-3 py-2 text-xs font-bold text-red-800 bg-red-50/80 hover:bg-red-100 cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4 mr-2.5 text-red-700" />
                          <span>Admin Portal</span>
                        </Link>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem asChild>
                      <Link
                        to="/settings"
                        className="flex items-center px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <Settings className="w-4 h-4 mr-2.5 text-slate-400" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild>
                      <Link
                        to="/plans"
                        className="flex items-center px-3 py-2 text-xs font-bold text-[#DAA520] hover:bg-amber-50/60 cursor-pointer"
                      >
                        <Crown className="w-4 h-4 mr-2.5 fill-current text-amber-500" />
                        <span>Upgrade Plan</span>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="flex items-center px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 focus:bg-red-50 focus:text-red-700 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 mr-2.5 text-red-500" />
                      <span>Logout</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              /* Guest Actions */
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-[#B22222] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/onboarding"
                  className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#B22222] to-red-700 hover:brightness-110 rounded-xl shadow-md shadow-red-900/10 transition-all"
                >
                  Register Free
                </Link>
              </div>
            )}
          </div>

          {/* 4. Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-2">
            {isAuthenticated && (
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative p-2 text-slate-700"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#B22222]" />
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:bg-slate-100 rounded-xl"
              aria-label="Open menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 shadow-xl">
          {isAuthenticated && user && (
            <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between mb-3 border border-slate-200/80">
              <div className="flex items-center space-x-2.5">
                <img
                  src={
                    user.photoUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
                  }
                  alt={user.name}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-[#DAA520]"
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">{user.name}</p>
                  <p className="text-[11px] text-slate-500">{user.email}</p>
                </div>
              </div>
              <PremiumBadge size="sm" />
            </div>
          )}

          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium ${active
                  ? 'bg-red-50 text-[#B22222] font-bold'
                  : 'text-slate-700 hover:bg-slate-50'
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span>{link.name}</span>
              </Link>
            );
          })}

          <div className="pt-3 border-t border-slate-100 space-y-1.5">
            {isAuthenticated ? (
              <>
                <Link
                  to={`/profile/${user?.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <UserIcon className="w-4 h-4 text-slate-400" />
                  <span>My Profile</span>
                </Link>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center space-x-3 px-3 py-2 text-xs font-bold text-red-800 bg-red-50 rounded-xl"
                  >
                    <ShieldCheck className="w-4 h-4 text-red-700" />
                    <span>Admin Portal</span>
                  </Link>
                )}
                <Link
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Settings</span>
                </Link>
                <Link
                  to="/plans"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-3 py-2 text-xs font-bold text-[#DAA520]"
                >
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>Upgrade Plan</span>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center space-x-3 px-3 py-2 text-xs font-semibold text-red-600"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col space-y-2 pt-2">
                <Link
                  to="/onboarding"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 px-3 text-xs font-bold text-white bg-[#B22222] rounded-xl"
                >
                  Register Free
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 px-3 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl"
                >
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
