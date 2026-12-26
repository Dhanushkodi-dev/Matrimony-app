# 💍 Kalyanam / Matrimony Web Application

A full-stack Indian Matrimony and Matchmaking platform built with **NestJS**, **MongoDB Atlas**, **React 19**, **TypeScript**, and **Tailwind CSS**. 

Initially tailored for the **Hindu (Maravar community)** with culturally-rich profile attributes (caste, sub-caste, gotra, horoscope, family values, and partner preferences), built with an extensible architecture to support all Indian communities.

---

## 🌟 Key Highlights & Features

### 1. 🔐 Robust Authentication & Security
- **JWT & Password Security:** Secure user registration (`/api/auth/register`) and login (`/api/auth/login`) with Bcrypt password hashing and JWT Bearer tokens.
- **OTP Verification Flow:** Phone OTP verification logging and validation (`/api/auth/send-otp` & `/api/auth/verify-otp`).
- **Guards & Middleware:**
  - `JwtAuthGuard`: Validates JWT tokens and injects authenticated user context.
  - `OptionalJwtGuard`: Permissive guard allowing public and logged-in browsing.
  - `AdminGuard`: Restricts administrative routes to admin role.
  - `PremiumGuard`: Gated features for users with active subscription expiry.
  - Global Rate Limiting with `ThrottlerGuard` (100 req / 15 mins per IP).
  - Security headers via `Helmet` and structured HTTP request logging.

### 2. 📊 Smart Profile Completeness Engine
Calculates dynamic profile completion scores (`0–100%`) using a 6-factor weighted algorithm via `GET /api/profiles/completion-tips`:
- **Basic Info (20%):** Name, date of birth, gender, religion, caste, mother tongue.
- **Education & Career (20%):** Degree, occupation, annual income.
- **Family Details (15%):** Father's name, mother's name, family type, siblings.
- **Photos (20%):** Uploaded profile picture.
- **About Me (10%):** Bio (minimum 50 characters).
- **Partner Preferences (15%):** Age, height, education, and location criteria.
- Returns contextual, Indian-friendly matchmaking recommendations to guide users to 100% completeness.

### 3. 🔍 Community Matchmaking & Search
- Filter profiles by religion, caste (`Maravar`), age range, height range, education, annual income, and location.
- Live database queries with MongoDB regex search and URL query parameter synchronization.
- Pre-seeded with verified Hindu - Maravar community profiles.

### 4. 🎨 Modern & Responsive UI / UX
- **Traditional yet Modern Color Palette:**
  - **Primary:** Deep Traditional Red (`#B22222`)
  - **Secondary:** Auspicious Golden (`#DAA520`)
  - **Accent:** Soft Cream (`#FFF8DC`)
  - **Dark:** Slate Navy (`#2C3E50`)
- **Interactive Components:**
  - `Navbar`: Responsive navigation with notifications, badges, and user avatar dropdown.
  - `ProfileCard`: Blurred photo privacy for free users, match score badge, interest and shortlist buttons with Framer Motion hover effects.
  - `FilterSidebar`: Collapsible search filters with sliders and checkboxes.
  - `OTPInput`: 6-digit individual input boxes with auto-advance and paste support.
  - `ProfileCompletionBar`: Animated progress bar with actionable missing-field checklist.
  - `PremiumBadge`: Visual tier badges (Free, Silver, Gold, Platinum).

---

## 🏗️ Architecture & Tech Stack

```
matrimony-app/
├── matrimony-backend/        # NestJS REST API Server
│   ├── src/
│   │   ├── auth/            # Auth module, JWT strategies, DTOs, guards, OTP
│   │   ├── users/           # User schema and management
│   │   ├── profiles/        # Profile schema, search, completeness engine
│   │   ├── interests/       # Express interest schema & workflows
│   │   ├── matches/         # Mutual match records
│   │   ├── messages/        # In-app messaging & chat schema
│   │   ├── notifications/   # Real-time event notifications
│   │   └── payments/        # Membership subscription plans
│   └── .env.example         # Environment variables template
│
└── matrimony-frontend/       # React 19 Client SPA
    ├── src/
    │   ├── components/      # Reusable UI components (ProfileCard, FilterSidebar, etc.)
    │   ├── pages/           # Pages (Home, Login, Search, Dashboard, Onboarding, Profile)
    │   ├── services/        # Axios API client & backend service layer
    │   ├── store/           # Zustand state management (useAuthStore)
    │   └── types/           # TypeScript interfaces & domain models
    └── tailwind.config.js   # Tailored community color scheme
```

