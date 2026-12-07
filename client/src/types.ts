export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Activity {
  time: string;
  title: string;
  description: string;
  location: string;
  type: string;
  cost: number;
  duration: string;
  coordinates?: Coordinates;
}

export interface Meal {
  type: string;
  name: string;
  description: string;
  cost: number;
  time: string;
}

export interface TripDay {
  day: number;
  date: string;
  dateLabel: string;
  title: string;
  summary: string;
  activities: Activity[];
  meals: Meal[];
  tip: string;
  estimatedCost: number;
}

export interface Attraction {
  name: string;
  description: string;
  category: string;
  coordinates: Coordinates;
  rating: number;
  duration: string;
  cost: number;
  order?: number;
}

export interface Food {
  name: string;
  description: string;
  price: number;
  type: string;
}

export interface BudgetBreakdown {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  transportation: number;
  shopping: number;
  misc: number;
  total: number;
  perPerson: number;
  perDay: number;
  currency: string;
  nightlyRate: number;
  rooms: number;
  note: string;
}

export interface TransportOption {
  mode: string;
  description: string;
  estimatedCost: number;
  icon: string;
}

export interface StayInfo {
  area: string;
  type: string;
  why: string;
  nightlyEstimate: number;
  rooms: number;
}

export interface WeatherDay {
  date: string;
  code: number;
  label: string;
  icon: string;
  max: number;
  min: number;
  precipitationProbability: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherData {
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    precipitation: number;
    windSpeed: number;
    isDay: boolean;
    code: number;
    label: string;
    icon: string;
  };
  daily: WeatherDay[];
  timezone: string;
  source: string;
  fetchedAt: string;
}

export interface ItineraryPlan {
  id: string;
  source: string;
  engine: string;
  createdAt: string;
  destination: string;
  destinationSlug: string;
  country: string;
  continent: string;
  origin: string;
  image: string;
  gallery?: string[];
  tagline: string;
  title: string;
  summary: string;
  longDescription: string;
  startDate: string;
  endDate: string;
  dateRange: string;
  daysCount: number;
  nights: number;
  travelers: number;
  style: string;
  pace: string;
  interests: string[];
  budgetTarget: number;
  coordinates: Coordinates | null;
  bestTime: string;
  rating: number;
  reviews: number;
  highlights: string[];
  stay: StayInfo;
  days: TripDay[];
  attractions: Attraction[];
  foods: Food[];
  transportation: TransportOption[];
  estimatedBudget: BudgetBreakdown;
  tips: string[];
  packingList: string[];
  phrases: { phrase: string; meaning: string }[];
  localNote: string;
  weather: { note: string; bestTime: string };
  visaNote: string;
  aiInsight: string;
  aiNotice?: string;
  notes?: string;
  savedAt?: string;
  updatedAt?: string;
}

export interface Destination {
  slug: string;
  name: string;
  country: string;
  continent: string;
  image: string;
  tagline: string;
  description: string;
  longDescription: string;
  tags: string[];
  coordinates: Coordinates;
  bestTime: string;
  idealDays: number;
  rating: number;
  reviews: number;
  currency: string;
  language: string;
  airport: string;
  dailyBudget: { budget: number; comfort: number; luxury: number };
  highlights: string[];
  attractions: Attraction[];
  foods: Food[];
  tips: string[];
}

export type DestinationSummary = Omit<
  Destination,
  'longDescription' | 'attractions' | 'foods' | 'tips' | 'currency' | 'language' | 'airport'
>;

export interface UserPreferences {
  styles?: string[];
  interests?: string[];
  currency?: string;
  pace?: string;
  notifications?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  homeCity?: string;
  preferences?: UserPreferences;
  avatarColor?: string;
  createdAt: string;
}

export interface TripSummary {
  id: string;
  title: string;
  destination: string;
  destinationSlug: string;
  country: string;
  image: string;
  startDate: string;
  endDate: string;
  dateRange: string;
  daysCount: number;
  travelers: number;
  style: string;
  interests: string[];
  budgetTarget: number;
  estimatedTotal: number;
  pace: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedTrip {
  id: string;
  createdAt: string;
  updatedAt: string;
  plan: ItineraryPlan;
}

export interface PlannerInput {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  style: string;
  interests: string[];
}

export interface AiStatus {
  enabled: boolean;
  model: string;
  provider: string;
  styles: string[];
  interests: string[];
}
