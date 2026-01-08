const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const db = require('./db');

function initialize(passport) {
    const authenticateUser = async (username, password, done) => {
        try {
            const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
            
            if (result.rows.length > 0) {
                const user = result.rows[0];

                if (await bcrypt.compare(password, user.password_hash)) {
                    return done(null, user);
                } else {
                    return done(null, false, { message: 'Password incorrect' });
                }
            } else {
                return done(null, false, { message: 'No user with that username' });
            }
        } catch (e) {
            return done(e);
        }
    };

    passport.use(new LocalStrategy({ usernameField: 'username' }, authenticateUser));

    passport.serializeUser((user, done) => done(null, user.id));

    passport.deserializeUser(async (id, done) => {
        try {
            const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
            done(null, result.rows[0]);
        } catch (err) {
            done(err);
        }
    });
}

module.exports = initialize;
