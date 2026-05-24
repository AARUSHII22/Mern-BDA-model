# BDA Team Management System

[![MongoDB](https://img.shields.io/badge/MongoDB-%2347A248.svg?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-%23000000.svg?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-%2320232a.svg?style=flat-square&logo=react&logoColor=%2361DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-%2343853D.svg?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-%2306B6D4.svg?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-%23646CFF.svg?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)

A professional MERN Stack Business Development Associate (BDA) Team Management System designed as a technical assessment for a MERN Stack Developer Intern role at a manufacturing enterprise. This application streamlines the tracking of manufacturing sales leads, deals progress, and BDA performances. It features a complete drag-and-drop sales pipeline, interactive analytics dashboards, and fine-grained team administration tools to optimize manufacturing sales pipelines.

---

## 🚀 Features

- 📋 **Lead Pipeline Kanban (Drag & Drop)**: Fully interactive board for moving manufacturing leads across stages (New, Contacted, Qualified, Proposal, Won, Lost) powered by `@dnd-kit`.
- 📊 **Dashboard Analytics**: Real-time business metrics including Total Leads, Active Deals value, Win Rate %, and conversion statistics with responsive `recharts` graphs.
- 🔑 **JWT Authentication**: Secure stateless session management with HTTP-Header token propagation and automatic session expiry handling.
- 🛡️ **Role-Based Access Control (RBAC)**: Distinct access levels for **Admin** (Full system control, reports, team management), **Manager** (Assign and review team performance), and **BDA** (Personal lead and deal pipeline tracking).
- 👥 **Team Management**: User management panel for Admins to view, search, filter, register new team members, and toggle user active statuses.
- 📈 **Performance Reports**: Deep-dive sales and performance tracking graphs categorized by individual BDA contribution and date ranges.
- 📥 **CSV Data Export**: One-click download of filtered leads datasets for external reporting.
- 🇮🇳 **Indian Currency Formatting**: Native representation of financial deal values in Lakhs (L) and Crores (Cr) formatted according to Indian numbering standards (e.g., ₹10,00,000).
- 📱 **Responsive Design**: Polished, mobile-first responsive layout utilizing Tailwind CSS (v4) with elegant glassmorphism aesthetics.

---

## 🛠️ Tech Stack

| Technology | Purpose | Version |
| :--- | :--- | :--- |
| **MongoDB** | NoSQL Database for persistent records storage | Community Server / Atlas |
| **Express.js** | Backend API HTTP router framework | `^5.2.1` |
| **React** | Interactive component-based UI frontend rendering | `^19.2.6` |
| **Node.js** | JavaScript execution environment for backend | `v18+` / `v20+` |
| **Vite** | Fast frontend building and packaging tool | `^8.0.12` |
| **Tailwind CSS** | Utility-first responsive styling framework (v4) | `^4.3.0` |
| **Mongoose** | MongoDB Object Document Modeling (ODM) | `^9.6.2` |
| **Dnd-kit** | Modular drag-and-drop Kanban implementation | `^6.3.1` (Core) |
| **Recharts** | Interactive SVG-rendered statistical charts | `^3.8.1` |
| **TanStack Table** | Headless tables framework for sorting and pagination | `^8.21.3` |

---

## 📸 Screenshots

| Dashboard Analytics | Kanban Pipeline Board | Performance Reports |
| :---: | :---: | :---: |
| ![Dashboard Placeholder](https://via.placeholder.com/600x400/eceff1/37474f?text=Dashboard+Analytics) | ![Kanban Board Placeholder](https://via.placeholder.com/600x400/eceff1/37474f?text=Kanban+Pipeline) | ![Reports Placeholder](https://via.placeholder.com/600x400/eceff1/37474f?text=Performance+Reports) |

---

## ⚙️ Getting Started

### Prerequisites
Make sure you have the following installed:
*   [Node.js](https://nodejs.org/) (v18.x or above)
*   [npm](https://www.npmjs.com/) (v9.x or above)
*   [MongoDB](https://www.mongodb.com/try/download/community) (Local instance or MongoDB Atlas account)

### 1. Clone the Repository
```bash
git clone https://github.com/AARUSHII22/Mern-BDA-model.git
cd Mern-BDA-model
```

### 2. Install Dependencies
Run the installation command in both folders:

**Server:**
```bash
cd server
npm install
```

**Client:**
```bash
cd ../client
npm install
```

### 3. Configure Environment Variables
Create the environment files as outlined in the [Environment Variables](#-environment-variables) section below.

### 4. Seed the Database
Populate your database with mock manufacturing sales leads, deals, and initial user accounts:
```bash
cd ../server
node seed.js
```

### 5. Run Development Servers
Start both servers in separate terminal instances:

**Terminal 1 (Backend Server):**
```bash
cd server
npm run dev
```
*(Server will start on [http://localhost:5000](http://localhost:5000))*

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
```
*(Client will start on [http://localhost:5173](http://localhost:5173))*

---

## 🔑 Environment Variables

### Backend Config (`server/.env`)

| Key | Description | Example Value |
| :--- | :--- | :--- |
| `MONGO_URI` | MongoDB Atlas / Local Connection URI | `mongodb+srv://<user>:<password>@cluster.mongodb.net/dbname` |
| `JWT_SECRET` | Secret signature key for JWT token hashing | `your_bda_jwt_secret_key_change_in_production` |
| `PORT` | Local network port the Express application binds to | `5000` |
| `CLIENT_URL` | Frontend URL allowed to bypass CORS policies | `http://localhost:5173` |

### Frontend Config (`client/.env.local`)

| Key | Description | Example Value |
| :--- | :--- | :--- |
| `VITE_API_URL` | Absolute base URL path pointing to the Express server API | `http://localhost:5000` |

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| **POST** | `/api/auth/login` | Authenticate BDA/Manager/Admin credentials and return JWT | Public |
| **GET** | `/api/auth/me` | Fetch detailed profile data for the active session | Private |
| **GET** | `/api/leads` | Retrieve leads with query filters (status, assignee, search) | Private |
| **POST** | `/api/leads` | Create a new manufacturing lead | Private |
| **PUT** | `/api/leads/:id` | Update lead properties (e.g. stage transition) | Private |
| **DELETE** | `/api/leads/:id` | Remove a lead from the system | Private |
| **GET** | `/api/deals` | Fetch financial deals and conversion statistics | Private |
| **POST** | `/api/deals` | Log a new sales deal | Private |
| **GET** | `/api/users` | List registered team members | Private |
| **POST** | `/api/users` | Create and register a new team member | Admin Only |
| **GET** | `/api/dashboard` | Fetch aggregated dashboard analytics metrics | Private |

---

## 👥 Demo Credentials

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@bda.com` | `admin123` | Full system reading, writing, reports, and BDA creation |
| **BDA (North)** | `ravi@bda.com` | `bda123` | Manage leads and deals assigned strictly to North territory |
| **BDA (South)** | `priya@bda.com` | `bda123` | Manage leads and deals assigned strictly to South territory |

---

## 📁 Project Structure

```text
Mern-BDA-model/
├── client/
│   ├── public/
│   └── src/
│       ├── api/            # Axios instance and interceptors configuration
│       ├── assets/         # Images, logos, and global SVG definitions
│       ├── components/     # Reusable UI components (Modal, ConfirmDialog, Skeletons)
│       ├── context/        # React Context wrappers (AuthContext)
│       ├── hooks/          # Custom hooks (useDebounce, useFetch)
│       ├── pages/          # Layout views (Dashboard, Leads, Pipeline, Team, Reports)
│       ├── utils/          # Shorthands (exportCSV, formatCurrency, timeAgo)
│       ├── App.jsx         # Router switches and top-level entry
│       └── index.css       # Tailwind configuration and custom utility classes
└── server/
    ├── config/             # Database connection wrappers
    ├── controllers/        # Request handling and controller business logic
    ├── middleware/         # Auth verification and database readiness guards
    ├── models/             # Mongoose schemas (User, Lead, Deal, Activity)
    ├── routes/             # REST route bindings mapping to controllers
    ├── seed.js             # Pre-configured manufacturing demo data seeder
    └── server.js           # Server initializer and main listener
```

---

## ☁️ Deployment

### Backend (Render)
1. Set up a Web Service on [Render](https://render.com/).
2. Select your repository and point the build settings to the `server/` directory.
3. Configure the **Build Command** as `npm install`.
4. Configure the **Start Command** as `node server.js`.
5. Add the environment variables from your `server/.env` file to the Render environment variables tab.

### Frontend (Vercel)
1. Add a new project on [Vercel](https://vercel.com/) and link this repository.
2. Override the root directory configuration to point to `client/`.
3. Set the **Framework Preset** to **Vite**.
4. Set the **Build Command** to `npm run build` and **Output Directory** to `dist`.
5. Add `VITE_API_URL` to Vercel environment variables pointing to your hosted Render backend service URL.

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
