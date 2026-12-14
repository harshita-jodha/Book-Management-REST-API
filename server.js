/**
 * Book Management REST API
 * Elevate Labs - Web Development Internship (Task 3)
 *
 * A simple CRUD API built with Node.js and Express.
 * Data is stored in memory (a JavaScript array), so it resets on restart.
 *
 * Besides the JSON API (/books), the server also serves a small web dashboard
 * from the "public" folder so the API can be used visually in the browser.
 */

const path = require("path");
const express = require("express");

const app = express();
const PORT = 3000;

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

// Parse incoming JSON request bodies and make them available as req.body
app.use(express.json());

// Serve the dashboard (public/index.html, CSS and JS) at http://localhost:3000/
app.use(express.static(path.join(__dirname, "public")));

// ---------------------------------------------------------------------------
// In-memory data store
// ---------------------------------------------------------------------------

let books = [];
let nextId = 1; // Auto-incrementing ID so every book gets a unique ID

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

/**
 * Checks that a value is a non-empty string (ignoring surrounding spaces).
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Validates the request body for creating/updating a book.
 * Returns an error message string, or null if the body is valid.
 */
function validateBookBody(body) {
  if (!body || typeof body !== "object") {
    return "Request body must be valid JSON with 'title' and 'author'.";
  }
  if (!isNonEmptyString(body.title)) {
    return "'title' is required and must be a non-empty string.";
  }
  if (!isNonEmptyString(body.author)) {
    return "'author' is required and must be a non-empty string.";
  }
  return null;
}

/**
 * Converts the :id route parameter into a positive integer.
 * Returns null if the ID is not a valid positive whole number.
 */
function parseId(idParam) {
  if (!/^\d+$/.test(idParam)) return null;
  const id = Number(idParam);
  return id > 0 ? id : null;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// GET /books - return all books
app.get("/books", (req, res) => {
  res.status(200).json({ count: books.length, books });
});

// POST /books - add a new book
app.post("/books", (req, res) => {
  const body = req.body || {};
  const error = validateBookBody(body);
  if (error) {
    return res.status(400).json({ error });
  }

  const newBook = {
    id: nextId++,
    title: body.title.trim(),
    author: body.author.trim(),
  };
  books.push(newBook);

  res.status(201).json({ message: "Book added successfully.", book: newBook });
});

// PUT /books/:id - update an existing book
app.put("/books/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res
      .status(400)
      .json({ error: "Invalid book ID. ID must be a positive whole number." });
  }

  const book = books.find((b) => b.id === id);
  if (!book) {
    return res.status(404).json({ error: `Book with ID ${id} not found.` });
  }

  const body = req.body || {};
  const error = validateBookBody(body);
  if (error) {
    return res.status(400).json({ error });
  }

  book.title = body.title.trim();
  book.author = body.author.trim();

  res.status(200).json({ message: "Book updated successfully.", book });
});

// DELETE /books/:id - remove a book
app.delete("/books/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res
      .status(400)
      .json({ error: "Invalid book ID. ID must be a positive whole number." });
  }

  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Book with ID ${id} not found.` });
  }

  const [deletedBook] = books.splice(index, 1);

  res
    .status(200)
    .json({ message: "Book deleted successfully.", book: deletedBook });
});

// ---------------------------------------------------------------------------
// Error handling
// ---------------------------------------------------------------------------

// Unknown routes -> 404
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
});

// Central error handler (must have 4 arguments so Express treats it as an error handler)
app.use((err, req, res, next) => {
  // Malformed JSON sent by the client
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`Book Management API running at http://localhost:${PORT}`);
});
