import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let cache = null;
let loading = null;
let writeQueue = Promise.resolve();

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readDb() {
  await ensureDir();
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      trips: Array.isArray(parsed.trips) ? parsed.trips : [],
      createdAt: parsed.createdAt || new Date().toISOString(),
    };
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('[store] Could not read database, starting fresh:', error.message);
    }
    return { users: [], trips: [], createdAt: new Date().toISOString() };
  }
}

async function load() {
  if (cache) return cache;
  if (!loading) {
    loading = readDb().then((db) => {
      cache = db;
      return db;
    });
  }
  return loading;
}

async function persist() {
  await ensureDir();
  const tempFile = `${DB_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(cache, null, 2), 'utf8');
  await fs.rename(tempFile, DB_FILE);
}

export async function getDb() {
  return load();
}

export async function mutate(fn) {
  const db = await load();
  const result = fn(db);
  writeQueue = writeQueue.then(persist).catch((error) => {
    console.error('[store] Failed to persist database:', error);
  });
  await writeQueue;
  return result;
}

export async function findUserByEmail(email) {
  const db = await load();
  const normalized = String(email || '').trim().toLowerCase();
  return db.users.find((user) => user.email === normalized) || null;
}

export async function findUserById(id) {
  const db = await load();
  return db.users.find((user) => user.id === id) || null;
}

export async function createUser({ name, email, passwordHash, homeCity = '', preferences = {} }) {
  const now = new Date().toISOString();
  const user = {
    id: crypto.randomUUID(),
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    passwordHash,
    homeCity,
    preferences,
    avatarColor: ['#06bdf1', '#0bc4ae', '#d99a4c', '#7c8cf8', '#f472b6'][Math.floor(Math.random() * 5)],
    createdAt: now,
    updatedAt: now,
  };
  await mutate((db) => {
    db.users.push(user);
  });
  return user;
}

export async function updateUser(id, updates) {
  return mutate((db) => {
    const user = db.users.find((entry) => entry.id === id);
    if (!user) return null;
    Object.assign(user, updates, { updatedAt: new Date().toISOString() });
    return user;
  });
}

export async function getUserTrips(userId) {
  const db = await load();
  return db.trips
    .filter((trip) => trip.userId === userId)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export async function getTripById(id, userId) {
  const db = await load();
  return db.trips.find((trip) => trip.id === id && trip.userId === userId) || null;
}

export async function createTrip(userId, plan) {
  const now = new Date().toISOString();
  const trip = {
    id: crypto.randomUUID(),
    userId,
    createdAt: now,
    updatedAt: now,
    plan,
  };
  await mutate((db) => {
    db.trips.push(trip);
  });
  return trip;
}

export async function updateTrip(id, userId, updates) {
  return mutate((db) => {
    const trip = db.trips.find((entry) => entry.id === id && entry.userId === userId);
    if (!trip) return null;
    if (updates.title) trip.plan.title = updates.title;
    if (updates.startDate) trip.plan.startDate = updates.startDate;
    if (updates.endDate) trip.plan.endDate = updates.endDate;
    if (updates.travelers) trip.plan.travelers = updates.travelers;
    if (updates.budgetTarget !== undefined) trip.plan.budgetTarget = updates.budgetTarget;
    if (updates.style) trip.plan.style = updates.style;
    if (updates.interests) trip.plan.interests = updates.interests;
    if (updates.notes !== undefined) trip.plan.notes = String(updates.notes).slice(0, 2000);
    trip.plan.updatedAt = new Date().toISOString();
    trip.updatedAt = trip.plan.updatedAt;
    return trip;
  });
}

export async function deleteTrip(id, userId) {
  return mutate((db) => {
    const index = db.trips.findIndex((entry) => entry.id === id && entry.userId === userId);
    if (index === -1) return false;
    db.trips.splice(index, 1);
    return true;
  });
}

export function tripSummary(trip) {
  const plan = trip.plan || {};
  return {
    id: trip.id,
    title: plan.title,
    destination: plan.destination,
    destinationSlug: plan.destinationSlug,
    country: plan.country,
    image: plan.image,
    startDate: plan.startDate,
    endDate: plan.endDate,
    dateRange: plan.dateRange,
    daysCount: plan.daysCount,
    travelers: plan.travelers,
    style: plan.style,
    interests: plan.interests,
    budgetTarget: plan.budgetTarget,
    estimatedTotal: plan.estimatedBudget?.total || 0,
    pace: plan.pace,
    createdAt: trip.createdAt,
    updatedAt: trip.updatedAt,
  };
}

export function savedTripResponse(trip) {
  return {
    id: trip.id,
    createdAt: trip.createdAt,
    updatedAt: trip.updatedAt,
    plan: trip.plan,
  };
}

export async function seedUser(user) {
  if (await findUserByEmail(user.email)) return findUserByEmail(user.email);
  return createUser(user);
}

export const dbPath = DB_FILE;
