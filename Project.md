# Restaurant AI Menu Assistant — Frontend MVP Requirements

## 1. Project Overview

The Frontend MVP is the first working customer-facing interface of the Restaurant AI Menu Assistant.

The goal is to provide a simple, modern, responsive chat interface that allows restaurant customers to ask questions about menu items and receive AI-generated answers in their preferred language.

The Frontend must communicate with the existing Backend API and support continuous conversations using `conversationId`.

The application should be easy to use, especially for restaurant customers accessing it through a QR code on their mobile phones.

---

## 2. Technology Stack

Use the following technologies:

- React.js
- Vite
- JavaScript (ES6+)
- CSS or the existing styling solution
- Fetch API or Axios for HTTP requests
- React Hooks for state management
- localStorage for storing the current conversation ID

Do not use TypeScript.

Do not introduce Redux, Zustand, or other advanced state management libraries unless the existing project already requires them.

---

## 3. Required Features for the MVP

### A. Chat Interface

Build a clean and user-friendly chat interface.

The interface must include:

- A chat header displaying the restaurant assistant's name.
- A welcome message introducing the assistant.
- A scrollable messages area.
- User message bubbles.
- AI assistant message bubbles.
- A text input for writing messages.
- A Send button.
- A loading indicator while waiting for the AI response.
- A New Chat button to start a fresh conversation.

The interface should clearly distinguish between customer messages and assistant responses.

The design should be simple, modern, and suitable for a restaurant environment.

### B. Message Handling

The customer must be able to:

- Type a message.
- Send a message using the Send button.
- Send a message using the Enter key.
- Continue the conversation without refreshing the page.
- See their message immediately after sending it.
- Receive and display the AI response.

The Send button must be disabled when:

- The input is empty.
- The input contains only whitespace.
- A request is currently being processed.

Prevent duplicate message submissions while a request is in progress.

Clear the input after a message is successfully submitted to the chat workflow.

Set a reasonable maximum message length consistent with the Backend API validation.

### C. Backend API Integration

The Frontend must integrate with the existing endpoint:

POST /api/chat

Request body:

{
  "message": "What ingredients are in Chicken À La Cream?",
  "conversationId": null
}

For subsequent messages:

{
  "message": "Is it spicy?",
  "conversationId": "6b1cfdafbdde662f89807d6a"
}

Successful response:

{
  "success": true,
  "conversationId": "6b1cfdafbdde662f89807d6a",
  "reply": "Chicken À La Cream contains chicken, mushrooms, white sauce, white wine, and brandy.",
  "language": "en"
}

The Frontend must:

1. Send the customer's message to the Backend.
2. Include the current conversationId when available.
3. Receive the assistant's response.
4. Display the returned reply in the chat.
5. Save the returned conversationId.
6. Reuse the same conversationId for subsequent messages.

Do not implement AI logic inside the Frontend.

The Backend is responsible for generating answers, detecting languages, retrieving menu information, and maintaining conversation history.

### D. Conversation Management

Use localStorage to persist the current conversationId.

Use the following key:

conversationId

Conversation behavior:

**First conversation:**

- When the customer opens the application for the first time, no conversationId exists.
- The first message is sent with conversationId set to null or omitted.
- The Backend creates a new conversation.
- The Frontend saves the returned conversationId in localStorage.

**Continuing a conversation:**

- Read the existing conversationId from localStorage.
- Include it in every subsequent chat request.
- Do not generate a new ID on the Frontend.

**Starting a new conversation:**

When the customer clicks New Chat:

- Remove the existing conversationId from localStorage.
- Clear the messages from React state.
- Reset the chat interface.
- Display the initial welcome message.
- Allow the customer to start a new conversation.

The old conversation must remain stored in MongoDB.

The Frontend must not delete previous conversations from the Backend.

**Important MVP limitation:**

The Backend does not provide a conversation retrieval endpoint.

Therefore, after a page refresh, the Frontend may retain the conversationId but cannot retrieve the previous messages.

Do not invent or implement an additional conversation retrieval API.

