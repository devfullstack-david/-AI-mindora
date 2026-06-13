# Mindora 🧠

**Mindora** is an interactive platform for riddle games, logical reasoning challenges, and problem-solving puzzles. Users can create new challenges using a rich text editor (Tiptap), solve challenges created by other users, and review/grade answers submitted to their own games.

This project is structured as a modern high-performance monorepo using **Turborepo** and **pnpm**.

---

## 🏗️ Monorepo Architecture

The project is divided into sub-applications (`apps`) and shared packages (`packages`):

```text
├── apps/
│   ├── api/            # Main API (Express.js, Knex, PostgreSQL)
│   ├── auth/           # Dedicated Auth Service (JWT, Bcrypt)
│   └── web/            # SPA Frontend (Vue 3, Vite, Vuetify 3, Pinia)
├── packages/
│   ├── types/          # Shared TypeScript type definitions
│   ├── utils/          # Shared helper functions
│   └── eslint-config/   # Shared ESLint configuration rules
├── Fases/              # Documentation covering project phases
└── docker-compose.yml  # PostgreSQL database configuration
```

---

## 🚀 Technologies Used

### Frontend (`apps/web`)
* **Vue 3** (Composition API, `<script setup>`)
* **Vite** (Ultra-fast build toolchain)
* **Vuetify 3** (Premium Material Design component library)
* **Pinia** (Reactive state management)
* **Vue Router** (SPA routing)
* **Vue I18n** (Internationalization support - English and Portuguese)
* **Tiptap** (Rich text editor for challenge creation)

### Backend (`apps/api` & `apps/auth`)
* **Node.js** with **TypeScript**
* **Express.js** (Fast HTTP framework)
* **Knex.js** (SQL query builder & migrations manager)
* **PostgreSQL** (Robust relational database)
* **Bcrypt** (Secure password hashing)
* **JWT** (Token-based authentication with Refresh Tokens)
* **Multer** (Multipart uploads & local storage of profile pictures)
* **Zod** (Strict schema validation for API payloads)

### Tooling & Monorepo
* **pnpm Workspaces** (Efficient dependency management)
* **Turborepo** (Task orchestrator and build caching)
* **Vitest** (Fast unit & integration testing framework)
* **Docker Compose** (PostgreSQL containerization)

---

## 🌟 Core Features

* **Secure Authentication**: Full login, signup, and refresh token flow backed by JWTs, featuring Express rate-limiting.
* **Challenges Board (Games)**:
  * Public directory showcasing all published puzzles.
  * Categories/themes filter (Math, Logical Reasoning, Sciences, Languages, Humanities, Others).
  * Game status tracking (In Progress and Completed).
* **Game Creation**: Advanced creation tools featuring a Tiptap rich text editor. Creators can define the title, goals, cover image, sequential clues, and the detailed problem description.
* **Resolution & Feedback**:
  * Players write and submit their solution answers.
  * Challenges go into the creator's **Pending Review** queue.
  * Creators mark the answers as Correct or Incorrect and provide custom feedback notes.
* **User Profiles**:
  * Dynamic localization switching (Portuguese / English).
  * Interactive avatar upload (stored locally on the backend inside `public/profile`).

---

## ⚙️ Getting Started

### Prerequisites
* **Node.js** >= 20.0.0
* **pnpm** >= 9.0.0
* **Docker** & **Docker Compose**

### 1. Install Dependencies
Run the installation command in the project root:
```bash
pnpm install
```

### 2. Configure Environment Variables
Create `.env` files in the corresponding directories using the configurations below:

* In `apps/api/.env`:
  ```env
  PORT=8021
  DATABASE_URL=postgresql://mindora:DeanW!nch3st3r@localhost:5432/mindora_db
  JWT_SECRET=your_jwt_secret_key
  JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
  AUTH_SERVICE_URL=http://localhost:8000
  ```

* In `apps/auth/.env`:
  ```env
  PORT=8000
  DATABASE_URL=postgresql://mindora:DeanW!nch3st3r@localhost:5432/mindora_db
  JWT_SECRET=your_jwt_secret_key
  JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
  JWT_EXPIRES_IN=15m
  JWT_REFRESH_EXPIRES_IN=7d
  ```

* In `apps/web/.env`:
  ```env
  VITE_API_URL=http://localhost:8021
  VITE_DEFAULT_LOCALE=pt-BR
  VITE_FALLBACK_LOCALE=pt-BR
  ```

### 3. Start the Database (PostgreSQL)
Launch the PostgreSQL database container from the root directory:
```bash
docker-compose up -d
```

### 4. Run Database Migrations
Run the migrations to set up database schemas in both the API and Auth Service:
```bash
# Run migrations for the main API
pnpm --filter @mindora/api migrate
```

### 5. Start Development Servers
Run the dev task to spin up all applications (`api`, `auth`, `web`) simultaneously:
```bash
pnpm dev
```
By default, the apps will be running at:
* **Frontend**: `http://localhost:5173`
* **Main API**: `http://localhost:8021`
* **Auth Service**: `http://localhost:8000`

---

## 🛠️ Monorepo Task Scripts

Turborepo automates tasks from the workspace root:

* **Start dev servers**: `pnpm dev`
* **Build all packages**: `pnpm build`
* **Run test suites**: `pnpm test`
* **Run code linters**: `pnpm lint`
* **Format source files**: `pnpm format`

---

## 📖 Development Phase Guides

For a detailed walkthrough of how this project was designed step-by-step, check out the documentation folders:
1. [Phase 1: Infrastructure](file:///C:/Users/PCHome/Desktop/Dev/Projetos/Mindora/Fases/mindora-fase1-infraestrutura.md)
2. [Phase 2: Database](file:///C:/Users/PCHome/Desktop/Dev/Projetos/Mindora/Fases/mindora-fase2-banco.md)
3. [Phase 3: Authentication](file:///C:/Users/PCHome/Desktop/Dev/Projetos/Mindora/Fases/mindora-fase3-auth.md)
4. [Phase 4: Main API](file:///C:/Users/PCHome/Desktop/Dev/Projetos/Mindora/Fases/mindora-fase4-api.md)
5. [Phase 5: Base Frontend](file:///C:/Users/PCHome/Desktop/Dev/Projetos/Mindora/Fases/mindora-fase5-frontend-base.md)
6. [Phase 6: Views & Workflows](file:///C:/Users/PCHome/Desktop/Dev/Projetos/Mindora/Fases/mindora-fase6-views.md)
