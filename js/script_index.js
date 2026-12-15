
'use strict';

// =====================================
// 1. SERVICE WORKER
// =====================================

if ('serviceWorker' in navigator) {

    window.addEventListener('load', () => {

        navigator.serviceWorker.register('/RID/sw.js', {
            scope: '/RID/'
        })
        .then(reg => {
            console.log('Service Worker registriert:', reg);
        })
        .catch(err => {
            console.error('Service Worker Fehler:', err);
        });

    });

}

// =====================================
// 2. KATEGORIEN-FILTER
// =====================================

document.querySelectorAll('.filter-btn').forEach(button => {

    button.addEventListener('click', function () {

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        this.classList.add('active');

        const category = this.dataset.filter;

        document.querySelectorAll('.recipe-item').forEach(recipe => {

            if (
                category === 'all' ||
                recipe.dataset.category === category
            ) {
                recipe.style.display = 'block';
            } else {
                recipe.style.display = 'none';
            }

        });

    });

});


// =====================================
// 3. FAVORITEN
// =====================================

const recipes = [
    { title: 'Pasta Primavera' },
    { title: 'Caesar Salad' },
    { title: 'Buddha Bowl' },
    { title: 'Gemüse Stir Fry' },
    { title: 'Hummus Toast' },
    { title: 'Grüner Smoothie' }
];

document.querySelectorAll('.btn-favorite').forEach(btn => {

    btn.addEventListener('click', function (event) {

        event.preventDefault();

        this.classList.toggle('active');

        const recipeTitle = this.closest('.recipe-card')
            ?.querySelector('.recipe-title')
            ?.textContent.trim();

        const recipeId = recipes.findIndex(
            recipe => recipe.title === recipeTitle
        ) + 1;

        if (recipeId === 0) return;

        let favorites = JSON.parse(
            localStorage.getItem('favorites') || '[]'
        );

        if (this.classList.contains('active')) {

            if (!favorites.includes(recipeId)) {
                favorites.push(recipeId);
            }

        } else {

            favorites = favorites.filter(id => id !== recipeId);

        }

        localStorage.setItem(
            'favorites',
            JSON.stringify(favorites)
        );

    });

});


// =====================================
// 4. CTA BUTTON
// =====================================

const ctaButton = document.querySelector('.btn-cta');

if (ctaButton) {

    ctaButton.addEventListener('click', function () {

        document.querySelector('#recipeContainer')
            ?.scrollIntoView({
                behavior: 'smooth'
            });

    });

}


// =====================================
// 5. KI-REZEPTVORSCHLÄGE
// =====================================

const AI_API_URL =
    'https://rid-cmls.onrender.com/api/recipe';

const recipeModalElement =
    document.getElementById('recipeModal');

const recipeModal = recipeModalElement
    ? bootstrap.Modal.getOrCreateInstance(recipeModalElement)
    : null;


// =====================================
// MODAL – FOCUS-WARNING BEHEBEN
// =====================================

if (recipeModalElement) {

    recipeModalElement.addEventListener(
        'hide.bs.modal',
        function () {

            if (
                recipeModalElement.contains(document.activeElement)
            ) {
                document.activeElement.blur();
            }

        }
    );

}
// KI-Rezept anzeigen

document.querySelectorAll('.btn-view:not([data-recipe-id])')
    .forEach(button => {

        button.addEventListener('click', async function () {

            if (!recipeModal) return;

            const card = this.closest('.recipe-card');

            const title = card?.querySelector('.recipe-title')
                ?.textContent.trim();

            if (!title) return;

            document.getElementById('recipeModalLabel').textContent =
                title;

            document.getElementById('recipeStatus').textContent =
                'Rezept wird erstellt ...';

            document.getElementById('recipeTime').textContent = '';
            document.getElementById('recipeServings').textContent = '';

            document.getElementById('recipeIngredients').replaceChildren();
            document.getElementById('recipeSteps').replaceChildren();

            recipeModal.show();

            try {

                const response = await fetch(AI_API_URL, {

                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        title: title
                    })

                });

                // Serverantwort lesen

                const responseText = await response.text();

                console.log('HTTP Status:', response.status);

                console.log('Server Response:', responseText);

                let data;

                try {

                    data = JSON.parse(responseText);

                } catch {

                    throw new Error(
                        'Server hat keine gültige JSON-Antwort gesendet.'
                    );

                }

                // HTTP-Fehler prüfen

                if (!response.ok) {

                    throw new Error(
                        data.error || 'Fehler bei der Anfrage.'
                    );

                }

                // Daten überprüfen

                if (
                    !Array.isArray(data.ingredients) ||
                    !Array.isArray(data.steps)
                ) {

                    throw new Error(
                        'Ungültige Rezeptdaten vom Server.'
                    );

                }

                // Zeit und Portionen

                document.getElementById('recipeTime').textContent =
                    data.time || '';

                document.getElementById('recipeServings').textContent =
                    data.servings || '';

                // Listen erstellen

                function fillList(id, items) {

                    const list = document.getElementById(id);

                    if (!list) return;

                    list.replaceChildren(
                        ...items.map(text => {

                            const li = document.createElement('li');

                            li.textContent = text;

                            return li;

                        })
                    );

                }

                fillList(
                    'recipeIngredients',
                    data.ingredients
                );

                fillList(
                    'recipeSteps',
                    data.steps
                );

                document.getElementById('recipeStatus').textContent =
                    'KI-Rezeptvorschlag – Angaben bitte prüfen.';

            } catch (error) {

                console.error('Rezept-API-Fehler:', error);

                document.getElementById('recipeStatus').textContent =
                    'Rezept konnte nicht geladen werden.';

            }

        });

    });


