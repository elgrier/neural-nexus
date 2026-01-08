# Stash 📚

**Stash** is an intelligent web application that acts as your personal digital librarian. It allows you to save (stash) web pages, automatically analyzing their content to generate concise summaries, titles, and tags using Google's Gemini AI.

## ✨ Features

-   **AI-Powered Analysis:** Automatically analyzes content from URLs using Google Gemini (`gemini-2.5-flash`) and its built-in `urlContext` tools to generate:
    -   A catchy title.
    -   A 3-sentence summary.
    -   Smart categorization (Tech, Health, Finance, etc.).
    -   Relevant tags.
-   **User Authentication:** Secure registration and login system.
-   **Personal Library:** View your stashed collection, sorted by date.
-   **Filtering:** Filter your library by category or tag.
-   **Modern UI:** Clean, responsive interface for easy reading and management.

## 🛠️ Tech Stack

-   **Backend:** Node.js, Express.js
-   **Database:** PostgreSQL (Cloud SQL for production)
-   **AI Engine:** Google Gemini API (`@google/genai`) with Tool Use
-   **Authentication:** Bcrypt, Express-Session
-   **Frontend:** HTML5, CSS3, JavaScript

## 🚀 Getting Started

### Prerequisites

-   **Node.js** (v20 or higher)
-   **PostgreSQL** (Local or Cloud SQL)
-   **Google Cloud Project** with Gemini API access enabled.
-   **gcloud CLI** configured for deployment.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd stash
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Local Database Setup:**
    
    You need a PostgreSQL database. Run the commands in `schema.sql`:
    ```bash
    psql -U postgres -d stash_db -f schema.sql
    ```

4.  **Environment Configuration:**

    Create a `.env` file in the root directory:

    ```env
    PORT=3000
    DB_HOST=127.0.0.1
    DB_USER=postgres
    DB_PASS=your_db_password
    DB_NAME=stash_db
    SESSION_SECRET=your_secure_random_string
    GOOGLE_GENAI_API_KEY=your_google_api_key
    ```

### Running Locally

1.  **Start the server:**
    ```bash
    npm start
    ```

2.  **Access the app:**
    Open `http://localhost:3000`.

## ☁️ Deployment (Google Cloud Run)

This project is optimized for deployment on Google Cloud Run with Cloud SQL.

1.  **Provision Cloud SQL:**
    Update the password in `create-db-service.sh` and run:
    ```bash
    ./create-db-service.sh
    ```

2.  **Deploy to Cloud Run:**
    The `deploy.sh` script automates the build and deployment. Ensure you have granted the Cloud Run service account the `Cloud SQL Client` role.
    ```bash
    ./deploy.sh
    ```

3.  **Post-Deployment:**
    Set the following secrets in the Cloud Run console:
    - `DB_PASS`
    - `SESSION_SECRET`
    - `GOOGLE_GENAI_API_KEY`

## 📖 Usage

1.  **Register/Login:** Create an account to start stashing.
2.  **Stash a URL:**
    -   Paste a link into the "Stash a new URL" input.
    -   Click **Preview**. Gemini will analyze the page content directly.
    -   Review the generated metadata and click **Save to Stash**.
3.  **Browse:** Filter your collection by clicking on tags or categories in the sidebar.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open-source.
