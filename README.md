# IRON FITNESS — Gym Management System

A polished, high-performance, and responsive frontend prototype for **IRON FITNESS**, designed for gym owners and administrators. Built with React 18, Vite, TypeScript, Tailwind CSS, Zustand, and LocalStorage persistence.

Initially built as a client-side prototype ready for deployment to Vercel, architected to transition into an offline desktop application with local database and USB fingerprint scanner integration.

---

## ⚡ Tech Stack

- **Core Framework:** React 18, Vite, TypeScript (Strict Mode)
- **Styling & UI:** Tailwind CSS, Lucide React icons, Sonner toast notifications
- **Charts:** Recharts (Monthly check-in volume bar charts)
- **Routing:** React Router DOM (Single-Page App routing with Vercel rewrites)
- **Forms & Validation:** React Hook Form + Zod
- **State Management:** Zustand with LocalStorage persistence middleware
- **Date Handling:** date-fns

---

## 🌟 Key Features

### 1. Navigation Architecture
- **Strict 3-Section Navigation:** Only **Dashboard**, **Members**, and **Settings** in the main sidebar.
- Attendance, payments, renewals, and history are organized inside individual member profile tabs.

### 2. Live Dashboard
- **Real-Time Statistics Cards:**
  - Total Members
  - Active Members
  - Expired Members
  - Today's Check-ins
- **Recent Registrations:** Displays latest member registrations, photos, and status.
- **Today's Attendance Feed:** Chronological check-in activity for the current day.
- **Expiring Soon Alert Widget:** Tracks members whose memberships expire within the next 7 days with countdown badges.

### 3. Members Directory & Registration
- **Instant Search:** Search in real time by Member Name, Phone Number, or Member ID (`IF-0101`).
- **Data Table:** Displays photo, ID, name, phone, membership plan, expiry date, status badges (Green = Active, Red = Expired), and actions.
- **Add Member Dialog:**
  - Auto-generated member code (`IF-XXXX`).
  - Indian mobile number validation.
  - Image upload with automatic client-side compression to prevent LocalStorage quota exhaustion.
  - Automatic expiry date calculation.
  - Automatic creation of initial membership and payment records.
- **Edit & Delete:** In-place member editing and safe delete confirmation dialog.

### 4. Member Profile & Attendance Tracking
- **Header:** Photograph, name, member code, phone number, joining date, status badge, and quick action buttons.
- **Three Tabs:**
  1. **Overview:** Personal information and current membership summary.
  2. **Attendance:**
     - **GitHub Contribution-Style Monthly Calendar:** Aligns with weekdays, month navigation.
     - **Color Rules:** Green = Attended, Grey = Missed working day, Red = Sunday / Gym Holiday.
     - **Minimal Hover Tooltip:** Displays strictly `Check-in: hh:mm A` (supports multiple check-ins per day).
     - **Sunday Exclusion Logic:** Sundays/holidays do not count as missed days, do not lower attendance rate, and do not break consecutive streaks.
     - **Key Metrics:** Total Check-ins, Days Attended, Attendance Rate %, and Current Streak.
     - **Monthly Check-in Comparison Chart:** Recharts bar chart tracking total visits across months.
  3. **Membership & Payments:**
     - **Current Membership Card:** Details current plan, expiry, and remaining days.
     - **Smart Renewal Logic:** If membership is active, renewal extends from current expiry date; if expired, renewal starts from chosen payment date.
     - **Payment History Table:** Chronological record of all payments (UPI, Cash, Card, Bank Transfer).
     - **Printable Payment Receipt:** Clean modal with print stylesheet.

### 5. Biometric Fingerprint Check-in Simulation
- Accessible directly from the member profile.
- Simulates hardware fingerprint reader latency and records instantaneous check-in with the current timestamp.
- Dynamically updates dashboard stats, today's attendance feed, member attendance calendar, and monthly chart.

### 6. Settings & Customization
- **Gym Details:** Gym Name, Contact Phone, and Address.
- **Membership Plan Management:** Add new plans, edit prices/durations, and toggle active/inactive status.
- **Working Days Configuration:** Toggle any weekday as a gym holiday (Sunday is holiday by default). Attendance calendars and streak calculations update immediately.
- **Reset Demo Data:** One-click button to reset the prototype to the fresh demo dataset with 15 Indian demo members.

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or pnpm

### Installation
```bash
# Clone or navigate to the repository
cd "GYM Management"

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`.

### Production Build
```bash
# Check TypeScript and compile production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## ☁️ Vercel Deployment

The application is pre-configured for seamless Vercel deployment:

1. Push your repository to GitHub, GitLab, or Bitbucket.
2. In the [Vercel Dashboard](https://vercel.com), click **Add New > Project** and import the repository.
3. Vercel will automatically detect:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. The included `vercel.json` ensures client-side SPA routing works seamlessly when refreshing nested routes:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/"
    }
  ]
}
```
5. Click **Deploy**.

---

## 📌 Known Limitations of the Prototype
- **Storage Scope:** Data is persisted in browser LocalStorage; data does not synchronize across multiple separate devices or browsers.
- **Fingerprint Reader:** Biometric hardware scanner is simulated via UI interaction as physical USB SDKs require a native desktop runtime (e.g., Electron / Tauri).
- **Payment Gateway:** Manual payment status logging only (no live Razorpay/Stripe API keys required for this prototype).
