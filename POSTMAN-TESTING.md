# Postman Testing Guide

Base URL: `http://localhost:3000`

## Before you start

1. Open a terminal in the project folder and run `npm start`.
2. Open Postman.
3. *(Optional)* Import `Book-Management-API.postman_collection.json` via **Import** to get every request below ready-made.

> The server stores data in memory. **Restart the server** (`Ctrl + C`, then `npm start`) to get a clean, empty list with IDs starting at 1.

## How to create a request in Postman

1. Click **New → HTTP** (or the `+` tab).
2. Choose the method (GET/POST/PUT/DELETE) from the dropdown.
3. Enter the URL.
4. For POST/PUT: open the **Body** tab → select **raw** → choose **JSON** in the dropdown on the right → paste the JSON. (Postman then sets `Content-Type: application/json` automatically.)
5. Click **Send** and check the **status code** and **response body**.

---

## Recommended test order

Follow this order on a freshly started server so the IDs match.

### Test 1 — GET all books when empty

| | |
|--|--|
| Method | `GET` |
| URL | `http://localhost:3000/books` |
| Headers | none |
| Body | none |

**Expected: `200 OK`**
```json
{ "count": 0, "books": [] }
```

### Test 2 — POST: add a book

| | |
|--|--|
| Method | `POST` |
| URL | `http://localhost:3000/books` |
| Headers | `Content-Type: application/json` |

Body:
```json
{ "title": "Clean Code", "author": "Robert C. Martin" }
```

**Expected: `201 Created`**
```json
{
  "message": "Book added successfully.",
  "book": { "id": 1, "title": "Clean Code", "author": "Robert C. Martin" }
}
```

Add two more books (send each separately):
```json
{ "title": "The Pragmatic Programmer", "author": "Andrew Hunt" }
```
```json
{ "title": "Atomic Habits", "author": "James Clear" }
```
They receive IDs `2` and `3`.

### Test 3 — GET all books

`GET http://localhost:3000/books` → **`200 OK`**
```json
{
  "count": 3,
  "books": [
    { "id": 1, "title": "Clean Code", "author": "Robert C. Martin" },
    { "id": 2, "title": "The Pragmatic Programmer", "author": "Andrew Hunt" },
    { "id": 3, "title": "Atomic Habits", "author": "James Clear" }
  ]
}
```

### Test 4 — PUT: update a book

| | |
|--|--|
| Method | `PUT` |
| URL | `http://localhost:3000/books/1` |
| Headers | `Content-Type: application/json` |

Body:
```json
{ "title": "Clean Code (2nd Edition)", "author": "Robert C. Martin" }
```

**Expected: `200 OK`**
```json
{
  "message": "Book updated successfully.",
  "book": { "id": 1, "title": "Clean Code (2nd Edition)", "author": "Robert C. Martin" }
}
```

### Test 5 — DELETE: remove a book

| | |
|--|--|
| Method | `DELETE` |
| URL | `http://localhost:3000/books/2` |
| Headers | none |
| Body | none |

**Expected: `200 OK`**
```json
{
  "message": "Book deleted successfully.",
  "book": { "id": 2, "title": "The Pragmatic Programmer", "author": "Andrew Hunt" }
}
```

Then run `GET /books` again to confirm only books 1 and 3 remain.

---

## Negative test cases

| # | Test | Request | Expected status | Expected response |
|---|------|---------|-----------------|-------------------|
| N1 | POST without title | `POST /books` body `{ "author": "Someone" }` | `400` | `{ "error": "'title' is required and must be a non-empty string." }` |
| N2 | POST without author | `POST /books` body `{ "title": "Some Book" }` | `400` | `{ "error": "'author' is required and must be a non-empty string." }` |
| N3 | POST with blank title | `POST /books` body `{ "title": "   ", "author": "Someone" }` | `400` | `{ "error": "'title' is required and must be a non-empty string." }` |
| N4 | PUT non-existing book | `PUT /books/99` body `{ "title": "A", "author": "B" }` | `404` | `{ "error": "Book with ID 99 not found." }` |
| N5 | DELETE non-existing book | `DELETE /books/99` | `404` | `{ "error": "Book with ID 99 not found." }` |
| N6 | GET when list is empty | restart server, then `GET /books` | `200` | `{ "count": 0, "books": [] }` |
| N7 | Invalid ID | `DELETE /books/abc` | `400` | `{ "error": "Invalid book ID. ID must be a positive whole number." }` |
| N8 | Malformed JSON | `POST /books` with raw body `{"title":` | `400` | `{ "error": "Invalid JSON in request body." }` |
| N9 | PUT with missing author | `PUT /books/1` body `{ "title": "A" }` | `400` | `{ "error": "'author' is required and must be a non-empty string." }` |
| N10 | Unknown route | `GET /authors` | `404` | `{ "error": "Route GET /authors not found." }` |

---

## 📸 Capturing your screenshots

Take your own screenshots in Postman showing the request, the response body **and** the status code. Save them in the `screenshots/` folder (it already contains the dashboard screenshots) with these names:

| File | What to capture |
|------|-----------------|
| `get-books.png` | `GET /books` with a list of books |
| `post-book.png` | `POST /books` returning `201 Created` |
| `put-book.png` | `PUT /books/1` returning `200 OK` |
| `delete-book.png` | `DELETE /books/2` returning `200 OK` |
| *(optional)* `error-404.png` | e.g. `DELETE /books/99` returning `404` |

> Windows: `Win + Shift + S` · macOS: `Cmd + Shift + 4`
