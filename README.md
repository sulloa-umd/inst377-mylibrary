# MyLibrary – A WebApp for Readers

## Project Description

MyLibrary is a web application designed to help readers organize, manage, and keep track of their personal book collections. Using the Open Library API, users can search for books and save information about their selected titles into personalized collections.

The application allows users to manage their reading progress, rate books, and write personal notes about their saved books. Primarily a desktop browser app. 

You can also find it deployed here: [Vercel](https://sulloa-umd-inst377-mylibrary.vercel.app/)

## Features

- **Book Search:** Search for books using the Open Library API.
- **Personal Collections:** Create and manage personalized book collections.
- **Save Books:** Save searched books to selected collections.
- **Reading Status:** Track books as Want to Read, Currently Reading, or Read.
- **Book Ratings:** Rate saved books on a five-star scale.
- **Personal Notes:** Write and save personal notes for individual books.
- **Book Management:** Remove individual books from collections.
- **Collection Management:** Delete entire collections, including their associated books.
- **Homepage:** View recently added books and existing collections.

## Technologies Used

- HTML5 – Webpage structure.
- CSS – Application styling.
- JavaScript – Frontend functionality and API requests.
- Node.js – Backend runtime environment.
- Express.js – Backend server and API routes.
- Supabase – Database storage and retrieval.
- Open Library API – External book search and book information.

## APIs and Database

### Open Library API
MyLibrary uses the Open Library Search API to retrieve book information, including titles, authors, publication years, and cover identifiers.

API endpoint:
https://openlibrary.org/search.json

Book cover images:
https://covers.openlibrary.org/

### Supabase
Supabase provides database storage for the application.

The application stores:
- Book information.
- Collection names and descriptions.
- Collection visibility settings.
- Reading statuses.
- Book ratings.
- Personal notes.
- Open Library identifiers.

## Installation and Setup

1. Clone or download the project repository.
2. Open the project directory in a terminal.
3. Install the required dependencies:

   `npm install`

4. Create a `.env` file in the project root directory.
5. Configure the required environment variables:

   `SUPABASE_URL=your_supabase_project_url`

   `SUPABASE_KEY=your_supabase_key`

6. Start the application:

   `npm start`
   Or 'npm run dev' for local development.

7. Open the application in your browser:

   `http://localhost:3000`

## Project Structure

- `index.js` – Express backend and API routes.
- `public/` – Frontend application files.
- `package.json` – Project dependencies and scripts.
- `.env` – Environment variables and Supabase credentials.
- `vercel.json` – Vercel deployment configuration.

## Project Goal

The goal of MyLibrary is to provide readers with a centralized and accessible way to organize their reading.
