import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';

import { destinations, destinationMap, destinationSummary } from './destinations.js';
import { buildFallbackPlan } from './planner.js';
import { generateTravelPlan, aiMeta } from './ai.js';
import { geocodePlace, getWeather } from './external.js';
import {
  createTrip,
  createUser,
  deleteTrip,
  findUserByEmail,
  findUserById,
  getTripById,
  getUserTrips,
  savedTripResponse,
  seedUser,
  tripSummary,
  updateTrip,
  updateUser,
} from './store.js';
import { optionalAuth, publicUser, requireAuth, signToken, validateEmail } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(express.json({ limit: '2mb' }));
app.use((req, res, next) => {
  const allowed = process.env.CLIENT_URL || 'http://localhost:5173';
  const origin = req.headers.origin;
  if (origin && (origin === allowed || origin.startsWith('http://localhost:'))) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Vary', 'Origin');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.' },
});
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'The planner is taking a breather. Please try again in a few minutes.' },
});

function cleanString(value, max = 200) {
  return String(value || '').trim().slice(0, max);
}

function parseDateInput(value) {
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function validatePlan(plan) {
  return (
    plan &&
    typeof plan === 'object' &&
    typeof plan.destination === 'string' &&
    plan.destination.length > 0 &&
    Array.isArray(plan.days) &&
    plan.days.length > 0 &&
    plan.days.length <= 14 &&
    Array.isArray(plan.attractions) &&
    plan.estimatedBudget
  );
}

// ── Health ───────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    name: 'Wanderly API',
    ai: aiMeta.enabled ? aiMeta.model : 'Wanderly Intelligence',
    destinations: destinations.length,
    time: new Date().toISOString(),
  });
});

app.get('/api/ai/status', (_req, res) => {
  res.json({ ...aiMeta, provider: aiMeta.enabled ? 'openai-compatible' : 'built-in' });
});

