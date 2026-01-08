# Checkmate

Checkmate is a web-based AI assistant designed to help users brainstorm and plan tasks using Google's Gemini models.

## Prerequisites

Before you begin, ensure you have the following installed:

-   [Node.js](https://nodejs.org/) (v20 or higher recommended)
-   [npm](https://www.npmjs.com/) (usually comes with Node.js)
-   [Docker](https://www.docker.com/) (optional, for containerized deployment)

You will also need a **Google Cloud API Key** with access to Gemini models.

## Setup & Configuration

1.  **Clone the repository** (if applicable) or navigate to the project directory.

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Configuration:**
    Create a `.env` file in the root directory. You can copy the structure from a `.env.example` if it existed, or simply create the file with the following content:

    ```env
    # Required: Your Google Cloud API Key
    GOOGLE_CLOUD_API_KEY=your_actual_api_key_here

    # Optional: Port number (defaults to 3000)
    PORT=3000
    ```

## Running the Application

### Option 1: Running Locally (Node.js)

1.  Start the server:
    ```bash
    npm start
    ```
    *Or manually with `node server.js`*

2.  Open your browser and navigate to:
    ```
    http://localhost:3000
    ```

### Option 2: Running with Docker

1.  **Build the Docker image:**
    ```bash
    docker build -t checkmate-app .
    ```

2.  **Run the container:**
    Make sure to pass your API key environment variable.
    ```bash
    docker run -p 3000:3000 -e GOOGLE_CLOUD_API_KEY=your_actual_api_key_here checkmate-app
    ```
    
    *Alternatively, if you have a `.env` file set up locally:*
    ```bash
    docker run -p 3000:3000 --env-file .env checkmate-app
    ```

3.  Access the app at `http://localhost:3000`.

## Project Structure

-   `server.js`: The Express.js backend handling API requests to Google Gemini.
-   `public/`: Contains the frontend static files (HTML, CSS, JS).
-   `Dockerfile`: Instructions for building the container image.
-   `package.json`: Project dependencies and scripts.
