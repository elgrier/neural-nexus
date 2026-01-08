const express = require('express');
const session = require('express-session');
const passport = require('passport');
const bcrypt = require('bcrypt');
const path = require('path');
const db = require('./db');
const initializePassport = require('./passport-config');

require('dotenv').config();

const app = express();

// Initialize Passport
initializePassport(passport);

// Middleware
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

// Database Init
const createUsersTable = async () => {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL
            );
        `);
        console.log("Users table verified.");
    } catch (err) {
        console.error("Error creating users table:", err);
    }
};
createUsersTable();

// Auth Middleware
function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/login');
}

// Routes
app.get('/', ensureAuthenticated, (req, res) => {
    res.render('dashboard', { user: req.user });
});

app.get('/login', (req, res) => {
    res.render('login');
});

app.post('/login', passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/login',
    failureFlash: false // We haven't set up flash, so disable it
}));

app.get('/register', (req, res) => {
    res.render('register');
});

app.post('/register', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        await db.query('INSERT INTO users (username, password_hash) VALUES ($1, $2)', [req.body.username, hashedPassword]);
        res.redirect('/login');
    } catch (err) {
        console.error("Registration error:", err);
        res.render('register', { error: 'Error registering. Username likely taken.' });
    }
});

app.get('/logout', (req, res) => {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect('/login');
    });
});

// Mount Apps
// Note: We need to import them AFTER the file exists, which happens after 'npm run import'
// We will wrap this in a try-catch or just assume the user ran the script.
// But for the purpose of this file being static, we rely on the import script having run.

const mountApps = () => {
    try {
        const stashApp = require('./apps/stash/server'); // Changed from app.js to server.js as per observation
        const checkmateApp = require('./apps/checkmate/server');

        // Middleware to bridge Passport user to Stash's expected session format
        const bridgeAuth = (req, res, next) => {
            if (req.user) {
                req.session.userId = req.user.id;
            }
            next();
        };

        app.use('/stash', ensureAuthenticated, bridgeAuth, stashApp);
        app.use('/checkmate', ensureAuthenticated, checkmateApp);
        console.log("Apps mounted successfully.");
    } catch (e) {
        console.error("Failed to mount apps (Run 'npm run import' first):", e.message);
    }
};

// We need to wait for the files to exist if we are running this immediately after creation.
// But in standard exec flow, files should be there.
mountApps();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Neural Nexus running on port ${PORT}`);
});
