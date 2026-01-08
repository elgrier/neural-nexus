# Project Plan: Checkmate

## 1. Project Overview
**Application Name:** Checkmate
**Goal:** A smart to-do list application that helps users break down tasks and plan their day using Generative AI.
**Core Features:**
*   **Task Input:** User enters a main high-level task.
*   **AI Brainstorming:** The app calls Gemini (via Vertex AI) to suggest sub-tasks.
*   **List Management:** Users click "+" to add items to their active list.
*   **AI Scheduler:** "Plan my day" triggers Gemini to organize items into a timed schedule.
**Vibe:** **Neo-Brutalist / Pop.** Pastel Blue (#E3F2FD) & Yellow (#FFF59D). Thick black borders (3px), hard shadows (no blur), chunky typography.

## 2. Tech Stack
*   **Backend:** Node.js with Express.
*   **AI Service:** Google Cloud Vertex AI SDK.
*   **Model:** `gemini-1.5-flash-001` (Fast, cheap, supports JSON mode).
*   **Frontend:** HTML5, CSS3, Vanilla JavaScript.
*   **Authentication:** Google Application Default Credentials (ADC).

## 3. Prerequisites & Environment
*   **Google Cloud Project:** A GCP project with **Vertex AI API** enabled.
*   **Environment Variables:** Create a `.env` file:
    ```env
    GCP_PROJECT_ID=your-project-id
    GCP_LOCATION=global
    GCP_MODEL_NAME=gemini-3.0-flash-preview
    PORT=3000
    ```
*   **Local Auth:** Run `gcloud auth application-default login` in your terminal before starting the server.

## 4. File Structure
```text
checkmate/
├── package.json
├── .env
├── server.js
└── public/
    ├── index.html
    ├── style.css
    └── script.js

## 5. Implementation Steps

### Step 1: Project Initialization
*   **Run:** `npm init -y`
*   **Run:** `npm install express dotenv @google-cloud/vertexai`

### Step 2: Backend Setup (`server.js`)
*   **Backend:** Node.js with Express.
*   **AI Service:** Google Gen AI SDK (`@google/genai`).
*   **Model:** `gemini-2.5-flash` .
*   **Frontend:** HTML5, CSS3, Vanilla JavaScript.
*   **Authentication:** Google AI Studio API Key.

### Step 3: Backend API Endpoints (The Brain)

**Route 1: POST `/api/brainstorm`**
*   **Input:** `{ task: string }`
*   **Prompt:**
    > "You are a helpful planner. The user wants to do: '${task}'. List 3 to 5 logical sub-dependencies or steps required to complete this. Output a JSON object with this schema: { \"steps\": [\"step 1\", \"step 2\"] }."
*   **Logic:**
    *   Call `model.generateContent(prompt)`.
    *   **No Regex needed:** Directly `JSON.parse(result.response.candidates[0].content.parts[0].text)`.
    *   Send back `{ steps: [...] }`.

**Route 2: POST `/api/plan`**
*   **Input:** `{ tasks: string[] }`
*   **Prompt:**
    > "Arrange these tasks into a logical schedule starting at 9:00 AM. Estimate durations. Tasks: ${tasks.join(', ')}. Output a JSON object with this exact schema: { \"schedule\": [{ \"time\": \"9:00 AM\", \"task\": \"Task Name\", \"duration\": \"30 mins\" }] }."
*   **Logic:**
    *   Call `model.generateContent(prompt)`.
    *   Parse and send back `{ schedule: [...] }`.

### Step 4: Frontend HTML (`public/index.html`)
*   **Fonts:** Import 'Outfit' or 'Fredoka' (Google Fonts).
*   **Structure:**
    *   `<header>`: Title "CHECKMATE" in a thick-bordered box.
    *   `<main>`:
        *   **Input Section:** `<input id="main-input">` + `<button id="btn-brainstorm">Brainstorm</button>`.
        *   **Tray:** `<div id="dependencies-tray" class="hidden">` (Flexbox container for stickers).
        *   **My List:** `<div id="todo-list">` (Vertical stack).
        *   **Action:** `<button id="btn-plan" class="large-btn">PLAN MY DAY</button>`.
        *   **Output:** `<div id="schedule-container">` (Table or Grid).

### Step 5: Frontend Logic (`public/script.js`)
*   **State:** `let myListItems = [];`
*   **UI Helper:** Create a function `createSticker(text)` that returns a div with random slight rotation (`transform: rotate(${Math.random() * 4 - 2}deg)`).
*   **Brainstorm Handler:**
    *   `fetch('/api/brainstorm')`.
    *   Clear tray.
    *   Loop through response. Create "Stickers".
    *   *Clicking a sticker:* Adds text to `myListItems`, renders it in "My List", removes sticker from tray.
*   **Plan Handler:**
    *   `fetch('/api/plan')` sending `myListItems`.
    *   Render response table.
*   **Error Handling:** Wrap fetch calls in `try/catch`. If error, `alert("The AI got confused. Try again!")`.

### Step 6: CSS Styling (`public/style.css`) - Neo-Brutalist Guide

*   **Variables:**
    ```css
    :root {
        --bg-color: #E3F2FD;
        --accent: #FFF59D;
        --border: 3px solid #000;
        --shadow: 4px 4px 0px 0px #000;
    }
    ```
*   **Global:**
    *   `body`: Background color + `radial-gradient(#000 1px, transparent 1px)` (Polka dot size 20px 20px).
    *   `*`: `box-sizing: border-box`.
*   **Components:**
    *   **.neo-box:** Background white, Border, Box-Shadow.
    *   **Button:**
        *   `background: #fff; border: var(--border); box-shadow: var(--shadow); font-weight: bold;`
        *   `transition: all 0.1s;`
        *   `&:active { transform: translate(4px, 4px); box-shadow: none; }` (The "Pressing" effect).
    *   **Stickers (Tray Items):**
        *   `background: var(--accent); padding: 10px; border: var(--border); box-shadow: var(--shadow); cursor: pointer;`
    *   **Schedule Table:**
        *   `width: 100%; border-collapse: collapse; background: #fff; border: var(--border);`
        *   `th, td { border: var(--border); padding: 12px; }`