import crypto from 'node:crypto';
import { findDestination } from './destinations.js';

export const TRAVEL_STYLES = ['Adventure', 'Relaxation', 'Family', 'Solo', 'Luxury', 'Budget'];
export const INTERESTS = ['Nature', 'Beaches', 'Mountains', 'Historical Places', 'Shopping', 'Food', 'Culture'];

const STYLE_META = {
  Adventure: {
    label: 'adventure',
    pace: 'Active',
    budgetBand: 'comfort',
    multiplier: 1,
    titleWords: ['Wild', 'Bold', 'High-Altitude'],
  },
  Relaxation: {
    label: 'slow',
    pace: 'Slow',
    budgetBand: 'comfort',
    multiplier: 1.05,
    titleWords: ['Slow', 'Serene', 'Sun-Soaked'],
  },
  Family: {
    label: 'family',
    pace: 'Balanced',
    budgetBand: 'budget',
    multiplier: 0.95,
    titleWords: ['Memory-Making', 'Easy-Going', 'Family'],
  },
  Solo: {
    label: 'solo',
    pace: 'Balanced',
    budgetBand: 'budget',
    multiplier: 0.9,
    titleWords: ['Solo', 'Open-Road', 'Free-Spirited'],
  },
  Luxury: {
    label: 'luxury',
    pace: 'Unhurried',
    budgetBand: 'luxury',
    multiplier: 1.45,
    titleWords: ['Elevated', 'Private', 'Refined'],
  },
  Budget: {
    label: 'value',
    pace: 'Flexible',
    budgetBand: 'budget',
    multiplier: 0.75,
    titleWords: ['Smart', 'Local-First', 'Big-Value'],
  },
};

const STAY_AREAS = {
  santorini: { area: 'Imerovigli', type: 'Caldera-view boutique hotel', why: 'Quieter than Oia, with the best sunsets and an easy walk into Fira.' },
  bali: { area: 'Ubud & Seminyak', type: 'Garden villa, then beach hotel', why: 'Splits the trip between jungle calm and sunset coast without long day trips.' },
  kyoto: { area: 'Higashiyama', type: 'Machiya townhouse or ryokan', why: 'Temple-lined lanes, excellent cafés and easy access to Gion.' },
  paris: { area: 'Le Marais', type: 'Design-led boutique hotel', why: 'Central, walkable and surrounded by the city’s best independent food.' },
  'machu-picchu': { area: 'Cusco & Aguas Calientes', type: 'Colonial hotel, then eco-lodge', why: 'Allows for acclimatisation before a relaxed train journey to the ruins.' },
  'swiss-alps': { area: 'Interlaken & Lauterbrunnen', type: 'Alpine chalet hotel', why: 'Perfectly placed for trains, lake days and valley hikes.' },
  maldives: { area: 'South Ari Atoll', type: 'Overwater villa', why: 'Manta rays, house reefs and the classic Maldivian overwater experience.' },
  tokyo: { area: 'Shibuya & Yanaka', type: 'Design hotel, then machiya', why: 'Contrasts neon Tokyo with the quieter, older side of the city.' },
  rome: { area: 'Monti', type: 'Restored palazzo hotel', why: 'Atmospheric, central and a short walk from the Colosseum.' },
  iceland: { area: 'Reykjavík & Vík', type: 'City design hotel, then farm stay', why: 'Breaks up the south-coast drive and puts you under dark skies.' },
  dubai: { area: 'Downtown & Al Fahidi', type: 'Skyline hotel, then heritage stay', why: 'Lets you experience both new Dubai and the atmospheric old city.' },
  marrakech: { area: 'Medina', type: 'Restored courtyard riad', why: 'An oasis of calm within walking distance of the souks.' },
  'cape-town': { area: 'Camps Bay & City Bowl', type: 'Sea-view hotel', why: 'Beach sunsets with quick access to the mountain and city restaurants.' },
  barcelona: { area: 'El Born', type: 'Modernista boutique hotel', why: 'Tapas, Gothic lanes and the beach are all within a short stroll.' },
  queenstown: { area: 'Town Centre & Gibbston', type: 'Lake-view lodge', why: 'Walk to town, then base yourself in wine country for a quieter night.' },
  'new-york': { area: 'West Village', type: 'Brownstone townhouse hotel', why: 'Village charm, excellent food and easy subway connections uptown.' },
  hanoi: { area: 'Hoan Kiem', type: 'Boutique hotel near the lake', why: 'Walkable to the Old Quarter, lake and the best street food.' },
  lisbon: { area: 'Príncipe Real & Alfama', type: 'Tiled townhouse, then riverside stay', why: 'Combines the city’s best cafés with atmospheric fado nights.' },
};

