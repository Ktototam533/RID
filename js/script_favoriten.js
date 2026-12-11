
        // Rezepte Datenbank
        const recipes = [
            {
                id: 1,
                title: 'Pasta Primavera',
                image: 'https://cdn.penny.de/dam/jcr:a7841bb9-4b1a-4f64-ba82-e8f65b44ca12/OnePotPasta%20I%20Foto%20Jennifer%20Braun-2222-45.jpeg?impolicy=penny&imwidth=800',
                time: '20 Min',
                portions: '4 Portionen',
                description: 'Eine leichte und frische Pasta mit saisonalem Gemüse.'
            },
            {
                id: 2,
                title: 'Caesar Salad',
                image: 'https://natashaskitchen.com/wp-content/uploads/2019/01/Caesar-Salad-Recipe-3-1024x1536.jpg',
                time: '15 Min',
                portions: '2 Portionen',
                description: 'Klassischer Salat mit knusprigen Croutons.'
            },
            {
                id: 3,
                title: 'Buddha Bowl',
                image: 'https://cdn.loveandlemons.com/wp-content/uploads/2020/06/IMG_25462.jpg',
                time: '25 Min',
                portions: '1 Portion',
                description: 'Nährstoffreich und lecker.'
            },
            {
                id: 4,
                title: 'Gemüse Stir Fry',
                image: 'https://www.chriskochtuete.de/wp-content/uploads/2020/05/stir-fry-Brokkoli--scaled.jpg',
                time: '18 Min',
                portions: '3 Portionen',
                description: 'Schnelles und gesundes asiatisches Gericht mit knackigem Gemüse.'
            },
            {
                id: 5,
                title: 'Hummus Toast',
                image: 'https://th.bing.com/th/id/OIP.Qz3AD1iwAclRIOmnW-ChgwHaJQ?w=208&h=260&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
                time: '10 Min',
                portions: '2 Portionen',
                description: 'Schnelle und gesunde Snack-Idee mit Hummus und frischem Gemüse.'
            },
            {
                id: 6,
                title: 'Grüner Smoothie',
                image: 'https://th.bing.com/th/id/OIP.l04B894PvjptloA7zq8DjwHaE3?w=297&h=195&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
                time: '5 Min',
                portions: '1 Portion',
                description: 'Energiespendendes Getränk mit Spinat, Banane und Mandelmilch.'
            }
        ];

        // Favoriten aus LocalStorage laden
        function loadFavorites() {
            const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
            const container = document.getElementById('favoritesContainer');
            const emptyMessage = document.getElementById('emptyMessage');

            container.innerHTML = '';

            if (favorites.length === 0) {
                emptyMessage.style.display = 'block';
                return;
            }

            emptyMessage.style.display = 'none';

            favorites.forEach(recipeId => {
                const recipe = recipes.find(r => r.id === recipeId);
                if (recipe) {
                    const html = `
                        <div class="col-md-6 col-lg-4">
                            <div class="recipe-card">
                                <img src="${recipe.image}" alt="${recipe.title}" class="recipe-image">
                                <div class="recipe-body">
                                    <h3 class="recipe-title">${recipe.title}</h3>
                                    <div class="recipe-info">
                                        <span><i class="fas fa-clock"></i> ${recipe.time}</span>
                                        <span><i class="fas fa-users"></i> ${recipe.portions}</span>
                                    </div>
                                    <p class="recipe-description">${recipe.description}</p>
                                    <div class="recipe-buttons">
                                        <button class="btn-view">Ansehen</button>
                                        <button class="btn-remove" onclick="removeFavorite(${recipe.id})">
                                            <i class="fas fa-trash"></i> Entfernen
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                    container.innerHTML += html;
                }
            });
        }

        // Favorit entfernen
        function removeFavorite(recipeId) {
            let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
            favorites = favorites.filter(id => id !== recipeId);
            localStorage.setItem('favorites', JSON.stringify(favorites));
            loadFavorites();
        }

        // Beim Laden ausführen
        loadFavorites();
    