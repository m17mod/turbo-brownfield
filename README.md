# Brownfield Project

Full-stack authentication starter.

## Features

### 🔐 Secure Authentication System
- JWT-based authentication with access and refresh tokens
- Automatic token refresh mechanism
- Secure cookie-based session management
- Password encryption using bcrypt

### 👥 Role-Based Access Control (RBAC)
- Flexible permission system
- Protected routes middleware for both frontend and API
- User role management

### 📱 Multi-Platform Support
- Web application (Next.js)
- Native mobile app (React Native + Expo)
- Shared component library and business logic

### ⚡ Real-Time Communication
- Custom WebSocket implementation with auto-reconnect
- Event-based messaging system

### 🌐 Internationalization (i18n)
- Multi-language support
- Automatic language detection

### 🎨 Theming System
- Light/Dark mode support
- Consistent styling across platforms


## Monorepo structure

```
src/
├── apps/
│   ├── api/
│   │   ├── constants/
│   │   ├── db/
│   │   │   └── schema/ (drizzle-orm)
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   └── authHandler.ts
│   │   ├── routers/
│   │   ├── utils/
│   │   ├── server.ts - Express server
│   │   ├── server-io.ts - Websocket server
│   │   └── index.ts
│   ├── web/
│   │   ├── next.config.ts
│   │   │   └── env proxy (env prefix NEXT_PUBLIC_*)
│   │   ├── layout.ts
│   │   │   └── Init theme
│   │   └── proxy.ts
│   │       ├── Init auth (check SecureId from cookies)
│   │       └── Init local (detect language)
│   └── native/
│       ├── env-proxy.tsx (env prefix EXPO_PUBLIC_*)
│       └── _layout.tsx
│           ├── Init auth (Stack.Protected)
│           ├── Init theme
│           └── Init local (detect language)
└── packages/
    ├── components/
    │   └── ...
    ├── screens/
    │   └── ...
    ├── utils/
    │   ├── locales/
    │   └── constants.tsx
    └── hooks/
        ├── auth.ts (Auth.provider)
        ├── jwe.ts (JWE decode)
        ├── router.ts
        ├── storage_local.ts
        ├── storage_secure.ts
        ├── theme.ts
        ├── i18n/
        └── WebSocketWithReconnect.ts - Custom WebSocket implementation with event names and auto-reconnect feature, similar to socket.io
```

### Environment Variables

#### Front-end  (.env)

```
API_URL="https://localhost:3000"
WSS_URL="wss://localhost:3000"
```

#### Back-end environment (.env)

```
PORT="3000"

# auth/password
BCRYPT_SALT_ROUNDS=

# auth/session
JWT_ALG=
JWT_ENC=
JWT_SECRET=
JWT_SECRET_RT=
JWT_SECRET_AT=

# db
DATABASE_URL="postgresql://***********************************.neon.tech/neondb?sslmode=require&channel_binding=require"
```

### Authentication flow

When receiving error status [401] with code [token_expired], the system will automatically request a new access-token `token`
using the refresh-token `session` ~~or necessary credentials~~, and retry the failed operation with the updated token.

#### Token System

| Key       | Type          | Storage                 | Lifetime   | Purpose           |
|-----------|---------------|-------------------------|------------|-------------------|
| `token`   | Access-token  | Memory/State            | 15 minutes | API authorization |
| `session` | Refresh-token | Secure HTTP-only cookie | 7 days     | Token renewal     |

#### Error Code

```
error.response.status = 401
error.response.data.error.code = api_key_expired
```
