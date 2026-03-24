# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps, generate Prisma client, run migrations
npm run dev          # Start dev server with turbopack (http://localhost:3000)
npm run build        # Production build
npm run lint         # ESLint
npm test             # Run all tests (Vitest, watch mode)
npm test -- --run    # Run tests once (no watch)
npx prisma studio    # Browse database
npm run db:reset     # Reset database (destructive)
```

`NODE_OPTIONS='--require ./node-compat.cjs'` is required for all Next.js commands and is already included in the npm scripts.

## Environment

`.env` only needs `ANTHROPIC_API_KEY`. If omitted, the app falls back to a `MockLanguageModel` that returns static component examples (Counter, ContactForm, Card). The app is fully functional without the key.

## Architecture

UIGen is a Next.js 15 App Router app where users describe React components in chat and Claude generates them in real-time using a **virtual file system** (no disk I/O). Files live in memory and are serialized to SQLite on completion.

### Key Data Flow

1. User sends message → `ChatProvider` (`chat-context.tsx`) calls `/api/chat`
2. `/api/chat/route.ts` streams Claude responses using Vercel AI SDK, providing two tools:
   - `str_replace_editor`: create/view/str_replace/insert files in the VFS
   - `file_manager`: rename/delete files
3. Tool calls bubble back to `FileSystemProvider` (`file-system-context.tsx`) which updates in-memory state
4. `PreviewFrame` renders the VFS contents live in an iframe via JSX transform
5. On stream completion, project state (messages + VFS) is serialized to the `Project.data` and `Project.messages` DB columns

### Core Abstractions

- **Virtual File System** (`src/lib/file-system.ts`): In-memory tree. Key methods: `createFile`, `deleteFile`, `renameFile`, `viewFile`, `replaceInFile`, `insertInFile`, `serialize`/`deserializeFromNodes`.
- **LLM Provider** (`src/lib/provider.ts`): Wraps `claude-haiku-4-5` via `@ai-sdk/anthropic`. Falls back to `MockLanguageModel` when no API key.
- **System Prompt** (`src/lib/prompts/generation.tsx`): Instructs Claude to write React + Tailwind components, always use `/App.jsx` as entry point, and use `@/` import aliases.
- **JSX Transform** (`src/lib/transform/jsx-transformer.ts`): Transforms JSX for browser execution in the preview iframe.

### Authentication

JWT-based, stored in httpOnly cookies. Server actions in `src/actions/index.ts` handle `signUp`, `signIn`, `signOut`, `getUser`. Anonymous users can use the app without an account; their work is tracked in localStorage via `anon-work-tracker.ts`.

### Database

Prisma with SQLite (`prisma/dev.db`). Two models: `User` and `Project`. `Project.data` stores serialized VFS state as JSON string; `Project.messages` stores serialized chat history as JSON string.

### Path Aliases

`@/*` maps to `src/*` throughout the codebase.
