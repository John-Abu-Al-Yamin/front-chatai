# Athena Greek Taverna — Frontend

Customer-facing web frontend for the Athena Greek Taverna AI menu assistant. The app provides a restaurant landing page, a browsable menu, and a chat interface where guests can ask about dishes, ingredients, prices, dietary options, opening hours, and weekly activities.

## Technology Stack

- **React 19** (JavaScript / JSX)
- **Vite 8** (dev server and build)
- **React Router 8** (`BrowserRouter`, `Routes`, `Route`)
- **@tanstack/react-query 5** (server-state fetching/mutations)
- **Axios** (HTTP client)
- **i18next + react-i18next + i18next-browser-languagedetector** (UI localization)
- **Tailwind CSS 4** (`@tailwindcss/vite` plugin) + custom CSS design tokens in `src/index.css`
- **react-markdown + remark-gfm** (assistant message rendering)
- **react-icons** (UI icons)
- **Swiper** (reviews carousel)
- **sonner** (toast provider mounted in app root)

## Implemented Features

### 1. Home Page (`/`)
- Hero section with restaurant branding, call-to-action buttons to Chat and Menu, and hero image.
- Story section introducing the restaurant.
- Restaurant info section (working hours and recurring weekly activities, plus special events when present) fetched from the backend.
- Feedback section with:
  - **Review form**: star rating (1-5) + message, client-side validation, submits to `POST /api/reviews`.
  - **Feedback/complaint form**: optional name/contact, type toggle (`feedback` or `complaint`), message, submits to `POST /api/feedback`.
- Reviews section: loads recent reviews from `GET /api/reviews`, shows average rating/count, and displays reviews in a Swiper carousel (autoplay, navigation, pagination, responsive breakpoints).
- Footer with contact/location/social placeholders and navigation branding.

### 2. Menu Page (`/Menu`)
- Loads menu items from `GET /api/menu` via React Query.
- Category filter buttons (`All` + categories present in data, ordered by a fixed category list).
- Menu cards showing (when data exists): image (or placeholder), category badge, unavailable badge, name, course, price (EGP formatter by default; supports item currency), description, preparation details, dietary tags, characteristics, allergens (only shown when verified / unverified note when applicable), and size.
- "Ask AI" button on each dish navigates to `/Chat?dishId=<id>` to start a dish-specific question.

### 3. AI Chat (`/Chat`)
- Chat UI with header, scrollable message list, and input bar.
- **Header**: assistant identity/logo, navigation links to Menu and Home, language switcher, and "New chat" button (disabled while no reset is needed / during pending state handling as implemented).
- **Welcome state** (when there are no messages): welcome title/description and suggested question chips loaded from `GET /api/chat/welcome` (language-aware via `Accept-Language` header; falls back to local i18n suggestion keys on load/error/empty).
- **Message flow**:
  - User types a message and sends via button or Enter (Shift+Enter inserts a newline).
  - Input is trimmed; empty/whitespace-only messages are blocked. Max length is 2000 characters.
  - User message is appended immediately with `sent` status; request is sent to `POST /api/chat` with `{ message, conversationId }`.
  - While waiting, a typing indicator is shown and duplicate submissions are prevented.
  - On success, assistant reply is appended with returned metadata (language, images, referenced dishes, intent, actions). `conversationId` is stored in React state and reused for subsequent messages in the same chat session.
  - On failure, the user message is marked as failed, a friendly error message is shown, and the failed message can be retried.
- **New chat**: aborts any in-flight request, resets conversation/messages/errors/suggestions/input, and increments a session guard so stale responses are ignored.
- **Dish deep-link**: when opened with `?dishId=...`, the page looks up the dish from loaded menu data and auto-sends a localized "I'd like to know more about {{dish}}" question once, then removes `dishId` from the URL.
- **Assistant message rendering**:
  - Markdown rendering (GFM) with safe link handling (`target="_blank"`, `rel="noreferrer noopener"`) and custom table wrapper.
  - Images inside markdown are suppressed (`img` renderer returns `null`); dish images are rendered via dedicated components.
  - Copy-to-clipboard button for assistant messages.
  - Direction (`dir`) is set based on message language (RTL for Arabic).
- **Dish images/cards**:
  - If the response includes attached `images` (explicit image request flow), they are grouped and shown as image galleries.
  - If no attached images but `referencedDishes` contains dishes with images (and image was not explicitly requested), dish cards with a "View photo" toggle are shown.
  - Image gallery supports horizontal scroll, prev/next controls, image fallback on load error, and a modal/lightbox preview.
- **WhatsApp action button**: rendered when assistant response includes `actions` with `type: "whatsapp"`; opens a prefilled WhatsApp URL.
- **Suggestions**: after an assistant reply, up to 3 follow-up suggestions from the API are shown; clicking a suggestion sends it as a message.
- **Error handling**: maps network/400/404/5xx errors to localized friendly messages; does not expose raw server internals.

### 4. Language / i18n
- Supported UI languages: English (`en`), Arabic (`ar`), German (`de`), French (`fr`).
- Language is detected (localStorage, navigator, html tag) and persisted in `localStorage` under `athena-language`.
- Document `lang` and `dir` are synced on language change (`rtl` for Arabic, `ltr` otherwise).
- Language switcher is available in the navbar and chat header.
- Chat requests send the selected language to `GET /api/chat/welcome` via `Accept-Language`; chat replies display content/language returned by backend.

