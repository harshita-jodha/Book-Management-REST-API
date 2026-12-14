# 📚 Book Management REST API

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-5.x-000000?logo=express&logoColor=white)
![API](https://img.shields.io/badge/API-REST-blue)
![Storage](https://img.shields.io/badge/Storage-In--Memory-orange)
![License](https://img.shields.io/badge/License-MIT-green)

A simple, clean REST API for managing a collection of books, built with **Node.js** and **Express.js**. It supports full **CRUD** operations (Create, Read, Update, Delete) and stores data in an **in-memory JavaScript array** — no database required.

The project also includes **BookShelf**, a responsive web dashboard (plain HTML, CSS and JavaScript) served by the same server, so you can use the API visually in the browser as well as test it in Postman.

> Built as **Task 3** of the **Elevate Labs Web Development Internship** (MSME, Govt. of India).

---

## 🖼 Screenshots

**Dashboard** — `http://localhost:3000`

![Dashboard with books](screenshots/dashboard-books.png)

| Add book (POST) | Book list (GET) | Search |
|---|---|---|
| ![Add book form](screenshots/dashboard-add-book.png) | ![Book list](screenshots/dashboard-book-list.png) | ![Search](screenshots/dashboard-search.png) |

| Empty state | Validation message | Edit book (PUT) |
|---|---|---|
| ![Empty state](screenshots/dashboard-empty-state.png) | ![Validation](screenshots/dashboard-validation-error.png) | ![Edit dialog](screenshots/dashboard-edit-dialog.png) |

| Delete confirmation (DELETE) | Mobile view |
|---|---|
| ![Delete dialog](screenshots/dashboard-delete-dialog.png) | <img src="screenshots/dashboard-mobile.png" alt="Mobile view" width="220"> |

### API Testing Screenshots

Real requests and responses captured from the running API (`http://localhost:3000`).

| GET /books | POST /books |
|---|---|
| ![GET /books](screenshots/get-books.png) | ![POST /books](screenshots/post-book.png) |

| PUT /books/:id | DELETE /books/:id |
|---|---|
| ![PUT /books/:id](screenshots/put-book.png) | ![DELETE /books/:id](screenshots/delete-book.png) |

## 🎯 Objective

Build simple REST API endpoints for CRUD operations on books, using Node.js and Express, with data stored in memory. The project demonstrates REST basics, Express routing, HTTP methods, middleware and JSON handling.

## ✨ Features

- `GET`, `POST`, `PUT`, `DELETE` endpoints for books
- Automatic unique ID generation
- Input validation (required, non-empty `title` and `author`)
- Whitespace trimming of input values
- Validation of the `:id` route parameter
- Proper HTTP status codes (`200`, `201`, `400`, `404`, `500`)
- Consistent JSON responses for both success and errors
- Handling of malformed JSON, unknown routes and unexpected server errors
- **BookShelf dashboard:** add, edit, delete and search books from the browser
- Dashboard extras: live statistics, empty state, inline validation, confirmation dialog, toast messages, responsive layout and accessible markup
- Only one dependency: `express`

## 🛠 Technologies Used

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime |
| Express.js | Web framework / routing |
| JSON | Data exchange format |
| HTML5, CSS3, vanilla JavaScript | BookShelf dashboard (no frameworks) |
| Postman | API testing |
| Git & GitHub | Version control and submission |

## 📁 Project Structure

```
Book-Management-REST-API/
├── server.js                                   # Express server, API routes, error handling
├── public/                                     # BookShelf dashboard (served at /)
│   ├── index.html
│   ├── style.css
│   └── script.js
├── package.json                                # Project metadata and scripts
├── package-lock.json                           # Locked dependency versions
├── .gitignore                                  # Excludes node_modules etc.
├── README.md                                   # Project documentation (this file)
├── INTERVIEW-PREP.md                           # Answers to the 10 interview questions
├── POSTMAN-TESTING.md                          # Step-by-step Postman guide
├── Book-Management-API.postman_collection.json # Importable Postman collection
├── LICENSE
└── screenshots/                                # Dashboard and API test screenshots
```

## ⚙️ Installation

**Prerequisite:** [Node.js](https://nodejs.org/) (v18 or newer recommended).

```bash
# 1. Clone the repository
git clone https://github.com/harshita-jodha/Book-Management-REST-API.git

# 2. Move into the project folder
cd Book-Management-REST-API

# 3. Install dependencies
npm install
```

## ▶️ Running the Project

```bash
npm start
```

You should see:

```
Book Management API running at http://localhost:3000
```

Then open **http://localhost:3000** in your browser to use the BookShelf dashboard. The JSON API is available at **http://localhost:3000/books**.

Press `Ctrl + C` to stop the server.

> Optional: `npm run dev` restarts the server automatically when you edit a file (needs Node.js 18.11+).

> ⚠️ Data is stored in memory, so all books are lost whenever the server restarts.

## 📡 API Endpoints

| Method | Endpoint | Description | Success Code |
|--------|----------|-------------|--------------|
| GET | `/books` | Get all books | 200 |
| POST | `/books` | Add a new book | 201 |
| PUT | `/books/:id` | Update a book by ID | 200 |
| DELETE | `/books/:id` | Delete a book by ID | 200 |

**Book object**

| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Auto-generated unique ID |
| `title` | string | Book title (required, non-empty) |
| `author` | string | Author name (required, non-empty) |

---

### 1. GET `/books`

Returns all books. If there are none, an empty list is returned.

**Response — 200 OK**
```json
{
  "count": 2,
  "books": [
    { "id": 1, "title": "Clean Code", "author": "Robert C. Martin" },
    { "id": 2, "title": "The Pragmatic Programmer", "author": "Andrew Hunt" }
  ]
}
```

**Response when empty — 200 OK**
```json
{ "count": 0, "books": [] }
```

### 2. POST `/books`

**Headers:** `Content-Type: application/json`

**Request body**
```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin"
}
```

**Response — 201 Created**
```json
{
  "message": "Book added successfully.",
  "book": { "id": 1, "title": "Clean Code", "author": "Robert C. Martin" }
}
```

**Response — 400 Bad Request** (missing/empty title)
```json
{ "error": "'title' is required and must be a non-empty string." }
```

### 3. PUT `/books/:id`

Updates an existing book. Both `title` and `author` must be provided; the book is updated with the new values.

**Example:** `PUT /books/1`

**Request body**
```json
{
  "title": "Clean Code (2nd Edition)",
  "author": "Robert C. Martin"
}
```

**Response — 200 OK**
```json
{
  "message": "Book updated successfully.",
  "book": { "id": 1, "title": "Clean Code (2nd Edition)", "author": "Robert C. Martin" }
}
```

**Response — 404 Not Found**
```json
{ "error": "Book with ID 99 not found." }
```

### 4. DELETE `/books/:id`

**Example:** `DELETE /books/1`

**Response — 200 OK**
```json
{
  "message": "Book deleted successfully.",
  "book": { "id": 1, "title": "Clean Code", "author": "Robert C. Martin" }
}
```

**Response — 404 Not Found**
```json
{ "error": "Book with ID 99 not found." }
```

## 🖥 How the Dashboard Works

- `server.js` serves the `public/` folder with `express.static`, so `index.html` loads at `/`.
- `public/script.js` calls the API with `fetch`: `GET /books` on load, `POST` from the add form, `PUT` from the edit dialog and `DELETE` from the confirmation dialog.
- Book titles and authors are inserted with `textContent`, so user input is never interpreted as HTML.
- The browser validates empty fields first; the server validates again, and any server error message is shown in a toast.
- The dashboard and the API share the same origin, so no CORS setup is needed.

## 🧪 Postman Testing

A full step-by-step guide (including negative test cases) is in **[POSTMAN-TESTING.md](POSTMAN-TESTING.md)**.

You can also import **`Book-Management-API.postman_collection.json`** into Postman (**Import** → select the file) to get all requests pre-configured.

Quick start:

1. Run `npm start`.
2. In Postman, send `POST http://localhost:3000/books` with header `Content-Type: application/json` and body `{"title": "Clean Code", "author": "Robert C. Martin"}`.
3. Send `GET http://localhost:3000/books` to see the book.
4. Try `PUT` and `DELETE` on `/books/1`.

## 🚨 Error Handling

All errors return JSON in the form `{ "error": "<message>" }`.

| Situation | Status Code | Message |
|-----------|-------------|---------|
| Missing or empty `title` | 400 | `'title' is required and must be a non-empty string.` |
| Missing or empty `author` | 400 | `'author' is required and must be a non-empty string.` |
| Malformed JSON body | 400 | `Invalid JSON in request body.` |
| Invalid ID (e.g. `abc`, `-5`, `1.5`) | 400 | `Invalid book ID. ID must be a positive whole number.` |
| Book ID does not exist | 404 | `Book with ID 99 not found.` |
| Unknown route | 404 | `Route GET /authors not found.` |
| Unexpected server error | 500 | `Internal server error.` |

## 🎓 Learning Outcomes

- Understanding REST API principles and resource-based URLs
- Using HTTP methods (GET, POST, PUT, DELETE) correctly
- Routing with Express, including route parameters
- Using middleware (`express.json()`, `express.static`, 404 and error-handling middleware)
- Connecting a front end to a REST API with `fetch`
- Reading JSON request bodies and sending JSON responses
- Validating input and returning meaningful status codes
- Testing APIs with Postman

## 🚀 Future Improvements

- Persist data using a database (e.g. MongoDB or SQLite)
- Add `GET /books/:id` to fetch a single book
- Add a book-cover/ISBN field and sorting in the dashboard
- Add `PATCH` for partial updates
- Add search, filtering and pagination
- Add automated tests (Jest + Supertest)
- Add authentication and CORS configuration
- Add API documentation with Swagger/OpenAPI

## 🏢 Internship Project Information

| | |
|---|---|
| **Organization** | Elevate Labs |
| **Program** | Web Development Internship |
| **Task** | Task 3 — Create a REST API to Manage a List of Books Using Node.js and Express |
| **Tools** | Node.js, VS Code, Postman |

---

📝 Licensed under the MIT License.