### Technologies

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Framer Motion, Zustand, Axios, React Hook Form |
| **Backend** | NestJS, TypeScript, Mongoose, Passport JWT, Bcrypt, Class-Validator, Throttler, Helmet, Morgan |
| **Database** | MongoDB Atlas (8 Collections: `users`, `profiles`, `interests`, `matches`, `subscriptions`, `messages`, `notifications`, `otplogs`) |

---

## 🗄️ Database Schemas (MongoDB Atlas)

1. **User:** `phone` (unique), `email`, `passwordHash`, `role` (`user` / `admin`), `isVerified`, `isPremium`, `premiumExpiry`, `isActive`, `isBlocked`, timestamps.
2. **Profile:** `userId`, `profileFor`, `fullName`, `dateOfBirth`, `gender`, `religion`, `caste`, `subCaste`, `gotra`, `motherTongue`, `maritalStatus`, `height`, `weight`, `education`, `occupation`, `annualIncome`, family details, `photos`, `horoscopeDetails`, `aboutMe`, `partnerPreferences`.
3. **Interest:** `fromUser`, `toUser`, `status` (`pending` / `accepted` / `rejected`), `message`, timestamps.
4. **Match:** `user1`, `user2`, `matchedAt`, `isActive`.
5. **Message:** `matchId`, `senderId`, `receiverId`, `content`, `type`, `isRead`, timestamps.
6. **Subscription:** `userId`, `plan` (`free`, `silver`, `gold`, `platinum`), `startDate`, `endDate`, `features`, `paymentId`.
7. **Notification:** `userId`, `type`, `content`, `relatedUser`, `isRead`.
8. **OtpLog:** `phone`, `otp`, `expiresAt`, `attempts`, `isUsed`.

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or v20+)
- [Git](https://git-scm.com/)
- [MongoDB Atlas](https://www.mongodb.com/atlas) cluster connection string

---

### 1. Backend Setup

```bash
cd matrimony-backend

# Install dependencies (use legacy-peer-deps for NestJS 12 / Throttler compatibility)
npm install --legacy-peer-deps

# Create environment configuration from template
cp .env.example .env
```

Configure your database connection and secrets inside `.env` (refer to `.env.example` for required environment variable names).

**Run Backend:**
```bash
# Start development server
npm run start:dev
```
The backend will run on `http://localhost:5000` with global prefix `/api`.

---

### 2. Frontend Setup

```bash
cd ../matrimony-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
The frontend will start at `http://localhost:5173`.

---

## 🔑 Default Test Credentials

The backend automatically seeds demo users on startup if not already present:

| Account Type | Email / Identifier | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Demo Candidate** | `demo@matrimony.com` *(or +919876543210)* | `demo123` | Verified User & Gold Member |
| **Admin Portal** | `admin@matrimony.com` *(or +919999900001)* | `admin123` | Administrator |

---

## 📡 REST API Reference

All backend API routes are prefixed with `/api`.

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user with phone, password, and optional email | No |
| `POST` | `/api/auth/login` | Login with email/phone and password; returns JWT token | No |
| `POST` | `/api/auth/send-otp` | Generate and dispatch verification OTP to phone | No |
| `POST` | `/api/auth/verify-otp` | Validate 6-digit OTP and login user | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile & role | Yes (Bearer) |

### Profiles (`/api/profiles`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/profiles` | Search profiles (filters: `religion`, `caste`, `minAge`, `maxAge`, `city`, `q`) | No |
| `GET` | `/api/profiles/completion-tips` | Get 6-tier profile score breakdown and improvement tips | Yes (Bearer) |
| `GET` | `/api/profiles/me` | Get logged-in user's profile | Yes (Bearer) |
| `POST` | `/api/profiles` | Create or update logged-in user's profile | Yes (Bearer) |
| `GET` | `/api/profiles/:id` | Get specific candidate profile by ID | No |

---

## 🧪 Testing & Verification

```bash
# Backend build verification
cd matrimony-backend
npm run build

# Frontend build verification
cd ../matrimony-frontend
npm run build
```

---

## 📜 License
This project is licensed under the MIT License.