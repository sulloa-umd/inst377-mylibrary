const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// Home page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// GET: Retrieve books
app.get('/books', async (req, res) => {
  const {data, error} = await supabase.from('books').select('*').order('created_at', {ascending: false});
  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your book data',
    });
  } else {
    res.json(data);
  }
});

// POST: Books to Supabase
app.post('/books', async(req, res) => {
  const {
    collection_id,
    title,
    author,
    openlibrary_id,
    cover_id,
    reading_status,
    rating,
    notes
  } = req.body;

  if (!collection_id || !title){
    return res.status(400).json({
      error: 'A collection ID and book title are required.'
    });
  }
  const{data, error} = await supabase.from('books').insert([{
    collection_id,
    title,
    author,
    openlibrary_id,
    cover_id,
    reading_status: reading_status || 'Want to Read',
    rating,
    notes
  }])
  .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    res.json(data);
  }
});

// GET: Search Open Library
app.get('/search', async(req, res) => {
  const query = req.query.q;
  if(!query){
    return res.status(400).json({
      error: 'Please provide a search term.'
    });
  }
  const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}`);
  if (!response.ok){
    return res.status(502).json({
      error: 'Open Library search in unavailable.'
    });
  }
  const results = await response.json();
  res.json(results.docs.slice(0,20));
});

// POST: Create a new collection
app.post('/collections', async (req, res) => {
  const {name, description, is_public} = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({
      error: 'Collection name is required.'
    });
  }

  const {data, error} = await supabase.from('collections').insert([
    {
      name: name.trim(),
      description: description || '',
      is_public: is_public ?? false
    }
  ]).select().single();

 if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to create your collection',
    });
  } else {
    res.status(201).json({
      message: 'Collection created succesfully.',
      collection: data
    });
  }
});

// GET: Retrieve all collections
app.get('/collections', async (req, res) => {
  const {data, error} = await supabase.from('collections').select('*').order('created_at', {ascending: false});
  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your collections',
    });
  }
  res.status(200).json(data);
});

// DELETE: Remove a collection and all its books
app.delete('/collections/:id', async (req, res) => {
  const {id} = req.params;
  const {error: booksError} = await supabase
    .from('books')
    .delete()
    .eq('collection_id', id);
  if (booksError) {
    return res.status(500).json({
      error: booksError.message
    });
  }
  const {data, error} = await supabase
    .from('collections')
    .delete()
    .eq('id', id)
    .select()
    .single();
  if (error) {
    return res.status(500).json({
      error: error.message
    });
  }
  res.json({
    message: 'Collection and its books deleted successfully.',
    collection: data
  });
});

// BOOK DETAILS
app.patch('/books/:id', async (req, res) => {
  const {id} = req.params;
  const { reading_status, rating, notes } = req.body;
  const updates = {};
  // Validate and add reading status if provided
  if (reading_status !== undefined) {
    const allowedStatuses = [
      'Want to Read',
      'Currently Reading',
      'Read'
    ];
    if (!allowedStatuses.includes(reading_status)) {
      return res.status(400).json({
        error: 'Invalid reading status.'
      });
    }
    updates.reading_status = reading_status;
  }
  // Validate and add rating if given
  if (rating !== undefined) {
    if (
      rating !== null &&
      (!Number.isInteger(rating) || rating < 1 || rating > 5)
    ) {
      return res.status(400).json({
        error: 'Rating must be a whole number between 1 and 5, or null.'
      });
    }
    updates.rating = rating;
  }
  // Add notes if given
  if (notes !== undefined) {
    if (notes !== null && typeof notes !== 'string') {
      return res.status(400).json({
        error: 'Notes must be text or null.'
      });
    }
    updates.notes = notes;
  }
  // Make sure there is something to update
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      error: 'No valid fields provided for update.'
    });
  }
  const { data, error } = await supabase
    .from('books')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data);
});

// Remove a book from a collection
app.delete('/books/:id', async (req, res) => {
  const {id} = req.params;
  const {data, error} = await supabase
  .from('books')
  .delete()
  .eq('id', id)
  .select()
  .single();

  if (error) {
    return res.status(500).json({error: error.message});
  }
  res.json({ message: 'Book removed succesfully.', data});
});


// Local Server
if(require.main === module){
  app.listen(port, () => {
    console.log(`MyLibrary is running at http://localhost:${port}`);
  })
}
module.exports = app;