// =====================================
// 6. EIGENE REZEPTE – LOCAL STORAGE
// =====================================

const STORAGE_KEY = 'rezeptID_userRecipes';

const recipeContainer =
    document.getElementById('recipeContainer');

const newRecipeForm =
    document.getElementById('newRecipeForm');

const imageInput =
    document.getElementById('newRecipeImage');

const imagePreview =
    document.getElementById('imagePreview');

let userRecipes = [];

let selectedImage = '';


// =====================================
// 7. REZEPTE SPEICHERN
// =====================================

function saveUserRecipes() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(userRecipes)
        );

        return true;

    } catch (error) {

        console.error('Speicherfehler:', error);

        alert(
            'Speicher voll. Bitte verwende ein kleineres Foto.'
        );

        return false;

    }

}


// =====================================
// 8. REZEPTE LADEN
// =====================================

function loadUserRecipes() {

    try {

        const savedRecipes = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || '[]'
        );

        userRecipes = Array.isArray(savedRecipes)
            ? savedRecipes
            : [];

        renderUserRecipes();

    } catch (error) {

        console.error('Fehler beim Laden:', error);

        userRecipes = [];

    }

}


// =====================================
// 9. LISTEN ERSTELLEN
// =====================================

function addListItems(list, items) {

    if (!list) return;

    list.replaceChildren();

    items.forEach(text => {

        const li = document.createElement('li');

        li.textContent = text;

        list.appendChild(li);

    });

}


// =====================================
// 10. EIGENE REZEPTE ANZEIGEN
// =====================================

function renderUserRecipes() {

    if (!recipeContainer) return;

    document.querySelectorAll('.user-created-recipe')
        .forEach(card => card.remove());

    userRecipes.forEach(recipe => {

        const column = document.createElement('div');

        column.className =
            'col-md-6 col-lg-4 recipe-item user-created-recipe';

        column.dataset.category = recipe.category || '';

        const card = document.createElement('div');

        card.className = 'recipe-card';


        // Bild

        if (recipe.image) {

            const image = document.createElement('img');

            image.src = recipe.image;

            image.alt = recipe.title;

            image.className = 'recipe-image';

            card.appendChild(image);

        }


        // Inhalt

        const body = document.createElement('div');

        body.className = 'recipe-body';


        // Titel

        const title = document.createElement('h3');

        title.className = 'recipe-title';

        title.textContent = recipe.title;


        // Informationen

        const info = document.createElement('div');

        info.className = 'recipe-info';

        info.textContent =
            `${recipe.time} | ${recipe.servings}`;


        // Beschreibung

        const description = document.createElement('p');

        description.className = 'recipe-description';

        description.textContent = recipe.description;


        // Buttons

        const buttons = document.createElement('div');

        buttons.className = 'recipe-buttons';


        // Ansehen

        const viewButton = document.createElement('button');

        viewButton.type = 'button';

        viewButton.className = 'btn-view';

        viewButton.textContent = 'Ansehen';

        viewButton.dataset.recipeId = recipe.id;


        // Bearbeiten

        const editButton = document.createElement('button');

        editButton.type = 'button';

        editButton.textContent = 'Bearbeiten';

        editButton.dataset.action = 'edit';

        editButton.dataset.recipeId = recipe.id;


        // Löschen

        const deleteButton = document.createElement('button');

        deleteButton.type = 'button';

        deleteButton.textContent = 'Löschen';

        deleteButton.dataset.action = 'delete';

        deleteButton.dataset.recipeId = recipe.id;


        buttons.append(
            viewButton,
            editButton,
            deleteButton
        );


        body.append(
            title,
            info,
            description,
            buttons
        );

        card.appendChild(body);

        column.appendChild(card);

        recipeContainer.prepend(column);

    });

}


// =====================================
// 11. NEUES REZEPT HINZUFÜGEN
// =====================================

