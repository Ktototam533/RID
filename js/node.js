
const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 5000;

app.use(express.json({ limit: '1mb' }));

// =====================================
// 1. DATENBANK-PFADE
// =====================================

const DATA_DIR = path.join(
    __dirname,
    '..',
    'recipe-ai-api',
    'data'
);

const RECIPES_FILE = path.join(
    DATA_DIR,
    'recipes.json'
);

// =====================================
// 2. DATENBANK INITIALISIEREN
// =====================================

async function initializeDatabase() {
    await fs.mkdir(DATA_DIR, { recursive: true });

    try {
        await fs.access(RECIPES_FILE);
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;

        await fs.writeFile(
            RECIPES_FILE,
            '[]',
            'utf8'
        );
    }
}

// =====================================
// 3. JSON LESEN
// =====================================

async function getRecipes() {
    const data = await fs.readFile(
        RECIPES_FILE,
        'utf8'
    );

    const recipes = JSON.parse(data);

    if (!Array.isArray(recipes)) {
        throw new Error('Ungültige JSON-Datenbank');
    }

    return recipes;
}

// =====================================
// 4. JSON SPEICHERN
// =====================================

async function saveRecipes(recipes) {
    const tempFile = RECIPES_FILE + '.tmp';

    await fs.writeFile(
        tempFile,
        JSON.stringify(recipes, null, 4),
        'utf8'
    );

    await fs.rename(tempFile, RECIPES_FILE);
}

// =====================================
// 5. SCHREIBZUGRIFFE VERWALTEN
// =====================================

let writeQueue = Promise.resolve();

function queueWrite(operation) {
    const task = writeQueue.then(operation);

    writeQueue = task.catch(() => {});

    return task;
}

// =====================================
// 6. ALLE REZEPTE ABRUFEN
// =====================================

app.get('/api/recipes', async (req, res) => {
    try {
        const recipes = await getRecipes();

        res.json(recipes);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Rezepte konnten nicht geladen werden.'
        });
    }
});

// =====================================
// 7. NEUES REZEPT HINZUFÜGEN
// =====================================

app.post('/api/recipes', async (req, res) => {
    try {
        const recipe = req.body;

        if (
            !recipe ||
            typeof recipe.title !== 'string' ||
            !recipe.title.trim()
        ) {
            return res.status(400).json({
                message: 'Rezeptname fehlt.'
            });
        }

        const newRecipe = await queueWrite(async () => {

            const recipes = await getRecipes();

            const newRecipe = {
                ...recipe,
                id: crypto.randomUUID(),
                title: recipe.title.trim()
            };

            recipes.push(newRecipe);

            await saveRecipes(recipes);

            return newRecipe;
        });

        res.status(201).json({
            message: 'Rezept erfolgreich gespeichert!',
            recipe: newRecipe
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Rezept konnte nicht gespeichert werden.'
        });
    }
});

/// =====================================
// SERVER STARTEN
// =====================================

async function startServer() {
    try {
        await initializeDatabase();

        app.listen(PORT, '127.0.0.1', () => {
            console.log(
                `RezeptID läuft auf http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error('Server konnte nicht starten:', error);
        process.exit(1);
    }
}



// =====================================
// 9.Rezept bearbeiten
// =====================================

app.put('/api/recipes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updatedRecipe = req.body;

        if (
            !updatedRecipe ||
            typeof updatedRecipe.title !== 'string' ||
            !updatedRecipe.title.trim()
        ) {
            return res.status(400).json({
                message: 'Rezeptname fehlt.'
            });
        }

        const result = await queueWrite(async () => {
            const recipes = await getRecipes();

            const index = recipes.findIndex(
                recipe => recipe.id === id
            );

            if (index === -1) {
                return null;
            }

            recipes[index] = {
                ...recipes[index],
                ...updatedRecipe,
                id: recipes[index].id,
                title: updatedRecipe.title.trim()
            };

            await saveRecipes(recipes);

            return recipes[index];
        });

        if (!result) {
            return res.status(404).json({
                message: 'Rezept nicht gefunden.'
            });
        }

        res.json({
            message: 'Rezept geändert!',
            recipe: result
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Rezept konnte nicht geändert werden.'
        });
    }
});

// =====================================
// 9.Rezept löschen
// =====================================

app.delete('/api/recipes/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await queueWrite(async () => {
            const recipes = await getRecipes();

            const filteredRecipes = recipes.filter(
                recipe => recipe.id !== id
            );

            if (filteredRecipes.length === recipes.length) {
                return false;
            }

            await saveRecipes(filteredRecipes);

            return true;
        });

        if (!deleted) {
            return res.status(404).json({
                message: 'Rezept nicht gefunden.'
            });
        }

        res.json({
            message: 'Rezept gelöscht!'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Rezept konnte nicht gelöscht werden.'
        });
    }
});

startServer();