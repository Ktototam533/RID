

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/RID/sw.js')
            .then(reg => {
                console.log('✅ Service Worker зареєстрований:', reg);
            })
            .catch(err => {
                console.log('❌ Service Worker помилка:', err);
            });
    }



    // Filter Funktion
    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', function() {
            // Aktiver Button
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Filter Rezepte
            const category = this.dataset.filter;
            const recipes = document.querySelectorAll('.recipe-item');

            recipes.forEach(recipe => {
                if (category === 'all') {
                   recipe.style.display = 'block';
                } else {
                    if (recipe.dataset.category === category) {
                        recipe.style.display = 'block';
                    } else {
                        recipe.style.display = 'none';
                    }
                }
            });
        });
    });

    // Favoriten Funktion
      
document.querySelectorAll('.btn-favorite').forEach(btn => {
btn.addEventListener('click', function(e) {
    e.preventDefault();
    this.classList.toggle('active');
    
    // Ermittle welches Rezept
    const recipeTitle = this.closest('.recipe-card').querySelector('.recipe-title').textContent;
    const recipeId = recipes.findIndex(r => r.title === recipeTitle) + 1;
    
    // Speichere in LocalStorage
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    if (this.classList.contains('active')) {
        if (!favorites.includes(recipeId)) {
            favorites.push(recipeId);
        }
    } else {
        favorites = favorites.filter(id => id !== recipeId);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
});
});

// Rezepte Datenbank
const recipes = [
{ title: 'Pasta Primavera' },
{ title: 'Caesar Salad' },
{ title: 'Buddha Bowl' },
{ title: 'Gemüse Stir Fry' },
{ title: 'Hummus Toast' },
{ title: 'Grüner Smoothie' }
];

    // CTA Button
    document.querySelector('.btn-cta').addEventListener('click', function() {
        document.querySelector('#recipeContainer').scrollIntoView({ behavior: 'smooth' });
    });





const API_URL = "https://rid-cmls.onrender.com/api/recipe";

const recipeModal = bootstrap.Modal.getOrCreateInstance(

    document.getElementById("recipeModal")

);

document.querySelectorAll(".btn-view").forEach(button => {

    button.addEventListener("click", async function () {

        const card = this.closest(".recipe-card");

        const title = card.querySelector(".recipe-title").textContent.trim();

        document.getElementById("recipeModalLabel").textContent = title;

        document.getElementById("recipeStatus").textContent = "Rezept wird erstellt …";

        document.getElementById("recipeTime").textContent = "";

        document.getElementById("recipeServings").textContent = "";

        document.getElementById("recipeIngredients").replaceChildren();

        document.getElementById("recipeSteps").replaceChildren();

        recipeModal.show();

        try {

            const response = await fetch(API_URL, {

                method: "POST",

                headers: { "Content-Type": "application/json" },

                body: JSON.stringify({ title })

            });

            const data = await response.json();

            if (!response.ok) {

                throw new Error(data.error || "Помилка запиту");

            }

            document.getElementById("recipeTime").textContent = data.time;

            document.getElementById("recipeServings").textContent = data.servings;

            function fillList(id, items) {

                const list = document.getElementById(id);

                list.replaceChildren(...items.map(text => {

                    const li = document.createElement("li");

                    li.textContent = text;

                    return li;

                }));

            }

            fillList("recipeIngredients", data.ingredients);

            fillList("recipeSteps", data.steps);

            document.getElementById("recipeStatus").textContent =

                "KI-Rezeptvorschlag – Angaben bitte prüfen.";

        } catch (error) {

            console.error(error);

            document.getElementById("recipeStatus").textContent =

                "Rezept konnte nicht geladen werden. Bitte später erneut versuchen.";

        }

    });

});

// Eigene Rezepte im Browser speichern

const userRecipesKey = "rezeptid-user-recipes";

const recipeContainer = document.getElementById("recipeContainer");

const newRecipeForm = document.getElementById("newRecipeForm");

function getUserRecipes() {

try {

    return JSON.parse(localStorage.getItem(userRecipesKey) || "[]");

} catch {

    return [];

}

}

function addListItems(list, items) {

list.replaceChildren();

items.forEach(text => {

    const li = document.createElement("li");

    li.textContent = text;

    list.appendChild(li);

});

}

function renderUserRecipes() {

document.querySelectorAll(".user-created-recipe").forEach(card => card.remove());

getUserRecipes().forEach(recipe => {

    const column = document.createElement("div");

    column.className = "col-md-6 col-lg-4 recipe-item user-created-recipe";

    column.dataset.category = recipe.category;

    const card = document.createElement("div");

    card.className = "recipe-card";

    if (recipe.image) {

        const image = document.createElement("img");

        image.src = recipe.image;

        image.alt = recipe.title;

        image.className = "recipe-image";

        card.appendChild(image);

    }

    const body = document.createElement("div");

    body.className = "recipe-body";

    const title = document.createElement("h3");

    title.className = "recipe-title";

    title.textContent = recipe.title;

    const info = document.createElement("div");

    info.className = "recipe-info";

    info.textContent = `${recipe.time} | ${recipe.servings}`;

    const description = document.createElement("p");

    description.className = "recipe-description";

    description.textContent = recipe.description;

    const buttons = document.createElement("div");

    buttons.className = "recipe-buttons";

    const viewButton = document.createElement("button");

    viewButton.type = "button";

    viewButton.className = "btn-view";

    viewButton.textContent = "Ansehen";

    viewButton.dataset.recipeId = recipe.id;

    buttons.appendChild(viewButton);

    body.append(title, info, description, buttons);

    card.appendChild(body);

    column.appendChild(card);

    recipeContainer.prepend(column);

});

}

// Neues Rezept speichern

newRecipeForm.addEventListener("submit", function (event) {

event.preventDefault();

const formData = new FormData(newRecipeForm);

const splitLines = value =>

    value.split(/\r?\n/).map(item => item.trim()).filter(Boolean);

const recipe = {

    id: `user-${Date.now()}`,

    title: formData.get("title").trim(),

    description: formData.get("description").trim(),

    time: formData.get("time").trim(),

    servings: formData.get("servings").trim(),

    category: formData.get("category"),

    image: formData.get("image").trim(),

    ingredients: splitLines(formData.get("ingredients")),

    steps: splitLines(formData.get("steps"))

};

const recipes = getUserRecipes();

recipes.push(recipe);

try {

    localStorage.setItem(userRecipesKey, JSON.stringify(recipes));

} catch (error) {

    document.getElementById("newRecipeStatus").textContent =

        "Rezept konnte nicht gespeichert werden.";

    console.error(error);

    return;

}

newRecipeForm.reset();

document.getElementById("newRecipeStatus").textContent =

    "Rezept wurde hinzugefügt.";

renderUserRecipes();



});

// Details des eigenen Rezepts anzeigen

recipeContainer.addEventListener("click", function (event) {

const button = event.target.closest(".btn-view[data-recipe-id]");

if (!button) return;

const recipe = getUserRecipes().find(item => item.id === button.dataset.recipeId);

if (!recipe) return;

document.getElementById("userRecipeModalTitle").textContent = recipe.title;

document.getElementById("userRecipeModalInfo").textContent =

    `${recipe.time} | ${recipe.servings}`;

addListItems(

    document.getElementById("userRecipeModalIngredients"),

    recipe.ingredients

);

addListItems(

    document.getElementById("userRecipeModalSteps"),

    recipe.steps

);

bootstrap.Modal

    .getOrCreateInstance(document.getElementById("userRecipeModal"))

    .show();

});

renderUserRecipes();

