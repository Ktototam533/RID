
        // Artikel laden
        function loadItems() {
             const items = JSON.parse(localStorage.getItem('shoppingList') || '[]');
    const list = document.getElementById('shoppingList');

    // Leere Liste anzeigen
    if (items.length === 0) {
        list.innerHTML = `
            <div class="empty-message">
                <i class="fas fa-shopping-basket"></i>
                <p>Deine Einkaufsliste ist leer</p>
                <p style="font-size: 0.9rem; margin-top: 10px;">Füge Artikel hinzu um zu beginnen</p>
            </div>
        `;
        updateStats();
        return;
    }

    // Liste komplett neu rendern
    list.innerHTML = '';

    items.forEach((item, index) => {
        const html = `
            <div class="list-item ${item.completed ? 'completed' : ''}">
                <input type="checkbox" ${item.completed ? 'checked' : ''} onchange="toggleItem(${index})">
                <span>${item.name}</span>
                <button onclick="deleteItem(${index})">
                    <i class="fas fa-trash"></i> Löschen
                </button>
            </div>
        `;
        list.innerHTML += html;
    });

    updateStats();
}
        

        // Artikel hinzufügen
        function addItem() {
            const input = document.getElementById('itemInput');
            const value = input.value.trim();

            if (!value) {
                alert('Bitte gib einen Artikel ein!');
                return;
            }

            let items = JSON.parse(localStorage.getItem('shoppingList') || '[]');
            items.push({ name: value, completed: false });
            localStorage.setItem('shoppingList', JSON.stringify(items));

            input.value = '';
            loadItems();
        }

        // Artikel abhaken
        function toggleItem(index) {
            let items = JSON.parse(localStorage.getItem('shoppingList') || '[]');
            items[index].completed = !items[index].completed;
            localStorage.setItem('shoppingList', JSON.stringify(items));
            loadItems();
        }

        // Artikel löschen
        function deleteItem(index) {
            let items = JSON.parse(localStorage.getItem('shoppingList') || '[]');
            items.splice(index, 1);
            localStorage.setItem('shoppingList', JSON.stringify(items));
            loadItems();
        }

        // Gekaufte löschen
        function clearChecked() {
            let items = JSON.parse(localStorage.getItem('shoppingList') || '[]');
            items = items.filter(item => !item.completed);
            localStorage.setItem('shoppingList', JSON.stringify(items));
            loadItems();
        }

        // Alles löschen
        function clearAll() {
            if (confirm('Willst du wirklich alle Artikel löschen?')) {
                localStorage.removeItem('shoppingList');
                loadItems();
            }
        }

        // Statistiken aktualisieren
        function updateStats() {
            const items = JSON.parse(localStorage.getItem('shoppingList') || '[]');
            const completed = items.filter(item => item.completed).length;

            document.getElementById('totalItems').textContent = items.length;
            document.getElementById('checkedItems').textContent = completed;
            document.getElementById('remainingItems').textContent = items.length - completed;
        }

        // Drucken
        function printList() {
            window.print();
        }

        // Enter zum Hinzufügen
        document.getElementById('itemInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addItem();
            }
        });

        // Beim Laden ausführen
        loadItems();