For this MVP, it is acceptable to start a fresh conversation after a full page refresh by clearing the previous conversationId and resetting the chat interface.

### E. Language Support

The interface must support customers sending messages in different languages.

The Backend is responsible for detecting the customer's language and generating the response in that language.

The Frontend must:

- Display the assistant's reply exactly as returned by the Backend.
- Support Arabic, English, and German text.
- Correctly display Arabic right-to-left text.
- Correctly display English and German left-to-right text.
- Handle mixed-language messages without breaking the layout.

Use the response language field when useful for determining text direction.

Do not translate assistant responses inside the Frontend.

Do not force the entire application to use one language.

### F. Loading and Error States

The Frontend must handle the following states:

**Loading:**

- Display a typing indicator or loading animation while waiting for the Backend.
- Prevent multiple simultaneous submissions.
- Keep the customer informed that the assistant is generating a response.

**Network errors:**

Display a friendly error message if the Backend cannot be reached.

**Backend errors:**

Handle unsuccessful API responses, including:

- 400 — Invalid request.
- 404 — Conversation not found.
- 500 — Internal server error.
- 502 — AI service unavailable.

Do not expose technical stack traces or internal server errors to customers.

If a request fails, do not create a fake assistant response.

Keep the customer's message available so they can retry.

### G. Message Display and Chat Experience

The chat interface should:

- Automatically scroll to the latest message.
- Preserve message order.
- Display user and assistant messages with different visual styles.
- Support long assistant responses.
- Handle line breaks correctly.
- Support Arabic text direction.
- Display loading indicators clearly.
- Remain usable on small mobile screens.

The initial welcome message should explain that customers can ask questions about dishes, ingredients, prices, and other available menu information.

Do not hardcode menu items, prices, ingredients, or AI answers in the chat interface.

---

## 4. Responsive Design

The application must be mobile-first because most customers will access it through restaurant QR codes.

### Mobile

- Full-screen chat interface.
- Responsive message bubbles.
- Input area fixed at the bottom of the chat.
- Easy-to-use Send button.
- Comfortable text sizes.
- Support for mobile keyboards.
- No horizontal scrolling.

### Tablet

- Properly sized chat container.
- Comfortable message width.
- Responsive spacing.

### Desktop

- Centered chat container with a reasonable maximum width.
- Clear message hierarchy.
- Balanced spacing and typography.

The application must work correctly across different screen sizes.

---

## 5. Suggested Project Structure

Use a clean and maintainable React structure.

src/
│
├── components/
│   ├── chat/
│   │   ├── ChatHeader.jsx
│   │   ├── ChatMessages.jsx
│   │   ├── ChatMessage.jsx
│   │   ├── ChatInput.jsx
│   │   ├── TypingIndicator.jsx
│   │   └── WelcomeMessage.jsx
│   │
│   └── common/
│       └── Button.jsx
│
├── services/
│   └── chat.service.js
│
├── hooks/
│   └── useChat.js
│
├── utils/
│   └── conversationStorage.js
│
├── styles/
│   └── chat.css
│
├── App.jsx
└── main.jsx

This structure is a suggestion. Adapt it to the existing Vite project conventions rather than unnecessarily restructuring the application.

---

## 6. Not Required in the MVP

Do not implement:

- Customer registration or login.
- User profiles.
- Conversation history sidebar.
- Retrieving old conversations.

---

## 7. Actual Implementation (Current Codebase)

The frontend codebase has evolved beyond the original chat-only MVP. The current implementation is a React/Vite app with a landing page, menu page, AI chat page, reviews/feedback, and multi-language support. The heading above remains a historical requirements document; this section reflects the code that is actually present.

### Implemented Routes and Pages

- `/` — `Home` page:
  - Hero/story sections, navbar, footer.
  - `RestaurantInfoSection` (backend `GET /api/restaurant-info`) for working hours, recurring weekly activities, and optional events.
  - `FeedbackSection` with review form (`POST /api/reviews`) and feedback/complaint form (`POST /api/feedback`).
  - `ReviewsSection` (backend `GET /api/reviews`) with average rating and Swiper carousel.
