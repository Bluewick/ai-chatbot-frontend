<a id="readme-top"></a>

<div align="center">
  <img alt="AI Assistant Workspace Logo" src="./public/favicon.svg" width="72">
  <h1>AI Assistant Workspace</h1>
  <p>
    A real-time, persona-driven AI conversational workspace and admin analytics console built with React 19, Vite 8, Tailwind CSS v4, and Socket.io.
  </p>

  <p>
    <a href="https://ai-chatbot-frontend-seven-blush.vercel.app/"><img alt="Live Demo on Vercel" src="https://img.shields.io/badge/Live_Demo-Vercel-000000?logo=vercel&logoColor=white"></a>
    <img alt="React 19" src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=white">
    <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white">
    <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4.3-06B6D4?logo=tailwindcss&logoColor=white">
    <img alt="Socket.io Client" src="https://img.shields.io/badge/Socket.io-4.8-010101?logo=socketdotio&logoColor=white">
  </p>

  <p>
    <a href="https://ai-chatbot-frontend-seven-blush.vercel.app/"><strong>Live Demo</strong></a> ·
    <a href="#key-features">Features</a> ·
    <a href="#architecture--streaming-flow">Architecture</a> ·
    <a href="#quickstart">Quickstart</a> ·
    <a href="#routes--keyboard-shortcuts">Routes & Shortcuts</a> ·
    <a href="#deployment">Deployment</a> ·
    <a href="https://github.com/Bluewick/ai-chatbot-frontend/issues">Report Bug</a>
  </p>
</div>

---

## Overview

**AI Assistant Workspace** (`ai-chatbot-frontend`) is a modular single-page application that pairs low-latency **Gemini** token streaming with customizable AI bot personas, persistent conversation management, and a role-gated administrator console.

Built with accessible `@base-ui/react` primitives, **Tailwind CSS v4**, and the **React Compiler**, the workspace delivers keyboard-first navigation, instant zero-flash theme switching (`Light`, `Dark`, `System`), and resilient dual-transport messaging over **Socket.io** with automatic **REST** fallback.

