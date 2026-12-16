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
        const statusLabel = document.createElement('label');
        statusLabel.textContent = 'Reading Status: ';
        const statusSelect = document.createElement('select');
        const statuses = [
            'Want to Read',
            'Currently Reading',
            'Read'
        ];
        statuses.forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            if (value === book.reading_status){
                option.selected = true;
            }
            statusSelect.appendChild(option);
        });
        statusSelect.addEventListener('change', () => {
            updateReadingStatus(book.id, statusSelect.value);
        });
        statusLabel.appendChild(statusSelect);
        const ratingLabel = document.createElement('label');
        ratingLabel.textContent = 'Your Rating: ';
        const ratingSelect = document.createElement('select');
        const ratings = [
            {value: '', label: 'Not Rated'},
            {value: '1', label: '1 Star'},
            {value: '2', label: '2 Stars'},
            {value: '3', label: '3 Stars'},
            {value: '4', label: '4 Stars'},
            {value: '5', label: '5 Stars'}
        ];
        ratings.forEach(rating => {
            const option = document.createElement('option');
            option.value = rating.value;
            option.textContent = rating.label;
            if (String(book.rating ?? '') === rating.value) {
                option.selected = true;
            }
            ratingSelect.appendChild(option);
        });
        ratingSelect.addEventListener('change', () => {
            updateBookDetails(book.id, {
                rating: ratingSelect.value === ''
                    ? null
                    : Number(ratingSelect.value)
            });
        });
        ratingLabel.appendChild(ratingSelect);
        const notesLabel = document.createElement('label');
        notesLabel.textContent = 'Personal Notes: ';
        const notesInput = document.createElement('textarea');
        notesInput.value = book.notes || '';
        notesInput.placeholder = 'Write your thoughts about this book...';
        const saveNotesButton = document.createElement('button');
        saveNotesButton.textContent = 'Save Notes';
        saveNotesButton.type = 'button';
        saveNotesButton.addEventListener('click', async () => {
            console.log('Saving notes for book: ', book.id);
            saveNotesButton.disabled = true;
            saveNotesButton.textContent = 'Saving. . .';
            await updateBookDetails(book.id, {
                notes: notesInput.value
            });
            saveNotesButton.disabled = false;
            saveNotesButton.textContent = 'Save Notes';
        });
        const deleteBookButton = document.createElement('button');
        deleteBookButton.type = 'button';
        deleteBookButton.textContent = 'Delete Book?'
        deleteBookButton.addEventListener('click', async ()=> {
            deleteBookButton.disabled = true;
            await removeBook(book.id);
            deleteBookButton.disabled = false;
        });
        notesLabel.appendChild(notesInput);
        card.appendChild(ratingLabel);
        card.appendChild(notesLabel);
        card.appendChild(saveNotesButton);
        card.appendChild(deleteBookButton);
        if (book.cover_id) {
            const cover = document.createElement('img');
            cover.src =
                `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
            cover.alt = `Cover of ${book.title}`;
            card.appendChild(cover);
        }
        card.appendChild(title);
        card.appendChild(author);
        card.appendChild(statusLabel);
        container.appendChild(card);
    });

}

async function updateReadingStatus(bookId, newStatus){
    const response = await fetch(`/books/${bookId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({reading_status: newStatus})
    });
    const result = await response.json();
    if (!response.ok){
        throw new Error(result.error || 'Unable to update reading status.');
    }
    console.log('Reading status updated successfully.');
    await loadSavedBooks();
}

async function updateBookDetails(bookId, updates) {
  try {
    console.log('1. Starting book update:', bookId, updates);
    const response = await fetch(`/books/${bookId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates)
    });
    console.log('2. Backend responded with status:', response.status);
    const result = await response.json();
    console.log('3. Backend response data:', result);
    if (!response.ok) {
      throw new Error(result.error || 'Unable to update book.');
    }
    alert('Book information updated successfully!');
    console.log('4. Starting saved books refresh...');
    await loadSavedBooks();
    console.log('5. Saved books refresh completed.');
    return true;
  } catch (error) {
    console.error('Book update failed:', error);
    alert(error.message);
    return false;
  }
}

async function removeBook(bookId) {
    const confirmed = confirm('Are you sure you want to remove this book from the collection?');
    if (!confirmed) return;
    const response = await fetch (`/books/${bookId}`, {method: 'DELETE'});
    const result = await response.json();
    if (!response.ok){
        throw new Error(result.error || 'Unable to remove book.');
    }
    alert('Book removed succesfully!');
    await loadSavedBooks();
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