if (newRecipeForm) {

    newRecipeForm.addEventListener('submit', function (event) {

        event.preventDefault();

        const formData = new FormData(newRecipeForm);

        const getValue = name =>
            String(formData.get(name) || '').trim();

        const splitLines = value =>
            String(value || '')
                .split(/\r?\n/)
                .map(item => item.trim())
                .filter(Boolean);


        const recipe = {

            id: Date.now().toString(),

            title: getValue('title'),

            description: getValue('description'),

            time: getValue('time'),

            servings: getValue('servings'),

            category: getValue('category'),

            image: selectedImage,

            ingredients: splitLines(
                formData.get('ingredients')
            ),

            steps: splitLines(
                formData.get('steps')
            )

        };


        // Eingaben überprüfen

        if (!recipe.title) {

            alert('Bitte gib einen Rezeptnamen ein.');

            return;

        }


        // Rezept speichern

        userRecipes.push(recipe);

        if (!saveUserRecipes()) {

            userRecipes.pop();

            return;

        }


        // Anzeige aktualisieren

        renderUserRecipes();


        // Formular zurücksetzen

        newRecipeForm.reset();

        selectedImage = '';

        if (imagePreview) {

            imagePreview.src = '';

            imagePreview.style.display = 'none';

        }


        // Erfolgsmeldung

        const status =
            document.getElementById('newRecipeStatus');

        if (status) {

            status.textContent =
                'Rezept wurde erfolgreich gespeichert!';

        }

    });

}


// =====================================
// 12. REZEPT BEARBEITEN UND LÖSCHEN
// =====================================

if (recipeContainer) {

    recipeContainer.addEventListener('click', function (event) {

        const button = event.target.closest(
            'button[data-action]'
        );

        if (!button) return;

        const id = button.dataset.recipeId;

        const recipe = userRecipes.find(
            item => String(item.id) === String(id)
        );

        if (!recipe) {

            alert('Rezept wurde nicht gefunden.');

            return;

        }


        // BEARBEITEN

        if (button.dataset.action === 'edit') {

            const newTitle = prompt(
                'Neuer Rezeptname:',
                recipe.title
            );

            if (
                newTitle === null ||
                !newTitle.trim()
            ) {

                return;

            }

            const oldTitle = recipe.title;

            recipe.title = newTitle.trim();

            if (!saveUserRecipes()) {

                recipe.title = oldTitle;

                return;

            }

            renderUserRecipes();

            alert('Rezept erfolgreich bearbeitet!');

        }


        // LÖSCHEN

        if (button.dataset.action === 'delete') {

            const confirmed = confirm(
                'Möchtest du "' +
                recipe.title +
                '" wirklich löschen?'
            );

            if (!confirmed) return;

            const oldRecipes = [...userRecipes];

            userRecipes = userRecipes.filter(
                item => String(item.id) !== String(id)
            );

            if (!saveUserRecipes()) {

                userRecipes = oldRecipes;

                return;

            }

            renderUserRecipes();

            alert('Rezept erfolgreich gelöscht!');

        }

    });

}


// =====================================
// 13. DETAILS EIGENER REZEPTE
// =====================================

if (recipeContainer) {

    recipeContainer.addEventListener('click', function (event) {

        const button = event.target.closest(
            '.btn-view[data-recipe-id]'
        );

        if (!button) return;

        const recipe = userRecipes.find(
            item => String(item.id) ===
                String(button.dataset.recipeId)
        );

        if (!recipe) return;


        // Modal-Elemente

        const modalTitle =
            document.getElementById('userRecipeModalTitle');

        const modalInfo =
            document.getElementById('userRecipeModalInfo');


        if (modalTitle) {

            modalTitle.textContent = recipe.title;

        }

        if (modalInfo) {

            modalInfo.textContent =
                `${recipe.time} | ${recipe.servings}`;

        }


        // Zutaten

        addListItems(
            document.getElementById('userRecipeModalIngredients'),
            recipe.ingredients || []
        );


        // Zubereitung

        addListItems(
            document.getElementById('userRecipeModalSteps'),
            recipe.steps || []
        );


        // Modal öffnen

        const modalElement =
            document.getElementById('userRecipeModal');

        if (modalElement) {

            bootstrap.Modal
                .getOrCreateInstance(modalElement)
                .show();

        }

    });

}


// =====================================
// 14. NEUE FOTOS
// =====================================

if (imageInput && imagePreview) {

    imageInput.addEventListener('change', function () {

        const file = this.files[0];

        if (!file) {

            selectedImage = '';

            imagePreview.style.display = 'none';

            return;

        }


        // Dateityp überprüfen

        if (!file.type.startsWith('image/')) {

            alert('Bitte wähle ein Bild aus.');

            this.value = '';

            return;

        }


        // Maximale Dateigröße: 5 MB

        if (file.size > 5 * 1024 * 1024) {

            alert('Das Bild darf maximal 5 MB groß sein.');

            this.value = '';

            return;

        }


        // Bild lesen

        const reader = new FileReader();

        reader.onload = function (event) {

            selectedImage = event.target.result;

            imagePreview.src = selectedImage;

            imagePreview.style.display = 'block';

        };

        reader.onerror = function () {

            alert('Das Bild konnte nicht geladen werden.');

        };

        reader.readAsDataURL(file);

    });

}


// =====================================
// 15. BEIM SEITENSTART
// =====================================

if (recipeContainer) {

    loadUserRecipes();

}

console.log('RecipeID JavaScript erfolgreich geladen.');
