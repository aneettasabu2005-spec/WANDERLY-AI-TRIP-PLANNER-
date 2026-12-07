import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Compass,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Sparkles,
  Star,
  User as UserIcon,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, ApiError } from '../lib/api';
import { cn } from '../lib/format';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, loading, signIn, signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next');
  const safeNext = next && next.startsWith('/') ? next : '/trips';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeCity, setHomeCity] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [ai, setAi] = useState<{ enabled: boolean; model: string } | null>(null);

  const isRegister = mode === 'register';

  useEffect(() => {
    api.aiStatus().then(setAi).catch(() => setAi(null));
  }, []);

  useEffect(() => {
    setError('');
  }, [mode]);

  if (!loading && user) {
    return <Navigate to={safeNext} replace />;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (isRegister && name.trim().length < 2) {
      setError('Please tell us your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Your password needs at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      if (isRegister) {
        const account = await signUp({
          name: name.trim(),
          email: email.trim(),
          password,
          homeCity: homeCity.trim(),
        });
        toast(`Welcome to Wanderly, ${account.name.split(' ')[0]}.`);
      } else {
        const account = await signIn(email.trim(), password);
        toast(`Welcome back, ${account.name.split(' ')[0]}.`);
      }
      navigate(safeNext, { replace: true });
    } catch (submitError) {
      setError(submitError instanceof ApiError ? submitError.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@wanderly.ai');
    setPassword('demo1234');
    setError('');
    toast('Demo credentials filled. Choose Sign in to explore.', 'info');
  };

  return (
    <main className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        {/* Visual side */}
        <div className="relative hidden overflow-hidden bg-navy-950 lg:block">
          <img
            src="/images/destinations/travel-auth.jpg"
            alt="A quiet travel scene"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-navy-950/92 via-navy-950/52 to-navy-950/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/10 to-navy-950/65" />
          <div className="noise-overlay absolute inset-0" />

          <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
            <Logo light />

            <div className="max-w-md">
              <span className="pill-light mb-5"><Sparkles size={11} className="text-teal-300" /> AI travel concierge</span>
              <h1 className="text-[52px] font-medium leading-[1.02] tracking-[-0.04em] text-white xl:text-[62px]">
                The best trips
                <br />
                begin with a
                <br />
                <span className="display-italic text-sky-200">little wonder.</span>
              </h1>
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">
                Personal itineraries, thoughtful budgets and all the small details — so you can spend
                your energy on the journey, not the planning.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {['Personalised', 'Budget-aware', 'Beautifully mapped'].map((item) => (
                  <span key={item} className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[10px] font-bold text-white/70 backdrop-blur-md">
                    <Check size={10} className="text-teal-300" /> {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-end justify-between gap-6">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {['AR', 'MK', 'SJ'].map((initials, index) => (
                      <span
                        key={initials}
                        className={cn(
                          'grid h-7 w-7 place-items-center rounded-full border-2 border-navy-900 text-[8px] font-extrabold text-navy-950',
                          ['bg-sky-300', 'bg-teal-300', 'bg-amber-300'][index],
                        )}
                      >
                        {initials}
                      </span>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-amber-300">
                      {Array.from({ length: 5 }, (_, index) => <Star key={index} size={9} className="fill-amber-300" />)}
                      <span className="ml-1 text-[10px] font-bold text-white">4.9</span>
                    </div>
                    <p className="text-[9px] text-white/45">Loved by 12,400+ travellers</p>
                  </div>
                </div>
              </div>
              <p className="text-right text-[10px] font-semibold uppercase tracking-[0.15em] text-white/30">
                Travel well.
                <br />
                Wander often.
              </p>
            </div>
          </div>
        </div>

        {/* Form side */}
        <div className="relative flex min-h-screen flex-col bg-white">
          <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
            <div className="lg:hidden">
              <Logo />
            </div>
            <div className="ml-auto flex items-center gap-2 text-xs text-navy-400">
              <span className="hidden sm:inline">{isRegister ? 'Already have an account?' : 'New to Wanderly?'}</span>
              <Link
                to={`${isRegister ? '/login' : '/register'}${next ? `?next=${encodeURIComponent(next)}` : ''}`}
                className="rounded-full border border-navy-200 px-3.5 py-2 text-[11px] font-bold text-navy-800 transition hover:border-sky-300 hover:bg-sky-50"
              >
                {isRegister ? 'Sign in' : 'Create account'}
              </Link>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-8 lg:px-12">
            <div className="w-full max-w-[430px]">
              <span className="eyebrow">
                {isRegister ? <Sparkles size={12} /> : <Compass size={12} />}
                {isRegister ? 'Begin your next chapter' : 'Welcome back'}
              </span>
              <h2 className="mt-3 text-[34px] font-medium leading-tight tracking-[-0.035em] sm:text-[40px]">
                {isRegister ? (
                  <>
                    Create your
                    <span className="display-italic text-sky-600"> travel journal.</span>
                  </>
                ) : (
                  <>
                    Your trips are
                    <span className="display-italic text-sky-600"> waiting.</span>
                  </>
                )}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-500">
                {isRegister
                  ? 'Save itineraries, refine your preferences and keep every big idea in one beautiful place.'
                  : 'Sign in to pick up where you left off or start planning somewhere new.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                {isRegister && (
                  <div>
                    <label htmlFor="name" className="label">Full name</label>
                    <div className="relative">
                      <UserIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                      <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Alex Morgan"
                        className="input-field pl-11"
                        required
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="label">Email address</label>
                  <div className="relative">
                    <Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="input-field pl-11"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="label">Password</label>
                    {!isRegister && (
                      <button
                        type="button"
                        onClick={() => toast('Password reset is not enabled in this demo. Use the demo account to explore.', 'info')}
                        className="mb-2 text-[11px] font-semibold text-sky-700 hover:text-sky-900"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <LockKeyhole size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
                      className="input-field px-11"
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-navy-400 transition hover:bg-navy-50 hover:text-navy-700"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {isRegister && password.length > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex flex-1 gap-1">
                        {[1, 2, 3].map((level) => (
                          <span
                            key={level}
                            className={cn(
                              'h-1 flex-1 rounded-full transition-colors',
                              password.length >= level * 4 + 2 ? 'bg-teal-400' : 'bg-navy-100',
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-semibold text-navy-400">
                        {password.length >= 11 ? 'Strong' : password.length >= 8 ? 'Good' : 'Keep going'}
                      </span>
                    </div>
                  )}
                </div>

                {isRegister && (
                  <div>
                    <label htmlFor="homeCity" className="label">
                      Home city <span className="font-normal normal-case tracking-normal text-navy-400">(optional)</span>
                    </label>
                    <div className="relative">
                      <MapPin size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                      <input
                        id="homeCity"
                        type="text"
                        autoComplete="address-level2"
                        value={homeCity}
                        onChange={(event) => setHomeCity(event.target.value)}
                        placeholder="Where do you usually fly from?"
                        className="input-field pl-11"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700" role="alert">
                    {error}
                  </div>
                )}

                <button type="submit" disabled={submitting} className="btn-primary mt-1 w-full !py-4">
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      {isRegister ? 'Creating your account…' : 'Signing you in…'}
                    </>
                  ) : (
                    <>
                      {isRegister ? 'Create my account' : 'Sign in'}
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-navy-100" />
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-navy-400">or explore first</span>
                <span className="h-px flex-1 bg-navy-100" />
              </div>

              <button type="button" onClick={fillDemo} className="btn-secondary w-full !py-3.5">
                <Sparkles size={15} className="text-sky-500" /> Use the demo account
              </button>

              {ai && (
                <p className="mt-4 text-center text-[10px] text-navy-400">
                  <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-teal-400" />
                  {ai.enabled ? `Live ${ai.model} itinerary generation` : 'Wanderly Intelligence planner ready'}
                </p>
              )}

              <p className="mt-6 text-center text-[11px] leading-relaxed text-navy-400">
                By continuing you agree to our{' '}
                <a href="#" onClick={(event) => event.preventDefault()} className="font-semibold text-navy-600 hover:text-sky-700">Terms</a> and{' '}
                <a href="#" onClick={(event) => event.preventDefault()} className="font-semibold text-navy-600 hover:text-sky-700">Privacy Policy</a>.
                <br />
                Secure sessions · your trips stay private.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
