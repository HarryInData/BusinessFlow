<p align="center">
  <h1 align="center">🚀 BusinessFlow</h1>
  <p align="center">
    <strong>The All-in-One Business Management Platform for Indian MSMEs</strong>
  </p>
  <p align="center">
    Manage leads, customers, quotations, GST invoices, payments & tasks — all from a single, beautiful dashboard.
  </p>
  <p align="center">
    <a href="#features">Features</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#ai-agents">AI Agents</a> •
    <a href="#contributing">Contributing</a>
  </p>
</p>

---

## ✨ Overview

**BusinessFlow** is a modern, full-stack business operating system designed specifically for Indian small and medium businesses. It replaces the chaos of spreadsheets, disconnected apps, and manual bookkeeping with a single, elegant platform that handles your entire business workflow — from the first lead to the final payment.

Built with **Next.js 15**, **React 19**, and **Firebase**, it delivers a blazing-fast, real-time experience with a premium dark-mode UI, interactive analytics dashboards, and GST-compliant invoicing out of the box.

---

## 🎯 Features

### Lead Management
- Capture leads from multiple sources (website, referrals, social media, walk-ins, cold calls)
- Track lead lifecycle: `New → Contacted → Interested → Follow Up → Quotation Required → Converted`
- Set follow-up dates and attach notes
- One-click conversion from lead to customer

### Customer CRM
- Centralized customer database with contact details, GSTIN, and address
- Track total revenue and outstanding balance per customer
- Full history of quotations, invoices, and payments per customer
- Seamless lead-to-customer conversion flow

### Quotations
- Create professional quotations with multi-line items
- Auto-calculate subtotals, GST tax amounts, and grand totals
- Quotation lifecycle management: `Draft → Sent → Accepted / Rejected / Expired`
- One-click conversion from quotation to invoice
- Share quotations via WhatsApp with pre-formatted messages

### GST-Compliant Invoicing
- Generate GST invoices with proper GSTIN handling
- Support for multiple tax rates per line item
- Auto-incrementing invoice numbers with configurable prefixes
- Track payment status: `Draft → Sent → Partially Paid → Paid → Overdue → Cancelled`
- Download invoices as PDF using `@react-pdf/renderer`

### Payment Tracking
- Record payments against invoices (Cash, Bank Transfer, UPI, Cheque, Credit Card)
- Automatic balance calculation and invoice status updates
- Payment reference tracking and notes
- Send payment reminders via WhatsApp

### Task Management
- Create and prioritize tasks: `Low → Medium → High → Urgent`
- Categorize tasks: Call Customer, Send Quote, Payment Reminder, Site Visit, Follow Up
- Link tasks to leads, customers, quotations, or invoices
- Track completion with timestamps

### Analytics Dashboard
- **Revenue Trend** — Area chart showing monthly revenue
- **Leads by Status** — Bar chart of your sales funnel
- **Collection Trend** — Line chart comparing collected vs. pending amounts
- **Payment Distribution** — Donut chart of payment status breakdown
- 7 KPI metric cards with real-time data
- Recent activity feed with quick action shortcuts

### WhatsApp Integration
- Share quotations, invoices, and payment reminders via WhatsApp
- Pre-formatted professional messages with `wa.me` deep links
- Auto-format Indian phone numbers with country code