- **Live Deployment:** [https://ai-chatbot-frontend-seven-blush.vercel.app/](https://ai-chatbot-frontend-seven-blush.vercel.app/)

```mermaid
flowchart LR
  User["User / Admin Browser"] --> Router["React Router v7 + RBAC Guards"]
  Router --> Workspace["Chat Workspace & Bot Studio"]
  Router --> Admin["Admin Analytics & Moderation"]
  Workspace --> StreamHook["useChatStream Hook"]
  StreamHook -->|"Primary: WebSocket Rooms"| SocketClient["Socket.io Client (JWT Handshake)"]
  StreamHook -->|"Fallback & History"| ApiClient["Axios Client (Envelope + Bearer Interceptors)"]
  Admin --> ApiClient
  SocketClient <-->|"Live Chunks & Events"| Backend["Express + Socket.io + Gemini Backend"]
  ApiClient <-->|"REST JSON Envelopes"| Backend
```

---

## Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>⚡ Real-Time Streaming & Resilient Fallback</h3>
      <p>
        Streams Gemini responses token-by-token via Socket.io rooms (<code>chat:ai_chunk</code>) with live typing indicators, mid-stream generation cancellation (<code>chat:stop_generation</code>), <code>429</code> rate-limit countdowns, and automatic REST fallback if the WebSocket drops.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>🤖 AI Bot Studio & Custom Personas</h3>
      <p>
        Ships with <strong>6 specialist built-in bots</strong> (Financial Planner, Career Helper, Code Architect, Study Tutor, Writing Editor, Executive Strategist) plus full support for creating, editing, duplicating, and resetting custom personas with curated starter prompts.
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📝 Rich Markdown & Thread Management</h3>
      <p>
        Renders GitHub Flavored Markdown (tables, lists, inline code) and syntax-framed <code>Geist Mono</code> code blocks with one-click copy feedback. Supports conversation search, renaming, archiving, message pagination, and per-reply thumbs/star feedback.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>⌨️ Keyboard-First Command Palette</h3>
      <p>
        Jump between recent or archived threads, query remote conversation history, switch active AI personas, or navigate across workspace sections from anywhere using the global command dialog (<kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>⌘</kbd>+<kbd>K</kbd>).
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🎨 Personalization & Zero-FOUC Themes</h3>
      <p>
        Customize your assistant's display name, system persona, and default Gemini model. Synchronizes <code>Light</code>, <code>Dark</code>, and <code>System</code> color schemes seamlessly between an inline boot script, React context, and user backend preferences.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Role-Gated Admin Console</h3>
      <p>
        Dedicated <code>admin</code> portal featuring platform KPI stat cards, interactive <code>7d / 30d / 90d</code> SVG usage trend charts, token & latency telemetry, user role/activation moderation, and a filterable AI response feedback audit log.
      </p>
    </td>
  </tr>
</table>

---

## Tech Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Core Framework** | `react ^19.3`, `react-dom ^19.3`, `babel-plugin-react-compiler` | Concurrent UI rendering with automatic React Compiler memoization |
| **Build & Bundler** | `vite ^8.4`, `@rolldown/plugin-babel` | Lightning-fast HMR and Rolldown vendor chunk splitting |
| **Routing & RBAC** | `react-router-dom ^7.18` | Client-side SPA routing, lazy route splitting, and role-based route guards |
| **UI & Styling** | `tailwindcss ^4.3`, `@base-ui/react ^1.9`, `class-variance-authority`, `lucide-react` | Accessible headless UI primitives, utility-first styling, and iconography |
| **Typography** | `@fontsource-variable/inter`, `@fontsource-variable/geist-mono` | Crisp UI/prose typography (`Inter`) and tabular metrics/code blocks (`Geist Mono`) |
| **Networking** | `socket.io-client ^4.8`, `axios ^1.21` | Authenticated WebSocket streaming & centralized REST envelope client |
| **Markdown** | `react-markdown ^10.1`, `remark-gfm ^4.0` | Safe GFM rendering for assistant prose, tables, and fenced code blocks |
| **Static Analysis** | `oxlint ^1.94` | High-speed JavaScript/React linting (`react`, `react-hooks`, `jsx-a11y`, `import`) |

---

## Architecture & Streaming Flow

### Real-Time Chat Sequence

When a user submits a prompt, `useChatStream` renders an optimistic message bubble immediately, dispatches over Socket.io with acknowledgement timeout protection, streams incoming chunks into the active assistant turn, and falls back to HTTP if the real-time transport is disconnected:

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant UI as ChatWorkspacePage / useChatStream
  participant WS as Socket.io Client
  participant REST as Axios API Client
  participant API as Backend Server (Port 5213)

  User->>UI: Submit prompt (Enter)
  UI->>UI: Render optimistic user message

  alt WebSocket Connected
    UI->>WS: emit("chat:send_message", { conversation_id, content })
    WS->>API: Forward event with JWT auth
    API-->>WS: Ack { success: true, data: { user_message } }
    API-->>WS: "chat:ai_typing" { is_typing: true }
    loop Token Streaming
      API-->>WS: "chat:ai_chunk" { chunk }
      WS-->>UI: Append token to live assistant stream
    end
    opt User Clicks Stop
      User->>UI: Click Stop button
      UI->>WS: emit("chat:stop_generation", { conversation_id })
    end
    API-->>WS: "chat:ai_complete" { message, conversation, was_aborted }
    WS-->>UI: Persist final message & token/latency metadata
  else WebSocket Disconnected or Timed Out
    UI->>REST: POST /api/conversations/:id/messages
    REST->>API: Bearer JWT request
    API-->>REST: { success: true, data: { user_message, assistant_message } }
    REST-->>UI: Reconcile user & assistant messages
  end
```

### Production Bundle Splitting

`vite.config.js` configures Rolldown manual code-splitting groups so initial page loads stay lean while heavy capabilities load on demand:

- **`vendor-react`** — `react`, `react-dom`, `react-router`, `scheduler`
- **`vendor-base-ui`** — `@base-ui/react` accessible overlay & control primitives
- **`vendor-markdown`** — `react-markdown`, `remark-gfm`, `unified` AST pipeline
- **`vendor-network`** — `axios`, `socket.io-client`, `engine.io-client`
- **`vendor-icons`** — `lucide-react` icon set
- **Lazy Route Chunks** — `BotsPage`, `SettingsPage`, `AdminLayout`, `AdminOverviewPage`, `AdminUsersPage`, and `AdminFeedbackPage` are code-split via `React.lazy()`

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Quickstart

### Prerequisites

- **Node.js** `>= 20.x` and **npm** `>= 10.x`
- A running instance of the companion **AI Chatbot Backend** (REST API + Socket.io server, defaulting to `http://localhost:5213`)

> [!IMPORTANT]
> Authentication, conversation persistence, real-time Gemini streaming, and admin analytics require the backend API and Socket.io server to be reachable at the URLs configured in `.env`. See [`docs/AI_Chat_Bot_Final_API.md`](./docs/AI_Chat_Bot_Final_API.md) for the complete backend API & WebSocket contract.

### 1. Clone & Install

```bash
git clone https://github.com/Bluewick/ai-chatbot-frontend.git
cd ai-chatbot-frontend
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and point the endpoints to your backend server:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:5213` | Base URL for all REST API requests (`src/services/api.js`) |
| `VITE_WS_URL` | `http://localhost:5213` | Base URL for Socket.io WebSocket connections (`src/services/socket.service.js`) |

### 3. Run the Development Server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Available Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts the Vite 8 development server with HMR |
| `npm run build` | Compiles optimized, code-split production assets into `dist/` |
| `npm run preview` | Serves the production `dist/` bundle locally for verification |
| `npm run lint` | Runs `oxlint` across `src/` for React, Hooks, JSX accessibility, and import hygiene |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Routes & Keyboard Shortcuts

### Application Route Map

| Path | Access Level | Component | Description |
| :--- | :--- | :--- | :--- |
| `/` | Dynamic | `RootRedirect` | Redirects authenticated users to `/chat` and guests to `/login` |
| `/login` | Public Only | `LoginPage` | Email/password sign-in with redirect preservation |
| `/register` | Public Only | `RegisterPage` | New account registration with client-side validation |
| `/chat` | Protected (`user`, `admin`) | `ChatWorkspacePage` | Empty state with active bot persona, starter prompts, and model picker |
| `/chat/:conversationId` | Protected (`user`, `admin`) | `ChatWorkspacePage` | Live streaming thread, message history pagination, and feedback bar |
| `/bots` | Protected (`user`, `admin`) | `BotsPage` *(lazy)* | AI Bot Studio to browse, create, edit, duplicate, or activate personas |
| `/settings` | Protected (`user`, `admin`) | `SettingsPage` *(lazy)* | Tabbed AI & Appearance, Profile, and Password Security panels |
| `/admin` | Role-Gated (`admin`) | `AdminOverviewPage` *(lazy)* | Platform KPIs, token/latency metrics, and `7d`/`30d`/`90d` SVG trend charts |
| `/admin/users` | Role-Gated (`admin`) | `AdminUsersPage` *(lazy)* | Paginated user directory, search/filters, role promotion, and activation controls |
| `/admin/feedback` | Role-Gated (`admin`) | `AdminFeedbackPage` *(lazy)* | Audit stream of user ratings and comments across AI responses |
| `*` | Fallback | `NotFoundPage` | Accessible 404 empty state with workspace navigation |

### Workspace Keyboard Shortcuts

| Shortcut | Context | Action |
| :--- | :--- | :--- |
| <kbd>Ctrl</kbd>+<kbd>K</kbd> / <kbd>⌘</kbd>+<kbd>K</kbd> | Global Workspace | Open Command Search Dialog (conversations, bots, quick actions) |
| <kbd>Ctrl</kbd>+<kbd>B</kbd> / <kbd>⌘</kbd>+<kbd>B</kbd> | Workspace Shell | Collapse or expand the conversation history sidebar |
| <kbd>Enter</kbd> | Prompt Composer | Send prompt (IME composition-safe) |
| <kbd>Shift</kbd>+<kbd>Enter</kbd> | Prompt Composer | Insert a newline in the prompt composer |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Command / Menus | Navigate items in command palette, selects, and dropdown menus |
| <kbd>Esc</kbd> | Overlays & Dialogs | Dismiss active dialog, drawer, popover, or command palette |

---

## Project Structure

```plaintext
ai-chatbot-frontend/
├── docs/
│   └── AI_Chat_Bot_Final_API.md     # Complete REST & Socket.io backend specification
├── public/
│   ├── favicon.svg                  # Workspace vector brand mark
│   └── icons.svg                    # Static SVG sprite sheet
├── src/
│   ├── components/
│   │   ├── admin/                   # KpiStatCard, UsageTrendChart, UsersTable, FeedbackAuditList
│   │   ├── bots/                    # BotAvatar, BotCard, BotFormDialog
│   │   ├── chat/                    # MessageList, MessageBubble, MarkdownRenderer, CodeBlock,
│   │   │                            #   PromptComposer, CommandSearchDialog, ConversationList,
│   │   │                            #   MessageFeedbackBar, FeedbackDialog, WelcomePromptGrid
│   │   ├── common/                  # ConfirmDialog, CopyButton, PageHeader, PaginationBar
│   │   ├── feedback/                # ChatSkeleton, TableSkeleton, TypingIndicator,
│   │   │                            #   ConnectionStatusBadge, ErrorBoundary
│   │   ├── layout/                  # AppShell, AppSidebar, AdminLayout
│   │   ├── settings/                # PersonalizationSettingsPanel, ProfileSettingsPanel,
│   │   │                            #   PasswordSecurityPanel
│   │   └── ui/                      # Accessible UI primitives (@base-ui/react + Tailwind v4)
│   ├── context/                     # AuthContext, ThemeContext, SocketContext,
│   │                                #   ConversationsContext, BotsContext
│   ├── data/
│   │   └── defaultBots.js           # 6 built-in specialist AI bots & starter prompt templates
│   ├── hooks/                       # useAuth, useChatStream, useConversations, useBots,
│   │                                #   useSocket, useTheme, useRateLimitCooldown, useDebounce
│   ├── lib/
│   │   └── utils.js                 # cn() utility (clsx + tailwind-merge)
│   ├── pages/                       # Route-level views (Login, Register, Chat, Bots, Settings, Admin)
│   ├── routes/                      # AppRoutes, ProtectedRoute, PublicOnlyRoute
│   ├── services/                    # api.js, socket.service.js, auth/user/conversation/
│   │                                #   preference/feedback/admin/health services
│   ├── styles/                      # Global Tailwind CSS v4 styles & keyframe animations
│   ├── utils/                       # Error normalization, storage lifecycle, date/number formatting,
│   │                                #   and form validation helpers
│   ├── App.jsx                      # Provider composition tree & ErrorBoundary root
│   └── main.jsx                     # Application entry point
├── .env.example                     # Environment variable template
├── .oxlintrc.json                   # Oxlint rule & plugin configuration
├── jsconfig.json                    # @/* path alias mapping for IDE intellisense
├── vercel.json                      # Vercel SPA catch-all rewrite rules
└── vite.config.js                   # Vite 8, Tailwind v4, React Compiler & Rolldown config
```

---

## Deep-Dive Reference

<details>
<summary><strong>Supported Gemini Models & Built-In AI Bot Roster</strong></summary>

### Supported Models (`SUPPORTED_GEMINI_MODELS`)

| Model ID | Label | Recommended Use Case |
| :--- | :--- | :--- |
| `gemini-3.8-flash` | **Gemini 3.8 Flash** | Fast, high-intelligence reasoning & coding *(default)* |
| `gemini-4-carbon` | **Gemini 4 Carbon** | Frontier reasoning, analysis & complex coding |
| `gemini-4-hydrogen` | **Gemini 4 Hydrogen** | Next-gen fast general-purpose intelligence |
| `gemini-3.5-flash-lite` | **Gemini 3.5 Flash-Lite** | Ultra-fast, lightweight low-latency responses |
| `gemini-2.5-flash` | **Gemini 2.5 Flash** | Balanced everyday reasoning (2.5 series) |

### Built-In Bot Personas (`src/data/defaultBots.js`)

| Bot Name | Category | Default Model | Focus Area |
| :--- | :--- | :--- | :--- |
| **Financial Planner** | Finance | `gemini-3.8-flash` | 50/30/20 budgets, debt avalanche vs. snowball, emergency funds, retirement milestones |
| **Career Helper** | Career | `gemini-3.8-flash` | XYZ resume bullet rewrites, STAR mock interviews, salary negotiation, 30-60-90 plans |
| **Code Architect** | Engineering | `gemini-3.8-flash` | System design trade-offs, PostgreSQL indexing, React streaming patterns, rate limiters |
| **Study Tutor** | Learning | `gemini-3.8-flash` | First-principles analogies, active recall quizzes, spaced repetition schedules, flashcards |
| **Writing Editor** | Writing | `gemini-3.8-flash` | Draft tightening, stakeholder status emails, multi-tone rewrites, documentation structure |
| **Executive Strategist** | Strategy | `gemini-3.8-flash` | One-page decision memos, roadmap prioritization, launch pre-mortems, executive briefs |

Activating a bot syncs its `chatbot_name` and `system_persona` directly to `/api/preferences` and sets its `default_model` in the composer. Custom bots and edits to built-in bots are scoped per user in `localStorage` (`ai_chatbot_bots_v1:<userId>`), and modified built-in bots can be restored to factory defaults anytime.

</details>

<details>
<summary><strong>API Envelope & Socket.io Event Contract</strong></summary>

### REST Response Envelopes (`src/services/api.js`)

All HTTP responses are automatically unwrapped and normalized by `apiClient` interceptors:

```json
{
  "success": true,
  "message": "Resource processed successfully",
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 45 }
}
```

- **Auth Lifecycle Events:** `401 Unauthorized` responses on authenticated endpoints automatically clear stale credentials and dispatch an `AUTH_EXPIRED_EVENT`; `403 Forbidden` account deactivation responses dispatch `ACCOUNT_DEACTIVATED_EVENT` to gracefully sign out active sessions.
- **Rate-Limit Handling:** `429 Too Many Requests` responses extract `retryAfterSeconds` and trigger a live countdown button state via `useRateLimitCooldown`.

### Socket.io Events (`src/services/socket.service.js` & `useChatStream.js`)

| Direction | Event | Payload Summary |
| :--- | :--- | :--- |
| **Client → Server** | `chat:join` | `{ conversation_id }` — Subscribe to live events for a conversation room |
| **Client → Server** | `chat:leave` | `{ conversation_id }` — Unsubscribe when switching threads or unmounting |
| **Client → Server** | `chat:send_message` | `{ conversation_id, content }` — Dispatch prompt with acknowledgement callback |
| **Client → Server** | `chat:stop_generation` | `{ conversation_id }` — Abort an in-flight Gemini stream |
| **Server → Client** | `chat:user_message` | `{ conversation_id, message }` — Confirmed persisted user message |
| **Server → Client** | `chat:ai_typing` | `{ conversation_id, is_typing }` — Toggle animated typing indicator |
| **Server → Client** | `chat:ai_chunk` | `{ conversation_id, chunk }` — Incremental streamed text delta |
| **Server → Client** | `chat:ai_complete` | `{ conversation_id, message, conversation, was_aborted }` — Finalized AI turn |
| **Server → Client** | `conversation:updated` | `{ conversation }` — Live title/metadata sync (e.g., auto-generated titles) |
| **Server → Client** | `chat:error` | `{ conversation_id, code, message, retryAfterSeconds }` — Normalized stream error |

For the full endpoint-by-endpoint backend reference, see [`docs/AI_Chat_Bot_Final_API.md`](./docs/AI_Chat_Bot_Final_API.md).

</details>

---

## Deployment

**Live Production URL:** [https://ai-chatbot-frontend-seven-blush.vercel.app/](https://ai-chatbot-frontend-seven-blush.vercel.app/)

This repository is pre-configured for zero-config SPA hosting on **Vercel** via [`vercel.json`](./vercel.json), which rewrites all deep-linked client routes (`/chat/*`, `/bots`, `/settings`, `/admin/*`) to `/index.html`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Deploying to Vercel / Netlify / Cloudflare Pages

1. Import the repository into your hosting provider.
2. Set the **Build Command** to `npm run build` and the **Output Directory** to `dist`.
3. Configure your production environment variables (`VITE_API_URL` and `VITE_WS_URL`) pointing to your deployed HTTPS/WSS backend origin.
4. Ensure your backend CORS and Socket.io `origin` allowlists include your deployed frontend domain.

> [!TIP]
> Run `npm run lint` and `npm run build` locally before pushing to verify zero lint warnings and clean Rolldown vendor chunk output.

<p align="right">(<a href="#readme-top">back to top</a>)</p>