// ── Auth ─────────────────────────────────────────────────────
app.post('/api/auth/register', authLimiter, async (req, res, next) => {
  try {
    const name = cleanString(req.body?.name, 70);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const password = String(req.body?.password || '');
    const homeCity = cleanString(req.body?.homeCity, 100);

    if (name.length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
    if (!validateEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ error: 'Your password must be at least 8 characters.' });
    if (await findUserByEmail(email)) {
      return res.status(409).json({ error: 'An account with this email already exists. Try signing in.' });
    }

    const passwordHash = await bcrypt.hash(password, 11);
    const user = await createUser({ name, email, passwordHash, homeCity });
    const token = signToken(user);
    res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/login', authLimiter, async (req, res, next) => {
  try {
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const password = String(req.body?.password || '');
    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Email or password is incorrect.' });
    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) return res.status(401).json({ error: 'Email or password is incorrect.' });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.put('/api/auth/profile', requireAuth, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body?.name !== undefined) {
      const name = cleanString(req.body.name, 70);
      if (name.length < 2) return res.status(400).json({ error: 'Please enter a valid name.' });
      updates.name = name;
    }
    if (req.body?.homeCity !== undefined) updates.homeCity = cleanString(req.body.homeCity, 100);
    if (req.body?.preferences !== undefined) {
      const preferences = req.body.preferences || {};
      updates.preferences = {
        styles: Array.isArray(preferences.styles)
          ? preferences.styles.filter((item) => typeof item === 'string').slice(0, 6)
          : [],
        interests: Array.isArray(preferences.interests)
          ? preferences.interests.filter((item) => typeof item === 'string').slice(0, 10)
          : [],
        currency: cleanString(preferences.currency || 'USD', 8).toUpperCase(),
        pace: cleanString(preferences.pace || 'Balanced', 30),
        notifications: Boolean(preferences.notifications),
      };
    }
    const user = await updateUser(req.user.id, updates);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.put('/api/auth/password', requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    if (!(await bcrypt.compare(currentPassword, req.user.passwordHash))) {
      return res.status(400).json({ error: 'Your current password is incorrect.' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Your new password must be at least 8 characters.' });
    }
    const passwordHash = await bcrypt.hash(newPassword, 11);
    await updateUser(req.user.id, { passwordHash });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

// ── Destinations ─────────────────────────────────────────────
app.get('/api/destinations', (req, res) => {
  const query = cleanString(req.query.q, 80).toLowerCase();
  let results = destinations;
  if (query) {
    results = results.filter((destination) =>
      [destination.name, destination.country, destination.continent, ...destination.tags]
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }
  res.json({ destinations: results.map(destinationSummary) });
});

app.get('/api/destinations/:slug', (req, res) => {
  const destination = destinationMap.get(req.params.slug);
  if (!destination) return res.status(404).json({ error: 'Destination not found.' });
  res.json({ destination });
});

// ── AI Planner ───────────────────────────────────────────────
app.post('/api/ai/generate', aiLimiter, optionalAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const destination = cleanString(body.destination, 100);
    const origin = cleanString(body.origin, 100);
    const startDate = parseDateInput(body.startDate);
    const endDate = parseDateInput(body.endDate);
    const travelers = Number(body.travelers);
    const budget = Number(body.budget);

    if (!destination) return res.status(400).json({ error: 'Where would you like to go?' });
    if (!startDate) return res.status(400).json({ error: 'Please choose a departure date.' });
    if (!endDate) return res.status(400).json({ error: 'Please choose a return date.' });
    if (endDate < startDate) return res.status(400).json({ error: 'Your return date must be after departure.' });
    if (!Number.isFinite(travelers) || travelers < 1 || travelers > 16) {
      return res.status(400).json({ error: 'Please choose between 1 and 16 travellers.' });
    }
    if (!Number.isFinite(budget) || budget < 0) {
      return res.status(400).json({ error: 'Please enter a valid travel budget.' });
    }

    const plan = await generateTravelPlan({
      origin,
      destination,
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
      travelers,
      budget,
      style: body.style,
      interests: body.interests,
    });

    res.json({ plan });
  } catch (error) {
    next(error);
  }
});

// ── Weather & geocoding ──────────────────────────────────────
app.get('/api/weather', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.status(400).json({ error: 'Latitude and longitude are required.' });
  }
  const weather = await getWeather(lat, lng);
  if (!weather) return res.status(503).json({ error: 'Live weather is temporarily unavailable.' });
  res.json(weather);
});

app.get('/api/geocode', async (req, res) => {
  const query = cleanString(req.query.q, 100);
  if (!query) return res.status(400).json({ error: 'A place name is required.' });
  const result = await geocodePlace(query);
  if (!result) return res.status(404).json({ error: 'We could not find that place.' });
  res.json({ result });
});

// ── Saved trips ──────────────────────────────────────────────
app.get('/api/trips', requireAuth, async (req, res, next) => {
  try {
    const trips = await getUserTrips(req.user.id);
    res.json({ trips: trips.map(tripSummary) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/trips', requireAuth, async (req, res, next) => {
  try {
    const plan = req.body?.plan;
    if (!validatePlan(plan)) return res.status(400).json({ error: 'This itinerary is incomplete and cannot be saved.' });
    if (plan.days.length > 14) return res.status(400).json({ error: 'Trips can be up to 14 days.' });
    const cleanPlan = {
      ...plan,
      title: cleanString(plan.title, 140) || `${plan.destination} itinerary`,
      mapRoutes: Array.isArray(plan.mapRoutes) ? plan.mapRoutes : [],
      savedAt: new Date().toISOString(),
    };
    const trip = await createTrip(req.user.id, cleanPlan);
    res.status(201).json({ trip: savedTripResponse(trip) });
  } catch (error) {
    next(error);
  }
});

app.get('/api/trips/:id', requireAuth, async (req, res, next) => {
  try {
    const trip = await getTripById(req.params.id, req.user.id);
    if (!trip) return res.status(404).json({ error: 'Trip not found.' });
    res.json({ trip: savedTripResponse(trip) });
  } catch (error) {
    next(error);
  }
});

app.put('/api/trips/:id', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const updates = {};
    if (body.title !== undefined) {
      const title = cleanString(body.title, 140);
      if (title.length < 2) return res.status(400).json({ error: 'Please use a longer trip name.' });
      updates.title = title;
    }
    if (body.travelers !== undefined) {
      const travelers = Number(body.travelers);
      if (!Number.isInteger(travelers) || travelers < 1 || travelers > 16) {
        return res.status(400).json({ error: 'Travellers must be between 1 and 16.' });
      }
      updates.travelers = travelers;
    }
    if (body.budgetTarget !== undefined) {
      const budget = Number(body.budgetTarget);
      if (!Number.isFinite(budget) || budget < 0) return res.status(400).json({ error: 'Invalid budget.' });
      updates.budgetTarget = Math.round(budget);
    }
    if (body.style !== undefined) updates.style = cleanString(body.style, 40);
    if (Array.isArray(body.interests)) {
      updates.interests = body.interests.filter((item) => typeof item === 'string').slice(0, 10);
    }
    if (body.notes !== undefined) updates.notes = cleanString(body.notes, 2000);
    const trip = await updateTrip(req.params.id, req.user.id, updates);
    if (!trip) return res.status(404).json({ error: 'Trip not found.' });
    res.json({ trip: savedTripResponse(trip), summary: tripSummary(trip) });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/trips/:id', requireAuth, async (req, res, next) => {
  try {
    const deleted = await deleteTrip(req.params.id, req.user.id);
    if (!deleted) return res.status(404).json({ error: 'Trip not found.' });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

// ── Demo content ─────────────────────────────────────────────
async function seedDemo() {
  try {
    const email = 'demo@wanderly.ai';
    let user = await findUserByEmail(email);
    if (!user) {
      user = await seedUser({
        name: 'Alex Morgan',
        email,
        passwordHash: await bcrypt.hash('demo1234', 11),
        homeCity: 'London, United Kingdom',
        preferences: {
          styles: ['Relaxation', 'Culture'],
          interests: ['Food', 'Beaches', 'Culture'],
          currency: 'USD',
          pace: 'Balanced',
          notifications: false,
        },
      });
      console.info('[seed] Demo account created: demo@wanderly.ai / demo1234');
    }

    if (!user.demoSeeded) {
      const today = new Date();
      today.setUTCHours(12, 0, 0, 0);

      const santorini = buildFallbackPlan({
        origin: 'London, United Kingdom',
        destination: 'Santorini',
        startDate: addDays(today, 42).toISOString().slice(0, 10),
        endDate: addDays(today, 46).toISOString().slice(0, 10),
        travelers: 2,
        budget: 4200,
        style: 'Relaxation',
        interests: ['Beaches', 'Food', 'Culture'],
      });
      const kyoto = buildFallbackPlan({
        origin: 'London, United Kingdom',
        destination: 'Kyoto',
        startDate: addDays(today, 68).toISOString().slice(0, 10),
        endDate: addDays(today, 73).toISOString().slice(0, 10),
        travelers: 2,
        budget: 5200,
        style: 'Culture',
        interests: ['Culture', 'Food', 'Historical Places'],
      });

      await createTrip(user.id, santorini);
      await createTrip(user.id, kyoto);
      await updateUser(user.id, { demoSeeded: true });
      console.info('[seed] Demo trips created.');
    }
  } catch (error) {
    console.warn('[seed] Could not create demo content:', error.message);
  }
}

// ── Static client in production ──────────────────────────────
const clientDist = path.resolve(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: '1h', index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.json({ message: 'Wanderly API is running. Start the Vite client on port 5173.' });
  });
}

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((error, _req, res, _next) => {
  console.error('[server]', error);
  if (res.headersSent) return;
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});

await seedDemo();

app.listen(PORT, () => {
  console.log(`\n  ✈  Wanderly API running on http://localhost:${PORT}`);
  console.log(`     AI mode: ${aiMeta.enabled ? aiMeta.model : 'Wanderly Intelligence (built-in)'}`);
  console.log(`     Demo: demo@wanderly.ai / demo1234\n`);
});
