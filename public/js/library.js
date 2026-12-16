let availableCollections = [];

async function searchBooks(query) {
    const resultsContainer = document.getElementById('searchResults');
    resultsContainer.textContent = 'Searching for books...';
    const response = await fetch(
        `/search?q=${encodeURIComponent(query)}`
    );
    if (!response.ok) {
        throw new Error('Book search failed.');
    }
    const books = await response.json();
    resultsContainer.replaceChildren();
    if (books.length === 0) {
        resultsContainer.textContent = 'No books found.';
        return;
    }
    books.forEach(book => {
        const card = document.createElement('div');
        card.className = 'searchCard';
        const title = document.createElement('h3');
        title.textContent = book.title || 'Untitled';
        const author = document.createElement('p');
        author.textContent = book.author_name?.join(', ') || 'Unknown author';
        const year = document.createElement('p');
        year.textContent = book.first_publish_year ? `First published: ${book.first_publish_year}`: 'Publication year unavailable';
        if (book.cover_id) {
            const cover = document.createElement('img');
            cover.src = `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
            cover.alt = `Cover of ${book.title || 'book'}`;
            card.appendChild(cover);
        }
        const collectionSelect = document.createElement('select');
        availableCollections.forEach(collection => {
            const option = document.createElement('option');
            option.value = collection.id;
            option.textContent = collection.name;
            collectionSelect.appendChild(option);
        });
        const saveButton = document.createElement('button');
        saveButton.type = 'button';
        saveButton.textContent = 'Save to Collection';
        saveButton.className = 'mainButton';
        if (availableCollections.length === 0) {
            saveButton.disabled = true;
            saveButton.textContent = 'Create a collection first';
        } else {
            saveButton.addEventListener('click', () => {
                saveBook(book, collectionSelect.value);
            });
        }
        card.appendChild(title);
        card.appendChild(author);
        card.appendChild(year);
        card.appendChild(collectionSelect);
        card.appendChild(saveButton);
        resultsContainer.appendChild(card);
    });

}

async function loadAvailableCollections() {
    const response = await fetch('/collections');
    if (!response.ok) {
        throw new Error('Unable to retrieve collections.');
    }
    availableCollections = await response.json();
}

async function createCollection(event) {
    event.preventDefault();
    const name = document.getElementById('collectionName').value;
    const description = document.getElementById('collectionDescription').value;
    const isPublic = document.getElementById('collectionPublic').checked;
    const message = document.getElementById('collectionMessage');
    const response = await fetch('/collections', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name: name,
            description: description,
            is_public: isPublic
        })
    });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || 'Collection creation failed.');
    }
    message.textContent = 'Collection created successfully!';
    document.getElementById('collectionForm').reset();
    await loadAvailableCollections();
    await loadSavedBooks();
    }


async function saveBook(book, collectionId) {
    const response = await fetch('/books', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            collection_id: collectionId,
            title: book.title || 'Untitled',
            author: book.author_name?.join(', ') || 'Unknown author',
            openlibrary_id: book.key,
            cover_id: book.cover_i ?? null,
            reading_status: 'Want to Read'
        })
    });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || 'Unable to save book.');
    }
    alert('Book saved successfully!');
    await loadSavedBooks();

} 

async function loadSavedBooks() {
    const container = document.getElementById('savedBooks');
    const response = await fetch('/books');
    if (!response.ok) {
        throw new Error('Unable to retrieve saved books.');
    }
    const books = await response.json();
    container.replaceChildren();
    if (books.length === 0) {
        container.textContent = 'You have not saved any books yet.';
        return;
    }
    books.forEach(book => {
        const card = document.createElement('div');
        card.className = 'savedBookCard';
        const title = document.createElement('h3');
        title.textContent = book.title;
        const author = document.createElement('p');
        author.textContent = book.author || 'Unknown author';
        const status = document.createElement('p');
        status.textContent =
            `Reading status: ${book.reading_status || 'Not specified'}`;

        if (book.cover_id) {
            const cover = document.createElement('img');
            cover.src =
                `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
            cover.alt = `Cover of ${book.title}`;
            card.appendChild(cover);
        }
        card.appendChild(title);
        card.appendChild(author);
        card.appendChild(status);
        container.appendChild(card);
    });

} 

async function initializeLibrary() {
await loadAvailableCollections();
await loadSavedBooks();
document.getElementById('searchForm')
    .addEventListener('submit', event => {
        event.preventDefault();
        const query =
            document.getElementById('searchInput').value.trim();
        if (query) {
            searchBooks(query);
        }
    });
document.getElementById('collectionForm')
    .addEventListener('submit', createCollection);
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', initializeLibrary);
} else {
initializeLibrary();
}