### 5. API Integration
All API calls use the shared Axios instance (`src/api/axios.js`) with:
- `baseURL`: `import.meta.env.VITE_API_URL`
- JSON `Content-Type` header
- 30s default timeout (chat send uses 60s override)

## Project Structure

```text
front/
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── .env                         # local environment variables (not committed secrets)
├── public/
└── src/
    ├── main.jsx                 # app bootstrap (Router, QueryClient, Toaster, i18n)
    ├── App.jsx                  # route definitions + document title/description sync
    ├── App.css
    ├── index.css                # Tailwind + design tokens/component styles
    ├── i18n.js                  # i18next setup, language sync helpers
    ├── api/
    │   ├── axios.js             # Axios instance (baseURL from VITE_API_URL)
    │   ├── chat.api.js          # POST /chat, GET /chat/welcome
    │   ├── menu.api.js          # GET /menu
    │   ├── feedback.api.js      # GET/POST /reviews, POST /feedback
    │   └── restaurantInfo.api.js# GET /restaurant-info
    ├── hooks/
    │   ├── useChat.js           # chat mutation + welcome suggestions query
    │   ├── useMenu.js           # menu query
    │   ├── useFeedback.js       # reviews query + review/feedback mutations
    │   └── useRestaurantInfo.js # restaurant info query
    ├── config/
    │   └── whatsapp.js          # WhatsApp URL builder
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Footer.jsx
    │   ├── LanguageSwitcher.jsx
    │   ├── RestaurantInfoSection.jsx
    │   ├── FeedbackSection.jsx
    │   └── ReviewsSection.jsx
    ├── Pages/
    │   ├── home/Home.jsx
    │   ├── menu/Menu.jsx
    │   └── chat/
    │       ├── ChatWindow.jsx
    │       ├── ChatHeader.jsx
    │       ├── ChatInput.jsx
    │       ├── MessageList.jsx
    │       ├── AssistantMessage.jsx
    │       ├── UserMessage.jsx
    │       ├── MessageBubble.jsx
    │       ├── TypingIndicator.jsx
    │       ├── DishCard.jsx
    │       ├── DishImageGallery.jsx
    │       ├── WhatsAppAction.jsx
    │       └── index.js
    ├── locales/
    │   ├── en/translation.json
    │   ├── ar/translation.json
    │   ├── de/translation.json
    │   └── fr/translation.json
    └── assets/                  # images/logo used by UI
```

## Routing

| Path | Page | Description |
|---|---|---|
| `/` | `Home` | Landing page, restaurant info, feedback, reviews |
| `/Chat` | `ChatWindow` | AI menu assistant chat (`?dishId=<id>` supported) |
| `/Menu` | `Menu` | Menu listing with category filters and "Ask AI" links |

## Backend API Usage

The frontend expects the backend API base URL in `VITE_API_URL` (for example `http://localhost:5000/api`).

| Method | Endpoint | Used by | Purpose |
|---|---|---|---|
| `GET` | `/menu` | Menu page, Chat dish preselect | Load menu items |
| `GET` | `/restaurant-info` | Home page | Load working hours / activities / events |
| `GET` | `/chat/welcome` | Chat page | Load localized initial suggestion chips (`Accept-Language` header) |
| `POST` | `/chat` | Chat page | Send user message and receive assistant reply |
| `GET` | `/reviews` | Home reviews section | Load recent reviews |
| `POST` | `/reviews` | Home feedback section | Submit a rating + review message |
| `POST` | `/feedback` | Home feedback section | Submit feedback/complaint |

### Chat Request/Response (actual frontend usage)

Request:
```json
{
  "message": "What ingredients are in Chicken À La Cream?",
  "conversationId": null
}
```

Subsequent request:
```json
{
  "message": "Is it spicy?",
  "conversationId": "<mongodb_object_id>"
}
```

Response fields consumed by frontend:
```json
{
  "success": true,
  "conversationId": "<mongodb_object_id>",
  "reply": "...",
  "language": "en",
  "images": [],
  "referencedDishes": [],
  "imageRequested": false,
  "suggestedQuestions": [{ "text": "...", "category": "menu" }],
  "intent": "none",
  "actions": []
}
```

Notes:
- The frontend stores `conversationId` in React state (not `localStorage`) and reuses it for follow-up messages in the current page session.
- Starting a new chat resets local chat state; it does not delete backend conversations.
- The backend also exposes `POST /api/chat/stream` (SSE), but the current frontend chat implementation uses `POST /api/chat`.

## Environment Variables

Create a `.env` file in `front/`:

```env
VITE_API_URL=http://localhost:5000/api
```

`VITE_API_URL` is required for API calls (`src/api/axios.js` reads it directly).

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` with the backend API URL.
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open the Vite URL shown in the terminal (default: `http://localhost:5173`).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Runs `tsc -b && vite build` (as defined in `package.json`; currently fails because `tsconfig.json` is absent) |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |

## Notes / Current Implementation Details

- The UI is mobile-first and includes RTL handling for Arabic content.
- Chat message history is not restored after a full page refresh (no frontend persistence / no conversation history endpoint used).
- The app renders a Sonner toaster provider, but current screens primarily use inline status/error UI.
- Vite dev server is configured with `host: true` and an `allowedHosts` entry in `vite.config.js`.