- `/Menu` — `Menu` page:
  - Loads `GET /api/menu` via React Query.
  - Category filters, menu cards, image/preparation/dietary/allergen display when data exists.
  - "Ask AI" button navigates to `/Chat?dishId=<id>`.
- `/Chat` — `ChatWindow`:
  - Implements the AI assistant chat experience described in earlier sections, with menu assistant identity, suggestions, conversations, loading/error states, retry, and new-chat reset.

### Chat Implementation Details

- Conversation ID is stored in React component state within `ChatWindow` (not `localStorage`). It is sent as `conversationId` in `POST /api/chat` payloads and reused for follow-up messages in the same page session.
- New chat resets local state and aborts in-flight requests; it does not delete backend conversations.
- A page refresh starts a fresh chat session (no conversation-history retrieval endpoint is used).
- Sending is implemented via controlled `textarea` (`ChatInput`): trims input, blocks empty/whitespace-only messages, max length 2000, Enter sends unless Shift is held, and duplicate submissions are blocked while pending.
- User messages are added immediately. On success, the assistant reply and returned metadata (language, images, referenced dishes, intent, actions, suggestions) are appended.
- On failure (network/400/404/5xx), localized friendly errors are displayed and failed messages can be retried.
- `AbortError` / axios cancellation is handled without showing a false error.
- Dish deep-link `?dishId=<id>` loads menu data, finds the dish (by `_id` or name), auto-sends a localized "I'd like to know more about {{dish}}" question once, and clears the query string.
- Welcome suggestions come from `GET /api/chat/welcome` (with `Accept-Language` header) and post-reply suggestions come from the chat response; the UI normalizes/dedupes/limits them (initial up to 5, follow-up up to 3). Localized fallback suggestion chips are used when API suggestions are unavailable/empty.

### Assistant Message Rendering

- Assistant replies are rendered as Markdown with GFM support (`react-markdown` + `remark-gfm`) and safe link attributes.
- Table responses use a scrollable wrapper; markdown `img` elements are suppressed.
- Images are rendered through `DishImageGallery` / `DishCard` when response `images` or `referencedDishes` include real menu images.
- Copy-to-clipboard is available for assistant messages.
- WhatsApp action buttons are shown for backend `actions` entries with `type: "whatsapp"`.
- Direction is applied based on returned message language (`rtl` for Arabic).

### Frontend Architecture

- Bootstrap (`src/main.jsx`): `BrowserRouter`, React Query `QueryClientProvider`, i18n init, Sonner `Toaster`.
- Routing (`src/App.jsx`): routes for `/`, `/Chat`, `/Menu` and document title/description sync via translations.
- API layer (`src/api/`): shared Axios instance with `baseURL = import.meta.env.VITE_API_URL`, 30s default timeout (chat uses 60s).
- Hooks (`src/hooks/`): React Query wrappers for chat mutation, welcome suggestions, menu, reviews/feedback mutations, and restaurant info.
- Styling: Tailwind CSS 4 via Vite plugin plus custom design tokens and component styles in `src/index.css`.
- UI components: `Navbar`, `Footer`, `LanguageSwitcher`, `RestaurantInfoSection`, `FeedbackSection`, `ReviewsSection`, and chat-specific components under `src/Pages/chat/`.

### i18n

- Supported UI locales: English (`en`), Arabic (`ar`), German (`de`), French (`fr`).
- Language selection is persisted in `localStorage` under `athena-language`; document `lang`/`dir` are synchronized (`rtl` for Arabic).
- Chat response language comes from the backend and controls assistant message direction.

### Environment / Scripts

- Required env var: `VITE_API_URL` (example: `http://localhost:5000/api`).
- Scripts: `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`. Note: the defined `npm run build` script (`tsc -b && vite build`) currently fails because no `tsconfig.json` exists in the frontend project.

### Out of Scope (Still Not Implemented)

- Customer registration/login, user profiles, conversation history sidebar, retrieval of old conversations from the frontend, multiple saved conversations, payments, or food ordering.
- No local AI logic, translation of assistant responses, or hard-coded menu answers in the chat UI.

