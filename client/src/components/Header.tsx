import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Compass,
  LogOut,
  Menu,
  Plus,
  Settings,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn, initials } from '../lib/format';
import { NAV_LINKS } from '../lib/constants';
import { Logo } from './Logo';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isHome = location.pathname === '/';
  const transparent = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSignOut = () => {
    signOut();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[900] transition-all duration-500',
          transparent
            ? 'bg-transparent py-2'
            : 'border-b border-white/60 bg-white/80 shadow-[0_10px_40px_-24px_rgba(7,27,46,.22)] backdrop-blur-2xl',
        )}
      >
        <div className="container-wide flex h-[74px] items-center justify-between gap-5">
          <Logo light={transparent} />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) =>
              link.to.includes('#') ? (
                <a
                  key={link.label}
                  href={link.to}
                  className={cn(
                    'rounded-full px-4 py-2 text-[13px] font-semibold transition',
                    transparent
                      ? 'text-white/80 hover:bg-white/10 hover:text-white'
                      : 'text-navy-600 hover:bg-navy-50 hover:text-navy-950',
                  )}
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-full px-4 py-2 text-[13px] font-semibold transition',
                      transparent
                        ? isActive
                          ? 'bg-white/15 text-white ring-1 ring-white/20'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                        : isActive
                          ? 'bg-navy-50 text-navy-950'
                          : 'text-navy-600 hover:bg-navy-50 hover:text-navy-950',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {user ? (
              <>
                <Link
                  to="/planner"
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-bold transition',
                    transparent
                      ? 'bg-white text-navy-950 hover:bg-sky-100'
                      : 'bg-navy-950 text-white hover:bg-navy-800',
                  )}
                >
                  <Sparkles size={14} />
                  Plan a trip
                </Link>
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((open) => !open)}
                    className={cn(
                      'flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition',
                      transparent ? 'hover:bg-white/10' : 'hover:bg-navy-50',
                    )}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                  >
                    <span
                      className="grid h-9 w-9 place-items-center rounded-full text-xs font-extrabold text-navy-950 ring-2 ring-white/40"
                      style={{ backgroundColor: user.avatarColor || '#06bdf1' }}
                    >
                      {initials(user.name)}
                    </span>
                    <span className={cn('text-[13px] font-bold', transparent ? 'text-white' : 'text-navy-900')}>
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown
                      size={14}
                      className={cn(
                        'transition-transform',
                        transparent ? 'text-white/70' : 'text-navy-400',
                        menuOpen && 'rotate-180',
                      )}
                    />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-[52px] w-64 overflow-hidden rounded-2xl border border-navy-100 bg-white p-2 shadow-lift animate-fade-in">
                      <div className="px-3 pb-2 pt-2">
                        <p className="text-sm font-bold text-navy-950">{user.name}</p>
                        <p className="mt-0.5 truncate text-xs text-navy-500">{user.email}</p>
                      </div>
                      <div className="my-1 h-px bg-navy-100" />
                      <Link to="/trips" className="menu-item">
                        <Compass size={16} /> My trips
                      </Link>
                      <Link to="/planner" className="menu-item">
                        <Plus size={16} /> New itinerary
                      </Link>
                      <Link to="/profile" className="menu-item">
                        <Settings size={16} /> Profile & preferences
                      </Link>
                      <div className="my-1 h-px bg-navy-100" />
                      <button type="button" onClick={handleSignOut} className="menu-item text-rose-600 hover:bg-rose-50">
                        <LogOut size={16} /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={cn(
                    'rounded-full px-4 py-2.5 text-[13px] font-bold transition',
                    transparent ? 'text-white/85 hover:bg-white/10 hover:text-white' : 'text-navy-700 hover:bg-navy-50',
                  )}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-bold shadow-soft transition-all hover:-translate-y-0.5',
                    transparent ? 'bg-white text-navy-950 hover:bg-sky-100' : 'bg-navy-950 text-white hover:bg-navy-800',
                  )}
                >
                  Start planning
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className={cn(
              'grid h-10 w-10 place-items-center rounded-full transition lg:hidden',
              transparent ? 'bg-white/10 text-white ring-1 ring-white/20' : 'bg-navy-50 text-navy-900',
            )}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-navy-100 bg-white px-5 pb-6 pt-3 shadow-lift lg:hidden animate-fade-in">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) =>
                link.to.includes('#') ? (
                  <a
                    key={link.label}
                    href={link.to}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-navy-700 hover:bg-navy-50"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </a>
                ) : (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-navy-700 hover:bg-navy-50"
                  >
                    {link.label}
                  </NavLink>
                ),
              )}
              {user && (
                <>
                  <NavLink to="/trips" className="rounded-xl px-4 py-3 text-sm font-semibold text-navy-700 hover:bg-navy-50">
                    My trips
                  </NavLink>
                  <NavLink to="/profile" className="rounded-xl px-4 py-3 text-sm font-semibold text-navy-700 hover:bg-navy-50">
                    Profile
                  </NavLink>
                </>
              )}
            </nav>
            <div className="my-3 h-px bg-navy-100" />
            {user ? (
              <div className="flex items-center gap-3">
                <span
                  className="grid h-11 w-11 place-items-center rounded-full text-sm font-extrabold text-navy-950"
                  style={{ backgroundColor: user.avatarColor || '#06bdf1' }}
                >
                  {initials(user.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-navy-950">{user.name}</p>
                  <p className="truncate text-xs text-navy-500">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="grid h-10 w-10 place-items-center rounded-full bg-rose-50 text-rose-600"
                  aria-label="Sign out"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-secondary !py-3">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary !py-3">
                  Get started
                </Link>
              </div>
            )}
            {user && (
              <Link to="/planner" className="btn-sky mt-3 w-full !py-3">
                <Sparkles size={16} /> Plan a new trip
              </Link>
            )}
            {!user && (
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-navy-400">
                <UserIcon size={13} /> Free to start · no card required
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
}
