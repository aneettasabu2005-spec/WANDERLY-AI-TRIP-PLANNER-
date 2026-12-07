import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, Mail, Send, Twitter, Youtube } from 'lucide-react';
import { Logo } from './Logo';
import { useToast } from '../context/ToastContext';

export function Footer() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');

  const handleSubscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.includes('@')) {
      toast('Please enter a valid email address.', 'error');
      return;
    }
    toast('You’re on the list. Expect beautiful places in your inbox.');
    setEmail('');
  };

  return (
    <footer className="relative overflow-hidden bg-navy-950 pb-8 pt-16 text-white sm:pt-20">
      <div className="pointer-events-none absolute inset-0 bg-grid-fade bg-[size:64px_64px] opacity-40" />
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 left-1/4 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

      <div className="container-wide relative">
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-[1.4fr_.8fr_.8fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              Your AI travel concierge for trips with more meaning, less admin and a little more magic.
            </p>
            <div className="mt-6 flex gap-2">
              {[
                { icon: Instagram, label: 'Instagram' },
                { icon: Twitter, label: 'X / Twitter' },
                { icon: Youtube, label: 'YouTube' },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-white/60 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">Discover</p>
            <ul className="space-y-3 text-sm text-white/60">
              <li><Link to="/explore" className="transition hover:text-white">Destinations</Link></li>
              <li><Link to="/planner" className="transition hover:text-white">AI trip planner</Link></li>
              <li><Link to="/register" className="transition hover:text-white">Create an account</Link></li>
              <li><Link to="/login" className="transition hover:text-white">Sign in</Link></li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">Company</p>
            <ul className="space-y-3 text-sm text-white/60">
              <li><a href="#how-it-works" className="transition hover:text-white">How it works</a></li>
              <li><a href="#" onClick={(event) => event.preventDefault()} className="transition hover:text-white">About us</a></li>
              <li><a href="#" onClick={(event) => event.preventDefault()} className="transition hover:text-white">Travel journal</a></li>
              <li><a href="#" onClick={(event) => event.preventDefault()} className="transition hover:text-white">Privacy</a></li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">Postcards, occasionally</p>
            <p className="text-sm leading-relaxed text-white/55">
              Rare, useful travel inspiration. No noise, no daily sales pitch.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4">
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 pl-4 backdrop-blur-md focus-within:border-sky-400/60">
                <Mail size={15} className="shrink-0 text-white/35" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Your email"
                  aria-label="Email address"
                  className="h-9 min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
                />
                <button
                  type="submit"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-navy-950 transition hover:bg-sky-100"
                  aria-label="Subscribe"
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
            <Link to="/planner" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-sky-300 transition hover:gap-3 hover:text-white">
              Start your next trip <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-xs text-white/35 sm:flex-row">
          <p>© {new Date().getFullYear()} Wanderly. Made for the curious.</p>
          <div className="flex items-center gap-5">
            <a href="#" onClick={(event) => event.preventDefault()} className="hover:text-white/70">Terms</a>
            <a href="#" onClick={(event) => event.preventDefault()} className="hover:text-white/70">Privacy</a>
            <a href="#" onClick={(event) => event.preventDefault()} className="hover:text-white/70">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
