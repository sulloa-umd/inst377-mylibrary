async function loadRecentBooks(){
    const bookContainer = document.getElementById('recentBooks');
    const response = await fetch('/books');
    if (!response.ok){
        throw new Error('Unable to retrieve books.');
    }
    const books = await response.json();
    bookContainer.replaceChildren();
    if (books.length === 0){
        bookContainer.textContent = 'You have not added any books yet.'
        return;
    }
    books.slice(0, 5).forEach(book =>{
        const card = document.createElement('div');
        card.className = 'bookCard';
        const title = document.createElement('h3');
        title.textContent = book.title;
        const author = document.createElement('p');
        author.textContent = book.author || 'Unknown Author';
        card.appendChild(title);
        card.appendChild(author);
        if (book.cover_id) {
            const cover = document.createElement('img');
            cover.src = `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
            cover.alt = `Cover of ${book.title}`;
            card.prepend(cover);
        }
        bookContainer.appendChild(card);
    });
}

async function loadCollections(){
    const collectionContainer = document.getElementById('collections');
    const response = await fetch('/collections');
    if (!response.ok) {
        throw new Error('Unable to retrieve collections.')
    }
    const collections = await response.json();
    collectionContainer.replaceChildren();
    if (collections.length === 0){
        collectionContainer.textContent = 'You have not created any collections yet.';
        return;
    }
    collections.forEach(collection => {
        const card = document.createElement('div');
        card.className = 'collectionCard';
        const name = document.createElement('h3');
        name.textContent = collection.name;
        const description = document.createElement('p');
        description.textContent = collection.description || 'No description provided.';
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete Collection';
        deleteButton.addEventListener('click', async() => {
            await deleteCollection(collection.id, collection,name);
        });
        card.appendChild(name);
        card.appendChild(description);
        card.appendChild(deleteButton);
        collectionContainer.appendChild(card);
    });
}

async function deleteCollection(collectionId, collectionName) {
    const confirmed = confirm(`Are you sure you want to delete "${collectionName}"?\n\nThis will permanently delete the collection and all books saved inside it.`);
    if (!confirmed) return;
    const response = await fetch(`/collections/${collectionId}`, {method: 'DELETE'});
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || 'Unable to delete collection.');
    }
    alert('Collection deleted successfully!');
    await loadAvailableCollections();
    await loadSavedBooks();
}

function initalizeHomepage(){
    loadRecentBooks();
    loadCollections();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initalizeHomepage);
} else {
    initalizeHomepage();
}