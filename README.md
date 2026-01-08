# Neural Nexus

Neural Nexus is a unified portal and application hub designed to streamline productivity through AI-powered tools. It serves as a central dashboard with built-in authentication, hosting multiple specialized sub-applications.

## 🚀 Featured Applications

### 📑 Stash (The Librarian)
An AI-enhanced bookmarking and reading list application.
- **Auto-Summarization:** Uses Gemini AI to analyze URLs and generate concise 3-sentence summaries.
- **Smart Categorization:** Automatically assigns categories (Tech, Health, Finance, etc.) and tags to your stashed content.
- **Library Management:** Filter and search your saved links by category or tag.

### ✅ Checkmate (The Planner)
An AI-driven brainstorming and task scheduling tool.
- **Brainstorming:** Decomposes high-level tasks into logical sub-dependencies using Gemini AI.
- **Scheduling:** Automatically generates a time-boxed schedule for your tasks.
- **Modern UI:** Clean, responsive interface for managing your daily flow.

## 🛠️ Architecture

- **Backend:** Node.js with Express.js.
- **Frontend:** HTML/CSS/JS with EJS for server-side rendering (Dashboard).
- **Database:** PostgreSQL (shared across apps).
- **AI Integration:** Google Gemini AI (via `@google/genai`).
- **Authentication:** Passport.js (Local Strategy) with Bcrypt for secure password hashing.

## 📦 Project Structure

```text
neural-nexus/
├── apps/               # Sub-applications
│   ├── checkmate/      # Brainstorming & Planning app
│   └── stash/          # AI Bookmarking app
├── public/             # Static assets for the hub
├── views/              # EJS templates for the dashboard
├── server.js           # Main application entry point
├── db.js               # Shared database connection
└── passport-config.js  # Authentication configuration
```

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v18+)
- PostgreSQL
- Google Cloud API Key (with Gemini AI access)

### 1. Clone and Install
```bash
git clone <repository-url>
cd neural-nexus
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the root and both app directories, then fill in your credentials.

**Root `.env`:**
```env
DB_USER=postgres
DB_PASS=your_password
DB_NAME=stash_db
DB_HOST=127.0.0.1
PORT=3000
SESSION_SECRET=your_random_secret
GOOGLE_GENAI_API_KEY=your_gemini_api_key
```

### 3. Initialize Database
Ensure your PostgreSQL server is running and create the database specified in your `.env`. The tables will be automatically created on the first run.

### 4. Import Sub-Apps
Run the import script to ensure sub-applications are correctly integrated:
```bash
npm run import
```

### 5. Start the Application
```bash
npm start
```
Access the dashboard at `http://localhost:3000`.

## ☁️ Deployment

The project includes a `Dockerfile` and `deploy.sh` script for deployment to **Google Cloud Run**.

1. Authenticate with Google Cloud: `gcloud auth login`
2. Set your project: `gcloud config set project [YOUR_PROJECT_ID]`
3. Run the deployment script: `./deploy.sh`

## 🛡️ Security
- All sub-apps are mounted behind an authentication layer.
- Secrets are managed via environment variables.
- Passwords are encrypted using Bcrypt.
