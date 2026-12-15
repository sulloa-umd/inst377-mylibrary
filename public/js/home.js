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
        c
    })
}