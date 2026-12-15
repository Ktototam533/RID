
'use strict';

// =====================================
// 1. SERVICE WORKER
// =====================================

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
        .then(reg => {
            console.log('Service Worker registriert:', reg);
        })
        .catch(err => {
            console.error('Service Worker Fehler:', err);
        });
}



// =====================================
// 2. KATEGORIEN-FILTER
// =====================================

document.querySelectorAll('.filter-btn').forEach(button => {

    button.addEventListener('click', function() {

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        this.classList.add('active');

        const category = this.dataset.filter;

        const recipeItems = document.querySelectorAll('.recipe-item');

        recipeItems.forEach(recipe => {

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

// Statische Rezepte
const recipes = [
    { title: 'Pasta Primavera' },
    { title: 'Caesar Salad' },
    { title: 'Buddha Bowl' },
    { title: 'Gemüse Stir Fry' },
    { title: 'Hummus Toast' },
    { title: 'Grüner Smoothie' }
];

document.querySelectorAll('.btn-favorite').forEach(btn => {

    btn.addEventListener('click', function(event) {

        event.preventDefault();

        this.classList.toggle('active');

        const recipeTitle = this.closest('.recipe-card')
            .querySelector('.recipe-title')
            .textContent.trim();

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

    ctaButton.addEventListener('click', function() {

        document.querySelector('#recipeContainer')
            .scrollIntoView({
                behavior: 'smooth'
            });

    });

}


// =====================================
// 5. KI-REZEPTVORSCHLÄGE
// =====================================

// Deine bisherige KI-API bleibt erhalten.
const AI_API_URL = 'https://rid-cmls.onrender.com/api/recipe';

const recipeModalElement = document.getElementById('recipeModal');

const recipeModal = recipeModalElement
    ? bootstrap.Modal.getOrCreateInstance(recipeModalElement)
    : null;

document.querySelectorAll('.btn-view').forEach(button => {

    button.addEventListener('click', async function() {

        const card = this.closest('.recipe-card');

        const title = card.querySelector('.recipe-title')
            .textContent.trim();

        document.getElementById('recipeModalLabel').textContent = title;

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

                body: JSON.stringify({ title })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || 'Fehler bei der Anfrage.'
                );
            }

            document.getElementById('recipeTime').textContent =
                data.time;

            document.getElementById('recipeServings').textContent =
                data.servings;

            function fillList(id, items) {

                const list = document.getElementById(id);

                list.replaceChildren(
                    ...items.map(text => {

                        const li = document.createElement('li');

                        li.textContent = text;

                        return li;

                    })
                );

            }

            fillList('recipeIngredients', data.ingredients);
            fillList('recipeSteps', data.steps);

            document.getElementById('recipeStatus').textContent =
                'KI-Rezeptvorschlag – Angaben bitte prüfen.';

        } catch (error) {

            console.error(error);

            document.getElementById('recipeStatus').textContent =
                'Rezept konnte nicht geladen werden.';

        }

    });

});



// =====================================
// 6. EIGENE REZEPTE – LOCAL STORAGE
// =====================================

const STORAGE_KEY = 'rezeptID_userRecipes';

const recipeContainer = document.getElementById('recipeContainer');
const newRecipeForm = document.getElementById('newRecipeForm');

let userRecipes = [];

function saveUserRecipes() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(userRecipes)
        );
        return true;
    } catch (error) {
        console.error(error);
        alert('Speicher voll. Bitte verwende ein kleineres Foto.');
        return false;
    }
}


// =====================================
// 7. REZEPTE LADEN
// =====================================

function loadUserRecipes() {
    try {
        userRecipes = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || '[]'
        );

        renderUserRecipes();

    } catch (error) {
        console.error('Fehler beim Laden:', error);
        userRecipes = [];
    }
}


// =====================================
// 8. LISTEN ERSTELLEN
// =====================================

function addListItems(list, items) {
    list.replaceChildren();

    items.forEach(text => {
        const li = document.createElement('li');
        li.textContent = text;
        list.appendChild(li);
    });
}


// =====================================
// 9. EIGENE REZEPTE ANZEIGEN
// =====================================

function renderUserRecipes() {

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

        const body = document.createElement('div');
        body.className = 'recipe-body';

        const title = document.createElement('h3');
        title.className = 'recipe-title';
        title.textContent = recipe.title;

        const info = document.createElement('div');
        info.className = 'recipe-info';
        info.textContent =
            `${recipe.time} | ${recipe.servings}`;

        const description = document.createElement('p');
        description.className = 'recipe-description';
        description.textContent = recipe.description;

        const buttons = document.createElement('div');
        buttons.className = 'recipe-buttons';

        const viewButton = document.createElement('button');
        viewButton.type = 'button';
        viewButton.className = 'btn-view';
        viewButton.textContent = 'Ansehen';
        viewButton.dataset.recipeId = recipe.id;

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.textContent = 'Bearbeiten';
        editButton.dataset.action = 'edit';
        editButton.dataset.recipeId = recipe.id;

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Löschen';
        deleteButton.dataset.action = 'delete';
        deleteButton.dataset.recipeId = recipe.id;

        buttons.append(viewButton, editButton, deleteButton);

        body.append(title, info, description, buttons);
        card.appendChild(body);
        column.appendChild(card);

        recipeContainer.prepend(column);
    });
}


