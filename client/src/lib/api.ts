import type {
  AiStatus,
  Destination,
  DestinationSummary,
  ItineraryPlan,
  PlannerInput,
  SavedTrip,
  TripSummary,
  User,
  WeatherData,
} from '../types';

const TOKEN_KEY = 'wanderly_token';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the Wanderly server. Check your connection and try again.', 0);
  }

  let payload: any = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      setToken(null);
      window.dispatchEvent(new Event('wanderly:unauthorized'));
    }
    throw new ApiError(payload?.error || 'Something went wrong. Please try again.', response.status);
  }
  return payload as T;
}

export const api = {
  health: () => request<{ ok: boolean }>('/health'),
  aiStatus: () => request<AiStatus>('/ai/status'),

  destinations: (query = '') =>
    request<{ destinations: DestinationSummary[] }>(
      `/destinations${query ? `?q=${encodeURIComponent(query)}` : ''}`,
    ),
  destination: (slug: string) => request<{ destination: Destination }>(`/destinations/${slug}`),

  register: (body: { name: string; email: string; password: string; homeCity?: string }) =>
    request<{ token: string; user: User }>('/auth/register', { method: 'POST', body }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/login', { method: 'POST', body }),
  me: () => request<{ user: User }>('/auth/me'),
  updateProfile: (body: {
    name?: string;
    homeCity?: string;
    preferences?: User['preferences'];
  }) => request<{ user: User }>('/auth/profile', { method: 'PUT', body }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean }>('/auth/password', { method: 'PUT', body }),

  generatePlan: (body: PlannerInput) =>
    request<{ plan: ItineraryPlan }>('/ai/generate', { method: 'POST', body }),

  weather: (lat: number, lng: number) =>
    request<WeatherData>(`/weather?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`),
  geocode: (query: string) =>
    request<{ result: { name: string; country: string; latitude: number; longitude: number } }>(
      `/geocode?q=${encodeURIComponent(query)}`,
    ),

  trips: () => request<{ trips: TripSummary[] }>('/trips'),
  trip: (id: string) => request<{ trip: SavedTrip }>(`/trips/${id}`),
  saveTrip: (plan: ItineraryPlan) =>
    request<{ trip: SavedTrip }>('/trips', { method: 'POST', body: { plan } }),
  updateTrip: (
    id: string,
    body: Partial<{
      title: string;
      travelers: number;
      budgetTarget: number;
      style: string;
      interests: string[];
      notes: string;
    }>,
  ) => request<{ trip: SavedTrip; summary: TripSummary }>(`/trips/${id}`, { method: 'PUT', body }),
  deleteTrip: (id: string) => request<{ ok: boolean }>(`/trips/${id}`, { method: 'DELETE' }),
};
