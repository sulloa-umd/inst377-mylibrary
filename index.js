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
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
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
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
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
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.status(201).json({
      message: 'Collection created succesfully.',
      collection: data
    });
  }
});

// GET: Retrieve all collections
app.get('/collections', async (req, res) => {
  const {data, error} = await supabase.from('collections').select('*').order('created_at', {asecending: false});
  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your collections',
    });
  }
  res.status(200).json(data);
});

// Local Server
if(require.main === module){
  app.listen(port, () => {
    console.log(`MyLibrary is running at http://localhost:${port}`);
  })
}

module.exports = app;