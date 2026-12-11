
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// =====================================
// 1. GRUNDEINSTELLUNGEN
// =====================================

app.use(express.json({ limit: '10kb' }));

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

// JWT Secret muss vorhanden sein
if (!process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET fehlt oder ist zu kurz!');
}

const JWT_SECRET = process.env.JWT_SECRET;

// Demo-Datenbank
const users = [];

// =====================================
// 2. SCHUTZ VOR ZU VIELEN LOGIN-VERSUCHEN
// =====================================

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        message: 'Zu viele Versuche. Bitte später erneut versuchen.'
    }
});

// =====================================
// 3. REGISTRIERUNG
// =====================================

app.post('/api/register', authLimiter, async (req, res) => {

    try {
        const { name, email, password } = req.body;

        // Eingaben überprüfen
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Ungültige Eingaben.'
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName || cleanName.length > 50) {
            return res.status(400).json({
                message: 'Name ist ungültig.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                message: 'Ungültige E-Mail-Adresse.'
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Passwort muss mindestens 8 Zeichen haben und darf maximal 72 Bytes lang sein.'
            });
        }

        // Prüfen, ob E-Mail existiert
        const existingUser = users.find(
            user => user.email === cleanEmail
        );

        if (existingUser) {
            return res.status(409).json({
                message: 'E-Mail ist bereits registriert.'
            });
        }

        // Passwort hashen
        const hashedPassword = await bcrypt.hash(password, 12);

        // Benutzer erstellen
        const user = {
            id: users.length + 1,
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword
        };

        users.push(user);

        return res.status(201).json({
            message: 'Registrierung erfolgreich!',
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Registrierungsfehler:', error);

        return res.status(500).json({
            message: 'Interner Serverfehler.'
        });
    }

});

// =====================================
// 4. LOGIN
// =====================================

app.post('/api/login', authLimiter, async (req, res) => {

    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Bitte E-Mail und Passwort eingeben.'
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Benutzer suchen
        const user = users.find(
            user => user.email === cleanEmail
        );

        if (!user) {
            return res.status(401).json({
                message: 'E-Mail oder Passwort falsch.'
            });
        }

        // Passwort vergleichen
        const passwordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordValid) {
            return res.status(401).json({
                message: 'E-Mail oder Passwort falsch.'
            });
        }

        // JWT erstellen
        const token = jwt.sign(
            {
                id: user.id
            },
            JWT_SECRET,
            {
                expiresIn: '24h',
                issuer: 'RezeptID'
            }
        );

        return res.json({
            message: 'Anmeldung erfolgreich!',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Loginfehler:', error);

        return res.status(500).json({
            message: 'Interner Serverfehler.'
        });
    }

});

// =====================================
// 5. AUTHENTIFIZIERUNG
// =====================================

function authenticateToken(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Anmeldung erforderlich.'
        });
    }

    const token = authHeader.split(' ')[1];

    try {

        const decoded = jwt.verify(token, JWT_SECRET, {
            issuer: 'RezeptID'
        });

        req.userId = decoded.id;

        next();

    } catch (error) {

        return res.status(401).json({
            message: 'Token ungültig oder abgelaufen.'
        });

    }
}

// =====================================
// 6. BENUTZERPROFIL
// =====================================

app.get('/api/profile', authenticateToken, (req, res) => {

    const user = users.find(
        user => user.id === req.userId
    );

    if (!user) {
        return res.status(404).json({
            message: 'Benutzer nicht gefunden.'
        });
    }

    res.json({
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    });

});

// =====================================
// 7. SERVER STARTEN
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`RezeptID Server läuft auf Port ${PORT}`);
});
