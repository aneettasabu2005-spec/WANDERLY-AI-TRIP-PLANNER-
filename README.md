Wanderly – AI Trip Planner 

Wanderly is an AI-powered travel planning web application that helps users explore destinations, generate personalized travel itineraries, manage trips, and estimate travel expenses in one place.

Features

- Personalized Trip Planning: Create itineraries based on destination, travel dates, budget, and interests.
- Daily Itinerary: View suggested activities and attractions for each day.
- Destination Explorer: Discover curated travel destinations.
- Weather Information: View current weather information for destinations.
- Interactive Maps: Explore destinations and attractions using maps.
- Budget Management: View estimated travel expenses.
- Trip Management: Save, view, and manage planned trips.
- User Authentication: Register, sign in, and manage user sessions.

Technologies Used

Frontend

- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Recharts
- Leaflet
- Lucide React

Backend

- Node.js
- Express.js
- JSON-based data storage
- bcryptjs
- JSON Web Tokens (JWT)

APIs and Services

- Open-Meteo API
- Optional OpenAI-compatible API

Project Structure

WANDERLY-AI-TRIP-PLANNER/
│
├── client/
│   └── Frontend application
│
├── server/
│   └── Backend application
│
├── .env.example
├── .gitignore
├── package.json
└── README.md

Getting Started

Prerequisites

- Node.js
- npm

Installation

1. Clone or download the project.
2. Open the project folder in your code editor.
3. Install the required dependencies.
4. Configure the environment variables using ".env.example".
5. Start the frontend and backend applications using the available development scripts.

Environment Variables

The application supports the following environment variables:

Variable| Description
"PORT"| Backend server port
"JWT_SECRET"| Secret used for authentication tokens
"CLIENT_URL"| Frontend application URL
"OPENAI_API_KEY"| Optional AI provider API key
"AI_BASE_URL"| AI provider API endpoint
"AI_MODEL"| AI model name

The built-in itinerary planner works without an external AI API key.

Important: Never upload your actual ".env" file or secret API keys to GitHub.

AI Trip Planning

Wanderly includes a built-in itinerary generation system. It can also support an optional OpenAI-compatible AI provider when configured.

The planner generates travel suggestions based on the information provided by the user.

Backend API

The backend provides API endpoints for:

- User authentication
- Trip creation and management
- AI itinerary generation

Main itinerary generation endpoint:

POST /api/ai/generate

Demo Account

A demo account is available for exploring the application locally.

The sign-in page includes a Use the demo account option.

Demo account data is intended for local testing only.

Security and Data Storage

- Passwords are hashed using bcrypt.
- Authentication uses JWT sessions.
- User and trip data are stored in a JSON file.
- Configure a strong "JWT_SECRET" before deployment.

This project is intended as a learning and demonstration application. Additional security measures and a production-ready database are recommended before public deployment.

Project Purpose

Wanderly was developed to explore modern web development, AI-assisted application development, travel planning, and full-stack technologies.

Wanderly – Plan less. Travel more! 
