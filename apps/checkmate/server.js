const path = require('path');
require('dotenv').config();
const express = require('express');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- SDK CONFIGURATION ---
const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_CLOUD_API_KEY,
});

const MODEL_ID = 'gemini-2.5-flash';

const generationConfig = {
    temperature: 1,
    topP: 0.95,
    maxOutputTokens: 8192,
    responseMimeType: 'application/json',
};

// --- ROUTES ---

app.post('/api/brainstorm', async (req, res) => {
    try {
        const { task } = req.body;
        if (!task) return res.status(400).json({ error: 'Task is required' });

        console.log(`[Brainstorm] Processing: "${task}"`);

        const prompt = `You are a helpful planner. The user wants to do: '${task}'. List 3 to 5 logical sub-dependencies or steps required to complete this. Output a JSON object with this schema: { "steps": ["step 1", "step 2"] }.`;

        const result = await ai.models.generateContent({
            model: MODEL_ID,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: generationConfig
        });

        // --- DEBUG LOGGING ---
        // This will print the keys in your terminal so we know exactly what we got
        console.log("AI Result Keys:", Object.keys(result)); 

        // --- THE FIX: DIRECT ACCESS ---
        // We do NOT use result.text() or result.response.
        // We access the raw candidates array.
        const responseText = result.candidates[0].content.parts[0].text;
        
        console.log(`[AI Response Text] ${responseText}`); 
        
        const jsonResponse = JSON.parse(responseText);
        res.json(jsonResponse);

    } catch (error) {
        console.error('❌ Error in /api/brainstorm:', error);
        res.status(500).json({ error: 'Brainstorm failed', details: error.message });
    }
});

app.post('/api/plan', async (req, res) => {
    try {
        const { tasks } = req.body;
        if (!tasks || !Array.isArray(tasks)) return res.status(400).json({ error: 'Tasks required' });

        console.log(`[Plan] Scheduling ${tasks.length} tasks...`);

        const prompt = `Arrange these tasks into a logical schedule starting at 9:00 AM. Estimate durations. Tasks: ${tasks.join(', ')}. Output a JSON object with this exact schema: { "schedule": [{ "time": "9:00 AM", "task": "Task Name", "duration": "30 mins" }] }.`;

        const result = await ai.models.generateContent({
            model: MODEL_ID,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: generationConfig
        });

        // --- THE FIX: DIRECT ACCESS ---
        const responseText = result.candidates[0].content.parts[0].text;

        const jsonResponse = JSON.parse(responseText);
        res.json(jsonResponse);

    } catch (error) {
        console.error('❌ Error in /api/plan:', error);
        res.status(500).json({ error: 'Planning failed', details: error.message });
    }
});

// Start Server
// app.listen(port, () => {
//    console.log(`✅ Checkmate server running on http://localhost:${port}`);
//    console.log(`   - Model: ${MODEL_ID}`);
// });

module.exports = app;
