import { buildFallbackPlan, normalizeProviderPlan, TRAVEL_STYLES, INTERESTS } from './planner.js';
import { geocodePlace } from './external.js';

const AI_BASE_URL = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const AI_MODEL = process.env.AI_MODEL || 'gpt-4o-mini';

export function aiEnabled() {
  return Boolean(process.env.OPENAI_API_KEY);
}

function buildPrompt(preferences, fallback) {
  const compactDestination = {
    name: fallback.destination,
    country: fallback.country,
    tagline: fallback.tagline,
    description: fallback.longDescription,
    attractions: fallback.attractions.slice(0, 6).map((attraction) => ({
      name: attraction.name,
      category: attraction.category,
      description: attraction.description,
      cost: attraction.cost,
      rating: attraction.rating,
    })),
    foods: fallback.foods,
    tips: fallback.tips.slice(0, 4),
    stay: fallback.stay,
  };

  return `Design a polished, realistic travel itinerary for this traveller.

TRIP
${JSON.stringify(
    {
      origin: preferences.origin,
      destination: preferences.destination,
      startDate: preferences.startDate,
      endDate: preferences.endDate,
      days: fallback.daysCount,
      travelers: preferences.travelers,
      style: preferences.style,
      interests: preferences.interests,
      budget: preferences.budget,
    },
    null,
    2,
  )}

DESTINATION INTELLIGENCE
${JSON.stringify(compactDestination, null, 2)}

RULES
- Write like a thoughtful human travel designer, not a generic listicle.
- Use real, specific places from the destination intelligence when possible. Do not invent precise prices or opening hours.
- Each day must have exactly 3 activities and 3 meals. Keep costs in USD per person.
- Vary the rhythm. Do not send the traveller to the same area three times in one day.
- Respect the travel style: ${preferences.style}. Interests: ${preferences.interests.join(', ')}.
- The first day includes arrival/settling in. The last day includes a relaxed departure.
- Keep descriptions vivid but concise (max 2 sentences).
- Tips should be genuinely useful and destination-specific.

Return ONLY a JSON object in exactly this shape:
{
  "title": "A distinctive itinerary title, max 62 chars",
  "summary": "2-sentence overview",
  "aiInsight": "One personal, intelligent paragraph of advice (2-3 sentences)",
  "days": [
    {
      "day": 1,
      "title": "Short theme title",
      "summary": "One sentence describing the day",
      "activities": [
        { "time": "9:00 AM", "title": "...", "description": "...", "location": "...", "type": "Explore", "cost": 0, "duration": "2 hours" }
      ],
      "meals": [
        { "type": "Breakfast", "name": "...", "description": "...", "cost": 12, "time": "8:00 AM" }
      ],
      "tip": "One useful tip for this day"
    }
  ],
  "tips": ["...", "...", "...", "...", "..."]
}`;
}

async function callProvider(preferences, fallback) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 55000);
  try {
    const response = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        temperature: 0.72,
        max_tokens: 4200,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are Wanderly, a world-class travel designer. You create elegant, practical, highly personalised itineraries. You return only valid JSON with no markdown or commentary.',
          },
          { role: 'user', content: buildPrompt(preferences, fallback) },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`AI provider returned ${response.status}: ${text.slice(0, 240)}`);
    }
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI provider returned an empty response.');
    const cleaned = String(content).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    return JSON.parse(cleaned);
  } finally {
    clearTimeout(timeout);
  }
}

async function attachCoordinates(plan, requestedDestination) {
  if (plan.coordinates?.lat && plan.coordinates?.lng) return plan;
  const geo = await geocodePlace(requestedDestination);
  if (!geo) return plan;
  plan.coordinates = { lat: geo.latitude, lng: geo.longitude };
  if (plan.country === 'Your destination' && geo.country) plan.country = geo.country;
  return plan;
}

export async function generateTravelPlan(preferences) {
  const fallback = buildFallbackPlan(preferences);
  let plan = fallback;

  if (aiEnabled()) {
    try {
      const raw = await callProvider(preferences, fallback);
      plan = normalizeProviderPlan(raw, fallback);
      plan.engine = `AI · ${AI_MODEL}`;
      plan.source = 'ai';
    } catch (error) {
      console.warn('[ai] Falling back to Wanderly planner:', error.message);
      plan = {
        ...fallback,
        engine: 'Wanderly Intelligence',
        aiNotice: 'Live AI generation was unavailable, so Wanderly built this plan with its travel intelligence engine.',
      };
    }
  }

  plan = await attachCoordinates(plan, preferences.destination);
  return plan;
}

export const aiMeta = {
  enabled: aiEnabled(),
  model: aiEnabled() ? AI_MODEL : 'Wanderly Intelligence',
  styles: TRAVEL_STYLES,
  interests: INTERESTS,
};