### Business Settings
- Configure business profile (name, address, GSTIN, PAN)
- Bank account details for invoices (account number, IFSC, branch)
- UPI ID configuration
- Customizable quotation/invoice number prefixes
- Default terms & conditions
- INR (₹) currency with Indian number formatting

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router) |
| **UI Library** | [React 19](https://react.dev/) |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) |
| **Backend / DB** | [Firebase](https://firebase.google.com/) (Auth, Firestore, Storage) |
| **Charts** | [Recharts 2](https://recharts.org/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **PDF Generation** | [@react-pdf/renderer](https://react-pdf.org/) |
| **Styling** | Vanilla CSS with custom design system (dark mode) |
| **Auth** | Firebase Authentication (Email/Password + Google OAuth) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- A **Firebase** project with Firestore, Authentication, and Storage enabled

### 1. Clone the repository

```bash
git clone https://github.com/HarryInData/BusinessFlow.git
cd BusinessFlow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Firebase

Create a `.env.local` file in the project root (use `.env.local.example` as a template):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

> 💡 Get these values from your [Firebase Console](https://console.firebase.google.com) → Project Settings → General → Your Apps → Firebase SDK snippet → Config

### 4. Enable Firebase services

In your Firebase Console:
1. **Authentication** → Enable Email/Password and Google sign-in providers
2. **Firestore Database** → Create database in production mode
3. **Storage** → Set up Cloud Storage

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build for production

```bash
npm run build
npm run start
```

---

## 🏗️ Architecture

```
BusinessFlow/
├── agents/                    # AI Agent definitions (9 specialized agents)
│   ├── master_orchestrator.md # Central routing & orchestration brain
│   ├── lead_agent.md          # Lead capture & qualification
│   ├── crm_agent.md           # Customer relationship management
│   ├── quotation_agent.md     # Quotation generation & tracking
│   ├── invoice_gst_agent.md   # GST invoice generation
│   ├── payment_agent.md       # Payment processing & reminders
│   ├── analytics_agent.md     # Business intelligence & reporting
│   ├── business_advisor_agent.md  # Strategic business advice
│   └── support_agent.md       # Customer support & ticketing
│
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── (auth)/            # Login & Signup pages
│   │   └── (dashboard)/       # Protected dashboard pages
│   │       ├── dashboard/     # Analytics overview
│   │       ├── leads/         # Lead management
│   │       ├── customers/     # Customer CRM
│   │       ├── quotations/    # Quotation CRUD
│   │       ├── invoices/      # Invoice CRUD + PDF
│   │       ├── payments/      # Payment tracking
│   │       ├── tasks/         # Task management
│   │       └── settings/      # Business profile config
│   │
│   ├── components/            # Reusable UI components
│   │   ├── Header.tsx         # Top navigation bar
│   │   ├── Sidebar.tsx        # Side navigation menu
│   │   ├── InvoicePDF.tsx     # PDF template for invoices
│   │   ├── InvoiceDownloadButton.tsx
│   │   └── ui/Toast.tsx       # Toast notification system
│   │
│   ├── contexts/              # React Context providers
│   │   ├── AuthContext.tsx     # Firebase auth state management
│   │   └── ToastContext.tsx    # App-wide toast notifications
│   │
│   ├── hooks/                 # Custom React hooks (Firestore CRUD)
│   │   ├── useCustomers.ts
│   │   ├── useDashboardMetrics.ts
│   │   ├── useInvoices.ts
│   │   ├── useLeads.ts
│   │   ├── usePayments.ts
│   │   ├── useQuotations.ts
│   │   └── useTasks.ts
│   │
│   ├── lib/                   # Core utilities
│   │   ├── firebase.ts        # Firebase initialization
│   │   ├── firestore.ts       # Firestore CRUD helpers
│   │   └── whatsapp.ts        # WhatsApp sharing utilities
│   │
│   ├── styles/
│   │   └── globals.css        # Design system & global styles
│   │
│   └── types/
│       └── index.ts           # TypeScript type definitions
│
├── .env.local.example         # Environment variable template
├── next.config.ts             # Next.js configuration
├── tsconfig.json              # TypeScript configuration
└── package.json
```

### Design Patterns

- **App Router** — Leverages Next.js 15 file-based routing with route groups for auth vs. dashboard layouts
- **Custom Hooks** — All Firestore operations are encapsulated in dedicated hooks (`useLeads`, `useInvoices`, etc.) with real-time subscriptions
- **Context Providers** — Auth state and toast notifications managed via React Context for clean prop-free access
- **Type-Safe Models** — Every entity (Lead, Customer, Invoice, etc.) is fully typed with TypeScript enums and interfaces

---

## 🤖 AI Agents

BusinessFlow includes a comprehensive **multi-agent architecture** with 9 specialized AI agents designed to automate business operations through natural language:

| Agent | Purpose |
|---|---|
| **Master Orchestrator** | Central brain — parses intent, routes tasks, aggregates responses |
| **Lead Agent** | Automated lead capture, scoring, qualification, and nurturing |
| **CRM Agent** | Customer lifecycle management and relationship insights |
| **Quotation Agent** | Generate, customize, and track quotations via natural language |
| **Invoice & GST Agent** | GST-compliant invoice generation with tax calculations |
| **Payment Agent** | Payment recording, reconciliation, and automated reminders |
| **Analytics Agent** | Revenue analysis, trend forecasting, and business intelligence |
| **Business Advisor** | Strategic recommendations based on operational data |
| **Support Agent** | Customer complaint tracking and resolution workflows |

> 📝 Agent definitions are stored in the `/agents` directory as structured markdown specifications ready for LLM integration.

---

## 🇮🇳 Built for India

- **GST Compliance** — GSTIN validation, tax-inclusive/exclusive calculations, B2B invoice format
- **INR Currency** — Indian Rupee (₹) with `en-IN` locale number formatting (e.g., ₹1,42,000)
- **UPI Payments** — UPI ID configuration for payment collection
- **WhatsApp First** — Business communication via WhatsApp deep links (most popular business messenger in India)
- **Indian Phone Numbers** — Auto-detection and formatting with +91 country code

---

## 📜 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Create optimized production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint for code quality checks |

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** your feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Guidelines
- Follow the existing code style and TypeScript conventions
- Write descriptive commit messages
- Update types in `src/types/index.ts` for any new data models
- Add custom hooks for new Firestore collections

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgements

- [Next.js](https://nextjs.org/) — The React framework for production
- [Firebase](https://firebase.google.com/) — Backend-as-a-Service platform
- [Recharts](https://recharts.org/) — Composable charting library for React
- [Lucide](https://lucide.dev/) — Beautiful & consistent icon toolkit
- [React PDF](https://react-pdf.org/) — PDF generation for React

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/HarryInData">HarryInData</a>
</p>