// =====================================
// 10. NEUES REZEPT HINZUFÜGEN
// =====================================

if (newRecipeForm) {

    newRecipeForm.addEventListener('submit', function(event) {

        event.preventDefault();

        const formData = new FormData(newRecipeForm);

        const splitLines = value =>
            value.split(/\r?\n/)
                .map(item => item.trim())
                .filter(Boolean);

        const recipe = {

            id: Date.now().toString(),

            title: formData.get('title').trim(),

            description: formData.get('description').trim(),

            time: formData.get('time').trim(),

            servings: formData.get('servings').trim(),

            category: formData.get('category'),

            // Das ausgewählte Foto
            image: selectedImage,

            ingredients: splitLines(
                formData.get('ingredients')
            ),

            steps: splitLines(
                formData.get('steps')
            )
        };

        userRecipes.push(recipe);

        if (!saveUserRecipes()) {
            userRecipes.pop();
            return;
        }

        renderUserRecipes();

        newRecipeForm.reset();

        selectedImage = '';

        if (imagePreview) {
            imagePreview.src = '';
            imagePreview.style.display = 'none';
        }

        document.getElementById('newRecipeStatus').textContent =
            'Rezept wurde erfolgreich gespeichert!';

    });
}



 // =====================================
 // 11. REZEPT BEARBEITEN UND LÖSCHEN
 // =====================================

 recipeContainer.addEventListener('click', function(event) {

    const button = event.target.closest('button[data-action]');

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

        if (newTitle === null || !newTitle.trim()) {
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
            'Möchtest du "' + recipe.title + '" wirklich löschen?'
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



// =====================================
// 13. DETAILS EIGENER REZEPTE
// =====================================

recipeContainer.addEventListener('click', function(event) {

    const button = event.target.closest(
        '.btn-view[data-recipe-id]'
    );

    if (!button) return;

    const recipe = userRecipes.find(
        item => item.id === button.dataset.recipeId
    );

    if (!recipe) return;

    document.getElementById('userRecipeModalTitle').textContent =
        recipe.title;

    document.getElementById('userRecipeModalInfo').textContent =
        `${recipe.time} | ${recipe.servings}`;

    addListItems(
        document.getElementById('userRecipeModalIngredients'),
        recipe.ingredients || []
    );

    addListItems(
        document.getElementById('userRecipeModalSteps'),
        recipe.steps || []
    );

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById('userRecipeModal')
    ).show();

});


// =====================================
// 14. BEIM SEITENSTART
// =====================================

if (recipeContainer) {
    loadUserRecipes();
}


// =====================================
// 15. Neue Fotos
// =====================================

const imageInput = document.getElementById("newRecipeImage");
const imagePreview = document.getElementById("imagePreview");

let selectedImage = "";

if (imageInput && imagePreview) {

    imageInput.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) {
            selectedImage = "";
            imagePreview.style.display = "none";
            return;
        }

        if (!file.type.startsWith("image/")) {
            alert("Bitte wähle ein Bild aus.");
            this.value = "";
            return;
        }

        // Maximal 5 MB
        if (file.size > 5 * 1024 * 1024) {
            alert("Das Bild darf maximal 5 MB groß sein.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            selectedImage = event.target.result;
            imagePreview.src = selectedImage;
            imagePreview.style.display = "block";
        };

        reader.readAsDataURL(file);
    });
}

