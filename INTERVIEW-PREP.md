# Interview Preparation — Task 3: Book Management REST API

Each answer has a **short interview-ready answer** (say this first) and a **simple explanation with an example from this project**.

---

## 1. What is REST?

**Short answer:** REST (Representational State Transfer) is a style for designing web APIs where *resources* (like books) are identified by URLs and manipulated using standard HTTP methods, usually exchanging JSON. Each request is stateless.

**Explanation:** Think of the API as a library catalogue. The resource is `books`, and the URL `/books` represents the collection. You don't call weird function names like `/addNewBook`; you use the HTTP method to say what you want to do:

- `GET /books` → read books
- `POST /books` → create a book
- `PUT /books/1` → update book 1
- `DELETE /books/1` → delete book 1

Key REST ideas: resource-based URLs, standard HTTP methods, **stateless** (each request carries everything the server needs; the server doesn't remember previous requests), JSON responses, and meaningful status codes.

---

## 2. What are HTTP methods and their use?

**Short answer:** HTTP methods tell the server what action to perform on a resource. GET reads, POST creates, PUT updates/replaces, PATCH partially updates, DELETE removes.

| Method | Purpose | In this project |
|--------|---------|-----------------|
| GET | Read data (no changes) | `GET /books` |
| POST | Create new data | `POST /books` |
| PUT | Update/replace existing data | `PUT /books/:id` |
| PATCH | Partially update data | *(not used)* |
| DELETE | Remove data | `DELETE /books/:id` |

Together they are called **CRUD**: Create, Read, Update, Delete.

---

## 3. How do you handle routes in Express?

**Short answer:** With `app.METHOD(path, handler)`, e.g. `app.get('/books', (req, res) => {...})`. Route parameters like `:id` are read from `req.params`.

**From this project:**
```js
app.get("/books", (req, res) => {
  res.status(200).json({ count: books.length, books });
});

app.put("/books/:id", (req, res) => {
  const id = parseId(req.params.id);   // :id in the URL ends up in req.params.id
  ...
});
```
- `app.get / app.post / app.put / app.delete` match the HTTP method.
- `/books/:id` is a *dynamic* route: `/books/5` gives `req.params.id === "5"` (always a **string**, so I convert it to a number with `parseId`).
- Express checks routes **in order**, which is why the "404 – route not found" handler is placed last.

---

## 4. What is middleware in Express?

**Short answer:** Middleware is a function that runs between the request arriving and the response being sent. It has access to `req`, `res` and `next`, and can modify the request, end the response, or pass control on with `next()`.

**From this project there are four kinds:**

1. **Built-in middleware** — `app.use(express.json())` parses JSON bodies.
2. **Static-file middleware** — `app.use(express.static(path.join(__dirname, "public")))` serves the dashboard files (HTML, CSS, JS) from the `public` folder.
3. **404 middleware** — runs only if no route matched:
   ```js
   app.use((req, res) => {
     res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
   });
   ```
4. **Error-handling middleware** — has **4 parameters** `(err, req, res, next)`; this is how Express recognises it as an error handler:
   ```js
   app.use((err, req, res, next) => { ... });
   ```

Analogy: middleware are checkpoints at an airport — each one inspects the passenger (request) and either lets them continue or stops them.

---

## 5. How do you parse JSON in Express?

**Short answer:** Add `app.use(express.json())`. It reads the request body when the `Content-Type` is `application/json` and puts the parsed object in `req.body`.

**From this project:**
```js
app.use(express.json());

app.post("/books", (req, res) => {
  const body = req.body || {};   // { title: "...", author: "..." }
});
```
- Without `express.json()`, `req.body` would be `undefined`.
- In Postman, you must choose **Body → raw → JSON** so the `Content-Type: application/json` header is sent.
- If the client sends broken JSON, the parser throws an error with `err.type === "entity.parse.failed"`; this project catches it and returns `400 Invalid JSON in request body.`
- To *send* JSON back, use `res.json(...)`.

---

## 6. What status codes do you use for CRUD?

**Short answer:** 200 OK for successful read/update/delete, 201 Created for a successful POST, 400 Bad Request for invalid input, 404 Not Found for missing resources, 500 for unexpected server errors.

| Code | Meaning | Where used here |
|------|---------|-----------------|
| 200 | OK | GET, PUT, DELETE success |
| 201 | Created | POST success |
| 400 | Bad Request | Missing title/author, invalid ID, malformed JSON |
| 404 | Not Found | Book ID not found, unknown route |
| 500 | Internal Server Error | Unexpected crash |

*(Other valid choices: `204 No Content` for DELETE with no body; this project returns 200 with a message so the response is more informative.)*

---

## 7. How would you handle errors in Express?

**Short answer:** Validate input and return early with the right status code (400/404), and add a central error-handling middleware with four parameters `(err, req, res, next)` for everything unexpected.

**From this project:**

1. **Validation errors (client mistakes) – handled inside the route**
   ```js
   const error = validateBookBody(body);
   if (error) {
     return res.status(400).json({ error });
   }
   ```
   `return` is important: it stops the function so we don't send two responses.

2. **Not found errors**
   ```js
   if (!book) {
     return res.status(404).json({ error: `Book with ID ${id} not found.` });
   }
   ```

3. **Central error handler** — catches malformed JSON and unexpected crashes:
   ```js
   app.use((err, req, res, next) => {
     if (err.type === "entity.parse.failed") {
       return res.status(400).json({ error: "Invalid JSON in request body." });
     }
     console.error(err);
     res.status(500).json({ error: "Internal server error." });
   });
   ```
   The server logs the real error for the developer but sends only a safe, generic message to the client.

---

## 8. What is CORS?

**Short answer:** CORS (Cross-Origin Resource Sharing) is a browser security mechanism that blocks a web page from calling an API on a *different origin* (different domain, port or protocol) unless the server explicitly allows it via headers like `Access-Control-Allow-Origin`.

**Explanation:** If a React app at `http://localhost:5173` tries to call this API at `http://localhost:3000`, the browser treats them as different origins and blocks the request unless the API allows it.

- CORS is enforced by **browsers only**. Postman and curl are not affected, which is why this project works in Postman without CORS.
- This project has no frontend, so CORS is not needed. If a frontend were added, I would install the `cors` package:
  ```js
  const cors = require("cors");
  app.use(cors());
  ```

---

## 9. Explain request and response objects in Express.

**Short answer:** `req` holds everything about the incoming request (URL, params, query, body, headers). `res` is used to build and send the reply (status code, JSON, headers).

**Request (`req`) — common properties:**

| Property | Meaning | Example in this project |
|----------|---------|-------------------------|
| `req.params` | Route parameters | `req.params.id` in `/books/:id` |
| `req.body` | Parsed body (needs `express.json()`) | `req.body.title` |
| `req.query` | Query string `?key=value` | *(not used)* |
| `req.headers` | HTTP headers | *(not used)* |
| `req.method`, `req.originalUrl` | Method and URL | used in the 404 message |

**Response (`res`) — common methods:**

| Method | Meaning |
|--------|---------|
| `res.status(code)` | Set the HTTP status code (chainable) |
| `res.json(obj)` | Send a JSON response |
| `res.send()` | Send text/HTML/buffer |
| `res.end()` | End the response with no body |

Example: `res.status(201).json({ message: "Book added successfully.", book: newBook });`

---

## 10. How do you test API endpoints?

**Short answer:** With a tool like **Postman**: choose the method, enter the URL, add headers/body, send the request and check the status code and response body. Also test negative cases. Automated tests can be written with Jest + Supertest.

**For this project:**
1. Start the server: `npm start`.
2. In Postman, send each of `GET`, `POST`, `PUT`, `DELETE` to `http://localhost:3000/books`.
3. Check that the **status code** and **JSON body** match expectations.
4. Test **negative cases**: missing title, missing author, non-existing ID, invalid ID, malformed JSON.
5. Alternatives: `curl` in the terminal, VS Code REST Client extension, or automated tests with Jest + Supertest.

Example curl:
```bash
curl -X POST http://localhost:3000/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Clean Code","author":"Robert C. Martin"}'
```

---

# 🧠 Bonus: Be ready to explain the code

**"Why an array and a counter?"** `books` is the in-memory database; `nextId` increases for every new book so IDs are never reused, even after deletions. If I used `books.length + 1`, deleting a book and adding another could create duplicate IDs.

**"Why `parseId`?"** `req.params.id` is always a string. `parseId` checks it's a positive whole number (`/^\d+$/`) and converts it. This prevents inputs like `abc`, `-5` or `1.5` from reaching the lookup logic.

**"Why `trim()`?"** To stop titles like `"   "` being accepted and to remove accidental spaces.

**"Why does PUT require both title and author?"** PUT replaces the resource's data, so the full representation is expected. PATCH would be used for partial updates.

**"What happens when the server restarts?"** All data is lost because it lives only in memory. A database would solve this.

**"Why `return res.status(...)`?"** `return` stops the handler right after sending an error, so the rest of the code doesn't run and a second response isn't attempted.

**"How does the dashboard work with the API?"** `express.static` serves `public/index.html` at `/`. The page's JavaScript calls the same API with `fetch` (`GET`, `POST`, `PUT`, `DELETE` on `/books`) and redraws the list. It is served from the same origin as the API, so CORS is not needed.

**"Why `textContent` instead of `innerHTML` in the dashboard?"** `textContent` treats input as plain text, so a title like `<img onerror=...>` cannot run code (this prevents XSS).

**"Why is the 404 handler last?"** Express runs middleware/routes in order. The 404 handler only runs if nothing above it matched.
