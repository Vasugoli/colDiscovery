# ColDiscovery — College Discovery Platform

ColDiscovery is a premium, high-end educational search, filter, and comparison platform built for Indian students. It allows users to search, filter, bookmark, and compare over 50+ colleges across India using placement records, fee estimations, and academic ratings.

---

##  Visual Aesthetics & Design System

The platform features a clean, minimal editorial design direction crafted for desktop, tablet, and mobile breakpoints:
* **Ambient Background glows**: Moving, blurred, aurora-like gradient blobs floating in the root layout background.
* **Glassmorphic Interfaces**: Frosted glass panels (`backdrop-blur`, translucent border accents, subtle box-shadow boundaries) utilized across navigation menus, listing filters, stats cards, and action panels.
* **Micro-interactions**: Transition-aware buttons, card image zoom transforms, and heart bookmark scale shifts.
* **Resilient Image Handling**: Automated image-load error state fallbacks that replace broken remote links with an accented gradient card and an animated Landmark icon.

---

##  Key Features

1. **Granular Search & Filters**: Search by keyword or narrow down results by State, College Type (Government, Private, Deemed), Minimum Rating, and Maximum Fees.
2. **Comparison Matrix**: Compare up to 3 colleges side-by-side on details like UG/PG fees, rating, average packages, highest packages, courses, and top hiring companies.
3. **Personalized Shortlists**: Save favorite colleges into a persistent personal bookmarks dashboard (requires authentication).

---

## 🏗️ System Architecture

The application is structured as a full-stack Next.js App Router project:

```mermaid
graph TD
    subgraph Client ["Client (React 19 / Next.js)"]
        UI["UI Components (Page, Card, Filter)"]
        RQ["React Query (Fetch, Cache & Mutation State)"]
        ZS["Zustand (Compare Store)"]
        NA_C["NextAuth Client Context"]
    end

    subgraph Server ["Server (Next.js App Router Backend)"]
        MW["Middleware (Saved Pages Guard)"]
        API_C["Colleges API (/api/colleges)"]
        API_S["Saved API (/api/saved)"]
        NA_S["NextAuth (Credentials Provider)"]
        BC["Bcrypt.js (Password Decryption Checks)"]
    end

    subgraph Database ["Database Layer"]
        PR["Prisma ORM Client"]
        PG["PostgreSQL Database"]
    end

    UI --> ZS
    UI --> RQ
    RQ --> API_C
    RQ --> API_S
    UI --> NA_C
    NA_C --> NA_S
    API_S --> MW
    MW --> PR
    API_C --> PR
    API_S --> PR
    NA_S --> BC
    BC --> PR
    PR --> PG
```

### Architectural Highlights
1. **Query & Cache Layer**: TanStack React Query handles server state synchronization, automatically managing query key caching and triggering invalidations.
2. **Client State Isolation**: Zustand handles transient client comparison states dynamically without requiring page-level refetches.
3. **Database Adapter Pooling**: Prisma Client connects via a pg Pool adapter to securely reuse and limit database connections.

---

##  Technology Stack

* **Frontend Framework**: [Next.js v16.2](https://nextjs.org) (Turbopack, App Router structure)
* **Styling Layer**: [Tailwind CSS v4](https://tailwindcss.com) (CSS-first configurations)
* **Database & ORM**: [Prisma ORM](https://www.prisma.io) with PostgreSQL and PG-Pool adapter
* **State Management**: [Zustand](https://github.com/pmndrs/zustand) (for floating compare drawer logic)
* **Data Fetching & Cache**: [TanStack React Query v5](https://tanstack.com/query)
* **User Authentication**: [NextAuth.js v5](https://next-auth.js.org) (Credentials Provider)
* **Icons Library**: [Lucide React](https://lucide.dev)

---

## ⚙️ Getting Started

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org) (v18+ recommended) and a running [PostgreSQL](https://www.postgresql.org) database instance.

### 2. Environment Setup
Create a `.env` file in the root directory and configure the database connection and auth secrets:

```env
# PostgreSQL connection URL (Neon or local server)
DATABASE_URL="postgresql://username:password@localhost:5432/college_discovery?schema=public"

# NextAuth configurations
AUTH_SECRET="your-32-byte-secret-hash-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Push Database Schema
Push the Prisma schemas directly to your target PostgreSQL database:
```bash
npx prisma db push
```

### 5. Seed Mock Data
Run the database seed script to populate 50 mock colleges with placement parameters and create a test user:
```bash
npm run seed
```

### 6. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on your browser to view the application.

---

##  Seed / Test Credentials

You can sign in to test the personalized saving and bookmarks features using these pre-seeded credentials:

* **Email**: `test@example.com`
* **Password**: `password123`
