import {
  Compass,
  Sparkles,
  Mountain,
  Waves,
  Landmark,
  UtensilsCrossed,
  ShoppingBag,
  TreePine,
  Palette,
  Backpack,
  Heart,
  Users,
  User,
  Crown,
  Wallet,
  Clock3,
  MapPin,
  CalendarDays,
  CircleDollarSign,
  CloudSun,
  Route,
  Luggage,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

export const TRAVEL_STYLES: {
  name: string;
  icon: LucideIcon;
  description: string;
  accent: string;
  bg: string;
}[] = [
  {
    name: 'Adventure',
    icon: Mountain,
    description: 'Hikes, hidden trails and a little adrenaline.',
    accent: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    name: 'Relaxation',
    icon: Waves,
    description: 'Slow mornings, long lunches and sea air.',
    accent: 'text-sky-600',
    bg: 'bg-sky-50',
  },
  {
    name: 'Family',
    icon: Users,
    description: 'Easy days that work for every generation.',
    accent: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  {
    name: 'Solo',
    icon: User,
    description: 'Freedom, new friends and your own rhythm.',
    accent: 'text-violet-600',
    bg: 'bg-violet-50',
  },
  {
    name: 'Luxury',
    icon: Crown,
    description: 'Exceptional stays, private access, no rush.',
    accent: 'text-rose-600',
    bg: 'bg-rose-50',
  },
  {
    name: 'Budget',
    icon: Wallet,
    description: 'Local-first, clever choices, more for less.',
    accent: 'text-teal-600',
    bg: 'bg-teal-50',
  },
];

export const INTERESTS: { name: string; icon: LucideIcon }[] = [
  { name: 'Nature', icon: TreePine },
  { name: 'Beaches', icon: Waves },
  { name: 'Mountains', icon: Mountain },
  { name: 'Historical Places', icon: Landmark },
  { name: 'Shopping', icon: ShoppingBag },
  { name: 'Food', icon: UtensilsCrossed },
  { name: 'Culture', icon: Palette },
];

export const INTEREST_ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  INTERESTS.map((interest) => [interest.name, interest.icon]),
);

export const STYLE_ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  TRAVEL_STYLES.map((style) => [style.name, style.icon]),
);

export const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI itineraries, with taste',
    description:
      'A thoughtful day-by-day plan shaped around your pace, interests and budget — never a generic top-ten list.',
    accent: 'from-sky-400 to-cyan-300',
  },
  {
    icon: CircleDollarSign,
    title: 'A budget you can trust',
    description:
      'Flights, stays, food, transport and activities, broken down clearly before you book a thing.',
    accent: 'from-teal-400 to-emerald-300',
  },
  {
    icon: CloudSun,
    title: 'Weather, already considered',
    description:
      'Live forecasts and seasonal guidance so you pack right and plan outdoor days with confidence.',
    accent: 'from-amber-300 to-orange-300',
  },
  {
    icon: Route,
    title: 'Every place on the map',
    description:
      'See your attractions, neighbourhoods and routes at a glance, then navigate without the guesswork.',
    accent: 'from-indigo-400 to-violet-300',
  },
  {
    icon: Luggage,
    title: 'Everything in one place',
    description:
      'Saved itineraries, editable plans and packing lists that travel with you from dreaming to boarding.',
    accent: 'from-rose-400 to-pink-300',
  },
  {
    icon: ShieldCheck,
    title: 'Your trips stay yours',
    description:
      'Private accounts, secure sessions and a home for every itinerary you create.',
    accent: 'from-slate-400 to-slate-300',
  },
];

export const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Tell us the shape of your trip',
    description:
      'Dates, destination, who’s coming and what makes a trip feel like yours. Takes less than a minute.',
    icon: MapPin,
  },
  {
    step: '02',
    title: 'Let the concierge do the thinking',
    description:
      'Wanderly balances sights, food, travel time and budget into a plan that actually feels doable.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Make it yours and go',
    description:
      'Save it, tweak the details, check the weather and bring your itinerary wherever the trip takes you.',
    icon: Compass,
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'It planned the Santorini trip I had been trying to organise for two years — and found a tiny taverna we still talk about.',
    name: 'Amelia R.',
    detail: 'Santorini · 6 days',
    initials: 'AR',
    color: 'bg-sky-100 text-sky-700',
  },
  {
    quote:
      'The budget breakdown was the game changer. We knew exactly what we could afford before booking anything.',
    name: 'Daniel & Mia',
    detail: 'Bali · 9 days',
    initials: 'DM',
    color: 'bg-teal-100 text-teal-700',
  },
  {
    quote:
      'As a solo traveller, I loved that it gave me structure but still left room to disappear for an afternoon.',
    name: 'Noor K.',
    detail: 'Kyoto · 7 days',
    initials: 'NK',
    color: 'bg-amber-100 text-amber-700',
  },
];

export const NAV_LINKS = [
  { label: 'Explore', to: '/explore' },
  { label: 'AI Planner', to: '/planner' },
  { label: 'How it works', to: '/#how-it-works' },
];

export const BUDGET_CATEGORIES = [
  { key: 'flights', label: 'Flights', icon: 'plane', color: '#0ea5e9' },
  { key: 'accommodation', label: 'Stay', icon: 'hotel', color: '#0bc4ae' },
  { key: 'food', label: 'Food', icon: 'food', color: '#d99a4c' },
  { key: 'activities', label: 'Activities', icon: 'ticket', color: '#7c8cf8' },
  { key: 'transportation', label: 'Transport', icon: 'car', color: '#f472b6' },
  { key: 'shopping', label: 'Shopping', icon: 'bag', color: '#e2b36d' },
  { key: 'misc', label: 'Extras', icon: 'sparkles', color: '#94a3b8' },
] as const;

export const WEATHER_ICONS: Record<string, string> = {
  sun: 'sun',
  'cloud-sun': 'cloud-sun',
  cloud: 'cloud',
  fog: 'fog',
  drizzle: 'drizzle',
  rain: 'rain',
  snow: 'snow',
  storm: 'storm',
};

export const POPULAR_DESTINATIONS = [
  'Santorini',
  'Bali',
  'Kyoto',
  'Paris',
  'Maldives',
  'Tokyo',
  'Rome',
  'Marrakech',
  'Iceland',
  'Cape Town',
];

export const BUDGET_QUICK_VALUES = [1500, 2500, 4000, 6000, 10000];

export const PACE_OPTIONS = ['Slow', 'Balanced', 'Active'];

export const AUTH_IMAGE = '/images/destinations/travel-auth.jpg';
export const GENERIC_IMAGE = '/images/destinations/travel-generic.jpg';
