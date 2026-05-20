# Frontend Architecture

This frontend is a vanilla TypeScript SPA built with Vite and designed to align with the backend module structure.

## Module Mapping

The frontend mirrors the backend module organization:

### 1. **Article Module** (`/pages/articles` + `services/article.service.ts`)
- **Pages:**
  - `articles-list.page.ts` - Display all articles
  - `article-read.page.ts` - Read single article
  - `article-edit.page.ts` - Create/Edit article
- **Service:** `ArticleService` - Handles CRUD operations
- **Backend API:** `/api/v1/articles`

### 2. **Auth Module** (`/pages/login` + `services/auth.service.ts`)
- **Pages:**
  - `login.page.ts` - Login form
- **Service:** `AuthService` - Handles authentication with backend
- **Backend API:** `/api/v1/auth/login`
- **Features:**
  - JWT token storage
  - Session restoration
  - Automatic header injection

### 3. **User Module** (`/pages/users` + `services/user.service.ts`)
- **Pages:**
  - `users-list.page.ts` - Display and manage users
- **Service:** `UserService` - Handles user operations
- **Backend API:** `/api/v1/users`
- **Features:**
  - List users
  - Create new user

### 4. **Health Module** (`services/health.service.ts`)
- **Service:** `HealthService` - Health checks
- **Backend API:** `/api/v1/health`

## File Structure

```
src/
├── app/
│   ├── app.ts              # Event bus
│   ├── bootstrap.ts        # App initialization and routing
│   ├── config.ts           # Configuration
│   └── state.ts            # State management store
├── components/             # UI components
├── core/                   # Core infrastructure
│   ├── api/                # API client
│   ├── events/             # Event system
│   ├── i18n/               # Internationalization
│   ├── logger/             # Logging
│   ├── router/             # Routing
│   └── storage/            # Storage adapter
├── features/               # Feature implementations
├── i18n/                   # Language files
├── pages/                  # Page implementations
│   ├── articles/           # Article pages
│   ├── dashboard/          # Dashboard
│   ├── home/               # Home page
│   ├── login/              # Login page
│   ├── not-found/          # 404 page
│   ├── settings/           # Settings page
│   └── users/              # User management
├── services/               # Backend service clients
│   ├── article.service.ts
│   ├── auth.service.ts
│   ├── health.service.ts
│   ├── user.service.ts
│   └── demo-api.service.ts
└── main.ts                 # Entry point
```

## Service Layer

All services in `src/services/` communicate with the backend:

- **ArticleService** - Article CRUD operations
- **AuthService** - Authentication and token management
- **UserService** - User management
- **HealthService** - Health status checks
- **DemoApiService** - Demo API for testing

## Configuration

Configure API endpoint via environment variables:

```env
VITE_API_URL=http://localhost:8080
```

See `.env.example` for template.

## Event Bus

The app uses an event-driven architecture via `bus` in `app/app.ts`:

### Authentication Events
- `auth:loginRequested` - User login attempt
- `auth:loggedIn` - Login successful
- `auth:loggedOut` - User logged out

### Navigation Events
- `ui:navigate` - Navigate to path
- `route:changed` - Route changed

### UI Events
- `ui:toast` - Show toast notification

## State Management

Global app state in `Store`:

```typescript
interface AppState {
  user: User | null
  locale: Locale
  theme: 'dark' | 'light'
  online: boolean
  pending: boolean
  notifications: Notification[]
  // ... other state
}
```

## Authentication Flow

1. User submits login form on `/login` page
2. `LoginPage` emits `auth:loginRequested` event
3. `AuthService.login()` calls backend `/api/v1/auth/login`
4. Token and user data are stored in local storage
5. `bootstrap` listens for event and updates store
6. User redirected to `/dashboard`

On app reload:
1. `bootstrap` calls `authService.restoreSession()`
2. Token and user are restored from storage
3. User remains authenticated if session is valid

## Protected Routes

Routes requiring authentication have `authRequired: true`:

- `/dashboard`
- `/users`

The router automatically redirects unauthenticated users to `/login`.

## Adding New Modules

To add a new backend module:

1. Create service in `src/services/module-name.service.ts`
2. Create pages in `src/pages/module-name/`
3. Add routes to `bootstrap.ts`
4. Export pages from `src/pages/index.ts`
5. Add to navigation in shell component if needed