const LANGUAGE_PHRASES = {
  Greek: [['Kalimera', 'Good morning'], ['Efharistó', 'Thank you'], ['Parakaló', 'Please']],
  Indonesian: [['Selamat pagi', 'Good morning'], ['Terima kasih', 'Thank you'], ['Permisi', 'Excuse me']],
  Japanese: [['Konnichiwa', 'Hello'], ['Arigatō gozaimasu', 'Thank you'], ['Sumimasen', 'Excuse me']],
  French: [['Bonjour', 'Hello'], ['Merci', 'Thank you'], ["S'il vous plaît", 'Please']],
  'Spanish / Quechua': [['Buenos días', 'Good morning'], ['Gracias', 'Thank you'], ['Por favor', 'Please']],
  'German / French': [['Grüezi', 'Hello'], ['Merci vilmal', 'Thank you'], ['Exgüsi', 'Excuse me']],
  Dhivehi: [['Assalaamu alaikum', 'Hello'], ['Shukuriyaa', 'Thank you'], ['Adhes kohfa', 'Please']],
  Italian: [['Buongiorno', 'Good morning'], ['Grazie', 'Thank you'], ['Per favore', 'Please']],
  Icelandic: [['Halló', 'Hello'], ['Takk', 'Thank you'], ['Vinsamlegast', 'Please']],
  Arabic: [['Marhaba', 'Hello'], ['Shukran', 'Thank you'], ['Min fadlik', 'Please']],
  'Arabic / French': [['Salam', 'Hello'], ['Shukran', 'Thank you'], ['Afak', 'Please']],
  'English / Afrikaans / Xhosa': [['Howzit', 'Hello'], ['Dankie', 'Thank you'], ['Asseblief', 'Please']],
  'Catalan / Spanish': [['Bon dia', 'Good morning'], ['Gràcies', 'Thank you'], ['Si us plau', 'Please']],
  'English / Māori': [['Kia ora', 'Hello'], ['Ngā mihi', 'Thank you'], ['Tēnā koe', 'Greetings']],
  English: [['Hello', 'Hello'], ['Thank you', 'Thank you'], ['Excuse me', 'Excuse me']],
  Vietnamese: [['Xin chào', 'Hello'], ['Cảm ơn', 'Thank you'], ['Làm ơn', 'Please']],
  Portuguese: [['Olá', 'Hello'], ['Obrigado', 'Thank you'], ['Por favor', 'Please']],
};

const IMAGE_FALLBACK = '/images/destinations/travel-generic.jpg';
const VALID_PACE = new Set(['Slow', 'Balanced', 'Active', 'Flexible', 'Unhurried']);

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value, increment = 10) {
  return Math.round(value / increment) * increment;
}

function parseDate(value) {
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function prettyDate(date, options = {}) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    ...options,
    timeZone: 'UTC',
  }).format(date);
}

function shortDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function money(value) {
  return Math.round(Number(value) || 0);
}

