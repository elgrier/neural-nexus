const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
// const axios = require('axios'); // Removed: No longer needed (Gemini handles the URL)
// const cheerio = require('cheerio'); // Removed: No longer needed
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// AUTH MIDDLEWARE
const requireAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
};

// --- AUTH ROUTES ---

app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id',
            [username, hashedPassword]
        );
        req.session.userId = result.rows[0].id;
        res.json({ message: 'Registered successfully' });
    } catch (err) {
        console.error(err);
        if (err.code === '23505') { // Unique violation
            return res.status(400).json({ error: 'Username already exists' });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const user = result.rows[0];
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        req.session.userId = user.id;
        res.json({ message: 'Logged in successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out' });
});

app.get('/api/me', (req, res) => {
    if (req.session.userId) {
        res.json({ loggedIn: true });
    } else {
        res.json({ loggedIn: false });
    }
});

// --- LIBRARIAN ROUTES ---

app.post('/api/preview', requireAuth, async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    try {
        const { GoogleGenAI } = require('@google/genai');
        const genAI = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY });
        
        // 1. Reinforced prompt to ensure JSON since we can't use JSON mode
        const prompt = `
        Please visit and analyze the following URL: ${url}
        
        Tasks:
        1. Create a catchy short book title (max 50 chars). 
        2. Write a concise 3-sentence summary. 
        3. Assign ONE general category (Options: Tech, Health, Finance, Science, Art, History, Other). 
        4. Generate 3 tags. 
        
        IMPORTANT: Return ONLY valid JSON. Do not include any other text or explanation.
        Use this exact schema: 
        { "title": "...", "summary": "...", "category": "...", "tags": ["..."] }
        `;

        const result = await genAI.models.generateContent({
            model: 'gemini-2.5-flash', 
            contents: [
                { parts: [{ text: prompt }] }
            ],
            config: {
                // responseMimeType: 'application/json', // <--- REMOVED: Incompatible with tools
                tools: [{ urlContext: {} }] 
            }
        });

        // 2. Handle the response
        let jsonStr = "";
        
        // Try to get text from the result
        if (result.response && typeof result.response.text === 'function') {
             jsonStr = result.response.text();
        } else if (result.candidates && result.candidates.length > 0) {
             // Iterate through parts to find text
             const parts = result.candidates[0].content.parts;
             if (parts) {
                jsonStr = parts.map(p => p.text || '').join('');
             }
        }

        console.log('--- GEMINI RAW RESPONSE ---');
        // Safely log result avoiding circular structures if any
        try {
            console.log(JSON.stringify(result, null, 2));
        } catch (e) {
            console.log('Result object could not be stringified:', e);
        }
        console.log('--- EXTRACTED TEXT ---');
        console.log(jsonStr);
        console.log('------------------------');

        if (!jsonStr) {
            throw new Error("No content returned from Gemini");
        }

        // 3. Aggressive cleanup
        // Remove markdown code blocks
        jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();

        // Find the first '{' and last '}' to handle potential preamble/postamble text
        const firstOpen = jsonStr.indexOf('{');
        const lastClose = jsonStr.lastIndexOf('}');
        
        if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
            jsonStr = jsonStr.substring(firstOpen, lastClose + 1);
        }

        const data = JSON.parse(jsonStr);
        
        // Optional: Log metadata to see which URL it visited
        if (result.candidates && result.candidates[0].urlContextMetadata) {
             console.log('URL Metadata:', JSON.stringify(result.candidates[0].urlContextMetadata));
        }

        res.json({ ...data, url });

    } catch (err) {
        console.error('Preview Error:', err);
        if (err.response) console.error(JSON.stringify(err.response, null, 2));
        res.status(500).json({ error: 'Failed to analyze content. ' + err.message });
    }
});

app.post('/api/stash', requireAuth, async (req, res) => {
    const { title, summary, category, tags, url } = req.body;
    const userId = req.session.userId;

    try {
        await pool.query(
            'INSERT INTO books (user_id, original_url, title, summary, category, tags) VALUES ($1, $2, $3, $4, $5, $6)',
            [userId, url, title, summary, category, tags]
        );
        res.json({ message: 'Stashed successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

app.get('/api/tags', requireAuth, async (req, res) => {
    const userId = req.session.userId;
    try {
        const result = await pool.query(
            'SELECT DISTINCT unnest(tags) as tag FROM books WHERE user_id = $1 ORDER BY tag',
            [userId]
        );
        const tags = result.rows.map(row => row.tag);
        res.json(tags);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

app.get('/api/library', requireAuth, async (req, res) => {
    const userId = req.session.userId;
    const { category, tag } = req.query;
    
    try {
        let query = 'SELECT * FROM books WHERE user_id = $1 ORDER BY created_at DESC';
        const params = [userId];
        
        if (tag && tag !== 'All') {
            query = 'SELECT * FROM books WHERE user_id = $1 AND $2 = ANY(tags) ORDER BY created_at DESC';
            params.push(tag);
        } else if (category && category !== 'All') {
            query = 'SELECT * FROM books WHERE user_id = $1 AND category = $2 ORDER BY created_at DESC';
            params.push(category);
        }

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Start Server
// app.listen(PORT, () => {
//    console.log(`Stash running on port ${PORT}`);
// });

module.exports = app;
