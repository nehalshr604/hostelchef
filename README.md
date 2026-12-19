# HostelChef

**An AI recipe assistant for hostel students. Cook something good with what you already have.**

Most recipes online assume a full kitchen. A hostel room usually has a kettle, maybe an induction cooktop, and a shelf with Maggi, bread and a few eggs. HostelChef suggests simple recipes that use **only the ingredients and cooking tools a student actually has**, within their time and budget.

---

## Features

### Core
- **My Kitchen:** save your pantry items, your cooking tools (kettle, induction, microwave, sandwich maker, toaster) and your food preference (veg or non-veg)
- **AI recipe suggestions:** pick your time and budget, and get 3 recipes made only from your pantry and tools
- **Recipe details:** ingredients checklist, step-by-step method, approximate cost in rupees and a chef's tip
- **Saved recipes:** a personal notebook with search and filters (veg, under 15 minutes, under ₹50)
- **Ratings and cooking history:** mark recipes as made and rate them
- **Dashboard:** saved recipes, times cooked, pantry size and most used ingredients
- **Settings:** change name and password, light and dark mode

### What makes it different
- **One quick shop away:** suggests a single cheap item from a nearby shop (for example onion, about ₹10) and shows which new dishes it would unlock
- **Cooking mode:** a full-screen, one-step-at-a-time view with automatic timers, a sound alert, keyboard navigation and a screen that stays awake while cooking
- **Money saved tracker:** estimates how much you saved this month by cooking instead of ordering, based on your own average delivery order cost
- **Recipes in Hindi:** recipes can be written in simple Hindi (Devanagari). English is the default
- **Use these soon:** add use-by dates to items like milk or bread. The dashboard reminds you, and the AI tries to use those items first
- **Room pantry:** create or join a room with a 6-character invite code and cook with your roommates' combined pantry and tools (up to 4 people)
- **A friendly chef mascot:** custom SVG illustrations with simple animations for loading, empty and success states

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React (Vite), React Router, Tailwind CSS, Lucide icons |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Authentication | JWT and bcrypt |
| AI | Google Gemini API (structured JSON output) |
| Photos | Unsplash API |

---

## How the AI output is kept reliable

AI models can make mistakes, so HostelChef does not use their answers blindly.

- **Structured output:** Gemini is asked to reply in a fixed JSON schema, so the response can always be parsed. Cooking tools are limited to a fixed list.
- **Server-side checks:** every suggested recipe is checked again on the server. Recipes that need a tool the user does not own, break the veg preference, or go over the time or budget limit are removed before they reach the user.
- **Prompt injection guard:** pantry items are treated only as ingredient names, and the model is told to ignore any instructions written inside them.
- **Retries and fallback:** if the model is busy, the request is retried with exponential backoff and then sent to a fallback model.

---

## Security

- Passwords are hashed with bcrypt and never returned by the API
- Protected routes require a valid JWT
- Every recipe lookup checks both the recipe ID and the owner, so users cannot read or change each other's data
- All inputs are validated on the server (types, lengths, allowed values)
- CORS only allows the configured frontend origin
- Room members can see each other's names and pantry items only, never emails or saved recipes
- Joining a room is a single atomic database operation, so a room can never go over its member limit

---

## Project structure

```
hostelchef/
├── backend/
│   ├── config/         # Database connection, allowed tools
│   ├── controllers/    # Request handlers (auth, kitchen, recipes, users, rooms)
│   ├── middleware/     # JWT protection
│   ├── models/         # Mongoose models (User, Recipe, CookLog, Room)
│   ├── routes/         # API routes
│   ├── services/       # Gemini, Unsplash and room helpers
│   ├── utils/          # Date helpers
│   └── server.js
└── frontend/
    └── src/
        ├── api/        # API calls
        ├── components/ # Reusable UI (Chef mascot, RecipeCard, CookingMode...)
        ├── context/    # Auth context
        ├── data/       # Constants
        ├── layouts/    # Sidebar layout
        ├── pages/      # App screens
        └── utils/      # Date helpers
```

---

## Getting started

### Prerequisites
- Node.js 20 or later
- A MongoDB Atlas cluster (the free tier works)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com)
- An Unsplash access key from [Unsplash Developers](https://unsplash.com/developers)

### 1. Clone the repository

```bash
git clone https://github.com/nehalshr604/hostelchef.git
cd hostelchef
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in your values:

| Variable | Description |
| --- | --- |
| `PORT` | Port for the API server (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `CLIENT_URL` | Frontend URL(s), comma separated |
| `JWT_SECRET` | A long random secret for signing tokens |
| `JWT_EXPIRES_IN` | Token lifetime, for example `7d` |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Main Gemini model |
| `GEMINI_FALLBACK_MODEL` | Model used when the main one is busy |
| `UNSPLASH_ACCESS_KEY` | Unsplash access key |

Start the server:

```bash
npm run dev
```

### 3. Set up the frontend

In a new terminal:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the app:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## API overview

All routes except signup, login and health require a `Bearer` token.

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in and receive a token |
| GET | `/api/auth/me` | Current user |
| GET / PUT | `/api/kitchen` | Read or update pantry, tools, preference and use-by dates |
| POST | `/api/recipes/generate` | Generate recipes with AI |
| POST | `/api/recipes/unlock` | Suggest one item to buy |
| GET / POST | `/api/recipes` | List or save recipes |
| GET / DELETE | `/api/recipes/:id` | Get or delete a saved recipe |
| PATCH | `/api/recipes/:id/cooked` | Mark a recipe as made |
| PATCH | `/api/recipes/:id/rating` | Rate a recipe |
| GET | `/api/recipes/stats` | Dashboard stats and savings |
| PATCH | `/api/users/me` | Update name |
| PATCH | `/api/users/me/password` | Change password |
| PATCH | `/api/users/me/order-cost` | Update average order cost |
| PATCH | `/api/users/me/language` | Set recipe language |
| GET | `/api/rooms/me` | Current room |
| POST | `/api/rooms` | Create a room |
| POST | `/api/rooms/join` | Join a room with a code |
| POST | `/api/rooms/leave` | Leave the room |

---

## Credits

- Food photos are provided by [Unsplash](https://unsplash.com) and credited to each photographer in the app
- Recipe suggestions are generated with the Google Gemini API

---

Built by [Nehal Sharma](https://github.com/nehalshr604).