function titleCase(value) {
  return String(value || '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function sanitizePreferences(input = {}) {
  const destinationName = String(input.destination || '').trim();
  let start = parseDate(input.startDate);
  let end = parseDate(input.endDate);
  const today = new Date();
  today.setUTCHours(12, 0, 0, 0);

  if (!start || start < today) start = addDays(today, 28);
  if (!end || end < start) end = addDays(start, 4);
  const rawDays = Math.floor((end - start) / 86400000) + 1;
  const days = clamp(rawDays, 1, 14);
  end = addDays(start, days - 1);

  const travelers = clamp(Math.round(Number(input.travelers) || 2), 1, 16);
  const budget = clamp(Math.round(Number(input.budget) || 0), 0, 1_000_000);
  const style = TRAVEL_STYLES.includes(input.style) ? input.style : 'Relaxation';
  const interests = Array.isArray(input.interests)
    ? input.interests.filter((interest) => INTERESTS.includes(interest))
    : [];

  return {
    origin: String(input.origin || '').trim() || 'Your home city',
    destination: destinationName || 'Santorini',
    startDate: isoDate(start),
    endDate: isoDate(end),
    start,
    end,
    days,
    nights: Math.max(1, days - 1),
    travelers,
    budget,
    style,
    interests: interests.length ? [...new Set(interests)] : ['Culture', 'Food'],
    pace: VALID_PACE.has(input.pace) ? input.pace : STYLE_META[style].pace,
  };
}

function getDestinationProfile(destinationName) {
  const curated = findDestination(destinationName);
  if (curated) return { ...curated, curated: true };
  return {
    slug: destinationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'custom',
    name: titleCase(destinationName),
    country: 'Your destination',
    continent: 'World',
    image: IMAGE_FALLBACK,
    tagline: 'A journey waiting to be written',
    description: `${titleCase(destinationName)} is ready to be explored — a blend of local culture, memorable food and unhurried discovery.`,
    longDescription: `Our AI concierge has shaped a thoughtful first itinerary for ${titleCase(destinationName)}. Treat it as a beautiful starting point, then refine it with local recommendations when you arrive.`,
    tags: ['Culture', 'Food', 'Nature'],
    coordinates: null,
    bestTime: 'Year-round, with local seasons in mind',
    idealDays: 4,
    rating: 4.7,
    reviews: 0,
    currency: 'Local currency',
    language: 'Local language',
    airport: 'Nearest international airport',
    dailyBudget: { budget: 55, comfort: 140, luxury: 350 },
    highlights: ['Local neighbourhoods', 'Regional cuisine', 'Hidden viewpoints'],
    attractions: [],
    foods: [
      { name: 'A neighbourhood breakfast', description: 'Start the day where locals do — fresh coffee, warm bread and something seasonal.', price: 8, type: 'Breakfast' },
      { name: 'Chef’s market lunch', description: 'Ask for the daily special built around what’s freshest at the market.', price: 15, type: 'Local' },
      { name: 'Regional dinner', description: 'A slow dinner of local specialities paired with a regional drink.', price: 24, type: 'Dinner' },
    ],
    tips: [
      'Ask your hotel for the neighbourhood they would take a friend to.',
      'Keep one afternoon completely unplanned — the best discoveries often happen there.',
      'Download an offline map and save your key addresses before heading out.',
    ],
    curated: false,
  };
}

function scoreAttraction(attraction, interests, style) {
  let score = attraction.rating || 4;
  if (interests.includes(attraction.category)) score += style === 'Adventure' ? 1.5 : 1;
  if (style === 'Relaxation' && ['Nature', 'Beaches', 'Relaxation'].includes(attraction.category)) score += 0.8;
  if (style === 'Family' && ['Nature', 'Beaches', 'Culture'].includes(attraction.category)) score += 0.4;
  if (style === 'Luxury' && ['Food', 'Culture', 'Shopping'].includes(attraction.category)) score += 0.4;
  return score;
}

function buildNeighbourhoodExtras(destination) {
  const { name, tags, coordinates } = destination;
  const base = coordinates || { lat: 0, lng: 0 };
  const jitter = (index, axis) => Number((base[axis] + (index % 2 === 0 ? 1 : -1) * (0.009 + index * 0.0025)).toFixed(5));
  const waterfront = tags.includes('Beaches');
  const mountains = tags.includes('Mountains') || tags.includes('Nature');
  const extras = [
    {
      name: `${name} slow morning`,
      description: `Linger over coffee and a local breakfast, then follow the side streets without a plan. Ask a barista for their favourite corner of the city.`,
      category: 'Relaxation',
      coordinates: { lat: jitter(1, 'lat'), lng: jitter(1, 'lng') },
      rating: 4.6,
      duration: '3 hours',
      cost: 8,
      isExtra: true,
    },
    {
      name: 'Neighbourhood food walk',
      description: 'Build your own tasting trail through a local market, a family-run bakery and a casual counter loved by residents.',
      category: 'Food',
      coordinates: { lat: jitter(2, 'lat'), lng: jitter(2, 'lng') },
      rating: 4.7,
      duration: '3 hours',
      cost: 28,
      isExtra: true,
    },
    {
      name: 'Golden-hour viewpoint',
      description: 'Head to a high point with something cold in hand. Stay for the light change, then wander home via the backstreets.',
      category: 'Nature',
      coordinates: { lat: jitter(3, 'lat'), lng: jitter(3, 'lng') },
      rating: 4.8,
      duration: '2 hours',
      cost: 0,
      isExtra: true,
    },
    {
      name: 'Local craft & design trail',
      description: 'Seek out independent makers, design shops and artisan studios. A relaxed way to take home something with a story.',
      category: 'Shopping',
      coordinates: { lat: jitter(4, 'lat'), lng: jitter(4, 'lng') },
      rating: 4.5,
      duration: '2 hours',
      cost: 20,
      isExtra: true,
    },
    {
      name: 'Hands-on local cooking class',
      description: 'Shop the market with a local host, learn a regional recipe and sit down to eat it with new friends.',
      category: 'Food',
      coordinates: { lat: jitter(5, 'lat'), lng: jitter(5, 'lng') },
      rating: 4.8,
      duration: '4 hours',
      cost: 55,
      isExtra: true,
    },
    {
      name: waterfront ? 'Waterline walk & swim' : 'Green escape',
      description: waterfront
        ? 'Follow the coast away from the busiest beaches, find a quiet swimming spot and let the afternoon drift.'
        : 'Find the nearest park, garden or trail for a quiet reset between bigger sightseeing days.',
      category: 'Nature',
      coordinates: { lat: jitter(6, 'lat'), lng: jitter(6, 'lng') },
      rating: 4.6,
      duration: '3 hours',
      cost: 0,
      isExtra: true,
    },
    {
      name: 'Museum or gallery afternoon',
      description: 'Choose the small museum locals are proud of rather than the biggest queue. Pair it with a café stop afterwards.',
      category: 'Culture',
      coordinates: { lat: jitter(7, 'lat'), lng: jitter(7, 'lng') },
      rating: 4.5,
      duration: '2 hours',
      cost: 15,
      isExtra: true,
    },
    {
      name: mountains ? 'Scenic half-day excursion' : 'Day trip beyond the city',
      description: mountains
        ? 'Take a short transfer into the hills for a marked walk, a village lunch and wide-open views.'
        : 'Take a train or bus to a smaller nearby town for a change of pace, local lunch and an easy wander.',
      category: mountains ? 'Mountains' : 'Culture',
      coordinates: { lat: jitter(8, 'lat'), lng: jitter(8, 'lng') },
      rating: 4.7,
      duration: 'Half day',
      cost: 35,
      isExtra: true,
    },
  ];

  return extras;
}

function buildEveningPool(destination, stay) {
  return [
    {
      name: `Sunset drinks in ${stay.area}`,
      description: 'Claim a good seat early, order something local and watch the sky change. Keep dinner relaxed and nearby.',
      type: 'Evening',
      duration: '2 hours',
      cost: 18,
    },
    {
      name: 'Dinner at a neighbourhood favourite',
      description: `Ask your hotel to book a small, family-run table in ${stay.area} — the kind of place with a short menu and no website.`,
      type: 'Food',
      duration: '2 hours',
      cost: 28,
    },
    {
      name: 'Night market graze',
      description: 'Eat your way through the stalls, trying one thing at a time. Go early for the freshest food and best atmosphere.',
      type: 'Food',
      duration: '2 hours',
      cost: 16,
    },
    {
      name: 'Live music & a nightcap',
      description: `Find a low-key bar with a local musician or DJ, then take the scenic route home through ${destination.name}.`,
      type: 'Culture',
      duration: '2 hours',
      cost: 22,
    },
    {
      name: 'Stargazing & slow night',
      description: destination.tags.includes('Nature')
        ? 'Escape the brightest streets for a clear view of the sky. Bring a layer, something warm to drink and no agenda.'
        : 'Trade the crowds for a quiet terrace, a good book and an early night.',
      type: 'Relaxation',
      duration: '2 hours',
      cost: 5,
    },
  ];
}

function computeFlightEstimate(origin, destination, style, travelers) {
  const originProfile = findDestination(origin);
  let base = 520;
  if (originProfile) {
    if (originProfile.country === destination.country) base = 130;
    else if (originProfile.continent === destination.continent) base = 340;
    else if (originProfile.continent === 'North America' && destination.continent === 'Europe') base = 780;
    else base = 760;
  } else {
    const regionBase = {
      Europe: 480,
      Asia: 620,
      Africa: 680,
      'South America': 740,
      'North America': 620,
      Oceania: 850,
      'Middle East': 600,
    };
    base = regionBase[destination.continent] || 560;
  }
  const styleFactor = style === 'Luxury' ? 1.65 : style === 'Budget' ? 0.78 : 1;
  return roundTo(base * styleFactor * travelers);
}

function buildBudget({ prefs, destination, days, activityTotal, stay }) {
  const meta = STYLE_META[prefs.style];
  const daily = destination.dailyBudget[meta.budgetBand];
  const rooms = Math.max(1, Math.ceil(prefs.travelers / 2));
  const nightlyRate = roundTo(daily * 0.52 * (meta.budgetBand === 'luxury' ? 1.15 : 1));
  const accommodation = roundTo(nightlyRate * rooms * prefs.nights);
  const food = roundTo(daily * 0.3 * prefs.days * prefs.travelers);
  const activities = roundTo(activityTotal + daily * 0.06 * prefs.days * prefs.travelers);
  const transportation = roundTo(daily * 0.14 * prefs.days * prefs.travelers + 35 * prefs.travelers);
  const flights = computeFlightEstimate(prefs.origin, destination, prefs.style, prefs.travelers);
  const subtotal = accommodation + food + activities + transportation + flights;
  const shopping = roundTo(subtotal * (prefs.interests.includes('Shopping') ? 0.075 : 0.035));
  const misc = roundTo(subtotal * 0.04);
  const total = accommodation + food + activities + transportation + flights + shopping + misc;

  return {
    flights,
    accommodation,
    food,
    activities,
    transportation,
    shopping,
    misc,
    total,
    perPerson: roundTo(total / prefs.travelers),
    perDay: roundTo((total - flights) / prefs.days),
    currency: 'USD',
    nightlyRate,
    rooms,
    note:
      total <= prefs.budget
        ? `This plan lands about $${roundTo(prefs.budget - total)} under your budget, leaving room for spontaneity.`
        : prefs.budget > 0
          ? `The current plan is about $${roundTo(total - prefs.budget)} above your budget. Switch to a leaner stay or trim one paid activity per day.`
          : 'Add a budget to compare this estimate against your comfort level.',
  };
}

function buildTransportation(destination, prefs) {
  const options = [];
  const region = destination.continent;
  if (region === 'Asia') {
    options.push({
      mode: 'Airport rail or official taxi',
      description: 'Use the airport rail link where available, or the official taxi queue. Avoid unmarked drivers.',
      estimatedCost: 12,
      icon: 'plane',
    });
  } else {
    options.push({
      mode: 'Airport transfer',
      description: 'Pre-book a private transfer for arrival day, or use the official airport bus or metro.',
      estimatedCost: 35,
      icon: 'plane',
    });
  }

  options.push({
    mode: 'Public transport pass',
    description:
      prefs.style === 'Luxury'
        ? 'Use a preloaded transit card for short hops and book private cars for evenings.'
        : 'A multi-day transit pass is usually the best value for getting around confidently.',
    estimatedCost: roundTo(destination.dailyBudget[STYLE_META[prefs.style].budgetBand] * 0.08 * prefs.days),
    icon: 'train',
  });

  if (destination.tags.includes('Nature') || destination.tags.includes('Mountains')) {
    options.push({
      mode: 'Small-group day tour',
      description: 'For out-of-town landscapes, a small-group tour or licensed driver removes the stress of unfamiliar roads.',
      estimatedCost: prefs.style === 'Luxury' ? 180 : 65,
      icon: 'car',
    });
  } else {
    options.push({
      mode: 'Ride-hailing for evenings',
      description: 'Use a trusted ride-hailing app after dark and for restaurant reservations across town.',
      estimatedCost: 22,
      icon: 'car',
    });
  }

  if (region === 'Europe' && prefs.style !== 'Adventure') {
    options.push({
      mode: 'Walk the centre',
      description: 'Most central neighbourhoods are best on foot. Comfortable shoes will do more for your trip than any pass.',
      estimatedCost: 0,
      icon: 'walk',
    });
  }

  return options;
}

function buildPackingList(prefs, destination) {
  const list = [
    'Passport and digital copies of important documents',
    'Universal adapter and power bank',
    'Refillable water bottle',
    'Comfortable walking shoes',
    'Light rain layer',
    'Basic first-aid kit and personal medication',
  ];
  if (prefs.interests.includes('Beaches') || destination.tags.includes('Beaches')) {
    list.push('Reef-safe sunscreen', 'Swimwear and a quick-dry towel', 'Sun hat and polarised sunglasses');
  }
  if (prefs.interests.includes('Mountains') || destination.tags.includes('Mountains')) {
    list.push('Warm thermal layer', 'Broken-in hiking shoes', 'Reusable hand warmers');
  }
  if (prefs.interests.includes('Food')) list.push('An appetite and a list of local dishes to try');
  if (prefs.interests.includes('Culture')) list.push('A scarf or cover-up for places of worship');
  if (prefs.style === 'Luxury') list.push('One polished dinner outfit', 'Travel steamer for evening wear');
  if (prefs.style === 'Budget') list.push('Packing cubes and a compact day bag');
  if (prefs.style === 'Family') list.push('Snacks, wipes and a familiar comfort item for younger travellers');
  if (prefs.style === 'Solo') list.push('A doorstop and a digital copy of your itinerary');
  return [...new Set(list)].slice(0, 12);
}

function buildTips(prefs, destination) {
  const styleTips = {
    Adventure: 'Keep one buffer day free for weather or a spontaneous trail — the best adventures rarely run to schedule.',
    Relaxation: 'Protect at least one empty afternoon. A truly restful trip needs room to do absolutely nothing.',
    Family: 'Anchor each day around one big thing, then leave the rest flexible. A pool break can save the whole afternoon.',
    Solo: 'Join a small walking or food tour on day one. It is the quickest way to get your bearings and meet people.',
    Luxury: 'Ask your hotel concierge for private-access recommendations; the best tables often never appear online.',
    Budget: 'Book headline attractions directly, eat where locals queue and use transit passes instead of taxis.',
  };

  return [
    ...destination.tips,
    styleTips[prefs.style],
    `The best light for photos is usually early morning and the hour before sunset — build your day around it.`,
    prefs.travelers > 2
      ? 'For group dinners, reserve ahead and confirm the table size by message the morning of.'
      : 'Keep a screenshot of your hotel address in the local language for taxi drivers.',
  ].slice(0, 6);
}

function buildAttractions(destination, prefs) {
  const base = destination.attractions.length ? destination.attractions : [];
  const sorted = [...base].sort(
    (a, b) => scoreAttraction(b, prefs.interests, prefs.style) - scoreAttraction(a, prefs.interests, prefs.style),
  );
  return sorted.map((attraction, index) => ({
    ...attraction,
    order: index + 1,
  }));
}

function formatActivityTime(slot, prefs, dayIndex) {
  const active = prefs.style === 'Adventure';
  if (slot === 'morning') return dayIndex === 0 ? '10:30 AM' : active ? '7:30 AM' : '9:00 AM';
  if (slot === 'afternoon') return active ? '1:30 PM' : '2:00 PM';
  return prefs.style === 'Family' ? '6:30 PM' : '7:00 PM';
}

function buildDays({ prefs, destination, stay, attractions }) {
  const extras = buildNeighbourhoodExtras(destination);
  const eveningPool = buildEveningPool(destination, stay);
  const pool = [...attractions, ...extras];
  const days = [];
  const start = prefs.start;
  const foods = destination.foods;

  for (let i = 0; i < prefs.days; i += 1) {
    const currentDate = addDays(start, i);
    const first = i === 0;
    const last = i === prefs.days - 1 && prefs.days > 1;
    const isSlow = prefs.style === 'Relaxation' || prefs.style === 'Luxury';

    const morningItem = pool[(i * 2) % pool.length];
    const afternoonItem = pool[(i * 2 + 1) % pool.length];
    const evening = eveningPool[i % eveningPool.length];

    const activities = [];

    if (first) {
      activities.push({
        time: '1:30 PM',
        title: `Arrive & settle into ${stay.area}`,
        description: `Check in, unpack slowly and take a short orientation walk around ${stay.area}. Your host can help with any reservations you still need.`,
        location: stay.area,
        type: 'Travel',
        cost: 0,
        duration: '2 hours',
      });
    } else {
      activities.push({
        time: formatActivityTime('morning', prefs, i),
        title: morningItem.name,
        description: morningItem.description,
        location: destination.name,
        type: morningItem.category || 'Explore',
        cost: money(morningItem.cost),
        duration: morningItem.duration || '2 hours',
        coordinates: morningItem.coordinates,
      });
    }

    if (!last) {
      activities.push({
        time: formatActivityTime('afternoon', prefs, i),
        title: afternoonItem.name,
        description: afternoonItem.description,
        location: destination.name,
        type: afternoonItem.category || 'Explore',
        cost: money(afternoonItem.cost),
        duration: afternoonItem.duration || '2 hours',
        coordinates: afternoonItem.coordinates,
      });
      activities.push({
        time: formatActivityTime('evening', prefs, i),
        title: evening.name,
        description: evening.description,
        location: stay.area,
        type: evening.type,
        cost: money(evening.cost),
        duration: evening.duration,
        coordinates: destination.coordinates || undefined,
      });
    } else {
      activities.push({
        time: '9:00 AM',
        title: isSlow ? 'A last slow breakfast' : 'Final morning wander',
        description: `Return to a favourite café, pick up one last local gift and leave a little margin for the journey to the airport.`,
        location: stay.area,
        type: 'Departure',
        cost: 12,
        duration: '2 hours',
      });
      activities.push({
        time: '12:00 PM',
        title: 'Departure transfer',
        description: `Allow more time than you think for check-out and the transfer to ${destination.airport}. Keep snacks and a charger in your day bag.`,
        location: destination.airport,
        type: 'Travel',
        cost: 30,
        duration: '2 hours',
      });
    }

    const dailyFood = destination.dailyBudget[STYLE_META[prefs.style].budgetBand] * 0.3;
    const meals = [
      {
        type: 'Breakfast',
        name: first ? `Welcome breakfast in ${stay.area}` : `${foods[0]?.name || 'Local breakfast'} & coffee`,
        description:
          foods[0]?.description || 'A relaxed local breakfast to start the day without rushing.',
        cost: Math.round(dailyFood * 0.18 * 10) / 10,
        time: '8:00 AM',
      },
      {
        type: 'Lunch',
        name: foods[1]?.name || 'Market lunch',
        description: foods[1]?.description || 'Ask for the daily special at a busy local counter.',
        cost: Math.round(dailyFood * 0.35 * 10) / 10,
        time: '1:00 PM',
      },
      {
        type: 'Dinner',
        name: foods[2]?.name || 'Regional dinner',
        description: foods[2]?.description || 'A slow dinner featuring the region’s best-loved flavours.',
        cost: Math.round(dailyFood * 0.47 * 10) / 10,
        time: '7:30 PM',
      },
    ];

    const dayThemes = isSlow
      ? ['Soft arrival', 'A day with no rush', 'Local textures', 'Salt air & golden light', 'Small pleasures', 'A slower rhythm', 'The art of lingering', 'Sunday, whenever', 'Wander & return', 'Unhurried discoveries', 'A beautiful nothing', 'Last light', 'One more coffee', 'Until next time']
      : ['First impressions', 'Icons & hidden corners', 'Into the landscape', 'Taste of the place', 'Beyond the centre', 'A day for discovery', 'Local life', 'Into the wild', 'Golden hour', 'The final chapter', 'One last look', 'Slow morning, big day', 'Off the map', 'Until next time'];

    const summary = first
      ? `Ease into ${destination.name}: check in, get your bearings and let the first sunset set the tone for the trip.`
      : last
        ? `A gentle final morning, one last local meal and a comfortable transfer — no last-minute rushing.`
        : `${morningItem.name} in the morning, ${afternoonItem.name.toLowerCase()} in the afternoon and ${evening.name.toLowerCase()} after dark.`;

    days.push({
      day: i + 1,
      date: isoDate(currentDate),
      dateLabel: prettyDate(currentDate, { weekday: 'short' }),
      title: dayThemes[i % dayThemes.length],
      summary,
      activities,
      meals,
      tip:
        i === 0
          ? 'Save your hotel address offline before leaving the airport.'
          : i === prefs.days - 1
            ? 'Check your flight time and leave a 30-minute buffer for traffic.'
            : 'Carry a little cash for small vendors, tips and the places that do not take cards.',
      estimatedCost: 0,
    });
  }

  return days;
}

function buildItineraryTitle(prefs, destination) {
  const meta = STYLE_META[prefs.style];
  const adjective = meta.titleWords[destination.slug.length % meta.titleWords.length];
  if (prefs.days <= 2) return `${adjective} ${destination.name}`;
  return `${adjective} ${destination.name}: A ${prefs.days}-Day Escape`;
}

function buildSummary(prefs, destination) {
  const interestSentence = prefs.interests.slice(0, 3).join(', ').toLowerCase();
  return `${prefs.days} ${prefs.days === 1 ? 'day' : 'days'} in ${destination.name}, designed for a ${prefs.style.toLowerCase()} pace and built around ${interestSentence}. We’ve balanced the marquee moments with space to eat well, wander and let ${destination.name} surprise you.`;
}

export function buildFallbackPlan(rawPrefs = {}) {
  const prefs = sanitizePreferences(rawPrefs);
  const destination = getDestinationProfile(prefs.destination);
  const meta = STYLE_META[prefs.style];
  const stay = STAY_AREAS[destination.slug] || {
    area: destination.curated ? 'Central historic district' : 'A well-connected neighbourhood',
    type: prefs.style === 'Luxury' ? 'Design hotel or private villa' : 'Boutique guesthouse',
    why: 'Central enough to walk to the main sights, quiet enough to sleep well.',
  };
  const attractions = buildAttractions(destination, prefs);
  const days = buildDays({ prefs, destination, stay, attractions });
  const activityTotal = days.reduce(
    (sum, day) => sum + day.activities.reduce((daySum, activity) => daySum + activity.cost, 0),
    0,
  ) * prefs.travelers;
  const budget = buildBudget({ prefs, destination, days: prefs.days, activityTotal, stay });
  const dailyVariable = Math.round((budget.total - budget.flights) / prefs.days);
  const daysWithCosts = days.map((day, index) => ({
    ...day,
    estimatedCost:
      index === prefs.days - 1
        ? Math.max(0, dailyVariable - Math.round(budget.flights / prefs.days / 2))
        : dailyVariable,
  }));

  const phrases = LANGUAGE_PHRASES[destination.language] || [
    ['Hello', 'Hello'],
    ['Thank you', 'Thank you'],
    ['Please', 'Please'],
  ];

  const originLine = prefs.origin && prefs.origin !== 'Your home city' ? `From ${prefs.origin}, ` : '';

  return {
    id: crypto.randomUUID(),
    source: 'wanderly',
    engine: 'Wanderly Intelligence',
    createdAt: new Date().toISOString(),
    destination: destination.name,
    destinationSlug: destination.slug,
    country: destination.country,
    continent: destination.continent,
    origin: prefs.origin,
    image: destination.image,
    gallery: [destination.image],
    tagline: destination.tagline,
    title: buildItineraryTitle(prefs, destination),
    summary: buildSummary(prefs, destination),
    longDescription: destination.longDescription,
    startDate: prefs.startDate,
    endDate: prefs.endDate,
    dateRange: `${shortDate(prefs.start)} – ${shortDate(prefs.end)}`,
    daysCount: prefs.days,
    nights: prefs.nights,
    travelers: prefs.travelers,
    style: prefs.style,
    pace: prefs.pace,
    interests: prefs.interests,
    budgetTarget: prefs.budget,
    coordinates: destination.coordinates,
    bestTime: destination.bestTime,
    rating: destination.rating,
    reviews: destination.reviews,
    highlights: destination.highlights,
    stay: {
      ...stay,
      nightlyEstimate: budget.nightlyRate,
      rooms: budget.rooms,
    },
    days: daysWithCosts,
    attractions,
    foods: destination.foods,
    transportation: buildTransportation(destination, prefs),
    estimatedBudget: budget,
    tips: buildTips(prefs, destination),
    packingList: buildPackingList(prefs, destination),
    phrases: phrases.map(([phrase, meaning]) => ({ phrase, meaning })),
    localNote: `${originLine}a ${prefs.style.toLowerCase()} trip for ${prefs.travelers} ${prefs.travelers === 1 ? 'traveller' : 'travellers'}, with ${prefs.pace.toLowerCase()} days and a comfortable base in ${stay.area}.`,
    weather: {
      note:
        prefs.style === 'Relaxation'
          ? 'Expect warm days and cool evenings in many destinations. Your live forecast will appear here as the trip approaches.'
          : 'Pack for changing conditions and check the live forecast before you fly — local weather can shift quickly.',
      bestTime: destination.bestTime,
    },
    visaNote: 'Check entry requirements and passport validity at least six weeks before departure. Rules vary by nationality.',
    aiInsight:
      prefs.style === 'Luxury'
        ? 'Your plan prioritises private transfers, exceptional tables and unhurried mornings. The best luxury here is not more activities — it is more space between them.'
        : prefs.style === 'Family'
          ? 'Each day has one anchor experience and plenty of flexibility around meals and downtime. Book family-friendly tickets in advance where possible.'
          : prefs.style === 'Adventure'
            ? 'We front-loaded the active experiences and kept a flexible final day. Check weather the night before any hike or outdoor booking.'
            : prefs.style === 'Budget'
              ? 'Your plan leans on markets, public transport, free viewpoints and one paid highlight per day. The biggest savings come from eating where locals eat.'
              : prefs.style === 'Solo'
                ? 'The mix of group-friendly activities and independent wandering makes it easy to meet people without losing your own rhythm.'
                : 'We deliberately left breathing room between highlights. The best moments on a trip like this rarely happen on a schedule.',
  };
}

/**
 * Normalise a provider-generated plan over the deterministic fallback so the
 * client always receives the exact same shape, even if the model is creative.
 */
export function normalizeProviderPlan(raw, fallback) {
  if (!raw || typeof raw !== 'object') return fallback;

  const safeDays = Array.isArray(raw.days)
    ? raw.days
        .map((day, index) => {
          const base = fallback.days[index] || fallback.days[fallback.days.length - 1];
          if (!day || typeof day !== 'object') return null;
          const activities = Array.isArray(day.activities) && day.activities.length
            ? day.activities.slice(0, 4).map((activity, activityIndex) => ({
                time: String(activity.time || base.activities[activityIndex]?.time || '9:00 AM'),
                title: String(activity.title || base.activities[activityIndex]?.title || 'A moment to explore'),
                description: String(activity.description || base.activities[activityIndex]?.description || ''),
                location: String(activity.location || fallback.destination),
                type: String(activity.type || base.activities[activityIndex]?.type || 'Explore'),
                cost: money(activity.cost ?? base.activities[activityIndex]?.cost ?? 0),
                duration: String(activity.duration || base.activities[activityIndex]?.duration || '2 hours'),
              }))
            : base.activities;
          const meals = Array.isArray(day.meals) && day.meals.length
            ? day.meals.slice(0, 3).map((meal, mealIndex) => ({
                type: String(meal.type || base.meals[mealIndex]?.type || 'Meal'),
                name: String(meal.name || base.meals[mealIndex]?.name || 'Local meal'),
                description: String(meal.description || base.meals[mealIndex]?.description || ''),
                cost: money(meal.cost ?? base.meals[mealIndex]?.cost ?? 0),
                time: String(meal.time || base.meals[mealIndex]?.time || ''),
              }))
            : base.meals;
          return {
            ...base,
            title: String(day.title || base.title),
            summary: String(day.summary || base.summary),
            activities,
            meals,
            tip: String(day.tip || base.tip),
          };
        })
        .filter(Boolean)
    : fallback.days;

  return {
    ...fallback,
    source: 'ai',
    engine: raw.engine || 'AI concierge',
    title: String(raw.title || fallback.title),
    summary: String(raw.summary || fallback.summary),
    aiInsight: String(raw.aiInsight || raw.insight || fallback.aiInsight),
    days: safeDays.length ? safeDays : fallback.days,
    tips: Array.isArray(raw.tips) && raw.tips.length ? raw.tips.slice(0, 7).map(String) : fallback.tips,
    estimatedBudget: {
      ...fallback.estimatedBudget,
      ...(raw.estimatedBudget && typeof raw.estimatedBudget === 'object' ? raw.estimatedBudget : {}),
    },
  };
}
