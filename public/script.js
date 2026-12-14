/**
 * BookShelf dashboard
 * A small vanilla JavaScript front end that talks to the Book Management REST API.
 * It uses the same four endpoints: GET, POST, PUT and DELETE on /books.
 */

const API_URL = "/books";

const SAMPLE_BOOKS = [
    { title: "Clean Code", author: "Robert C. Martin" },
    { title: "The Pragmatic Programmer", author: "Andrew Hunt" },
    { title: "Atomic Habits", author: "James Clear" }
];

// ---- DOM references -------------------------------------------------------
const bookForm = document.getElementById("bookForm");
const titleInput = document.getElementById("titleInput");
const authorInput = document.getElementById("authorInput");
const titleError = document.getElementById("titleError");
const authorError = document.getElementById("authorError");
const addButton = document.getElementById("addButton");

const bookList = document.getElementById("bookList");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");
const emptyTitle = document.getElementById("emptyTitle");
const emptyText = document.getElementById("emptyText");
const sampleButton = document.getElementById("sampleButton");

const totalBooksEl = document.getElementById("totalBooks");
const totalAuthorsEl = document.getElementById("totalAuthors");
const apiStatusEl = document.getElementById("apiStatus");

const editDialog = document.getElementById("editDialog");
const editForm = document.getElementById("editForm");
const editTitle = document.getElementById("editTitle");
const editAuthor = document.getElementById("editAuthor");
const editTitleError = document.getElementById("editTitleError");
const editAuthorError = document.getElementById("editAuthorError");
const editEndpoint = document.getElementById("editEndpoint");
const editCancel = document.getElementById("editCancel");

const deleteDialog = document.getElementById("deleteDialog");
const deleteEndpoint = document.getElementById("deleteEndpoint");
const deleteMessage = document.getElementById("deleteMessage");
const deleteCancel = document.getElementById("deleteCancel");
const deleteConfirm = document.getElementById("deleteConfirm");

const toast = document.getElementById("toast");

// ---- State ----------------------------------------------------------------
let books = [];
let editingId = null;
let deletingId = null;
let toastTimer = null;

// ---- API helper -----------------------------------------------------------
/**
 * Sends a request to the API and returns the parsed JSON.
 * If the server replies with an error, the server's message is thrown.
 */
async function api(url, options = {}) {
    const config = { ...options };
    if (config.body) {
        config.headers = { "Content-Type": "application/json" };
        config.body = JSON.stringify(config.body);
    }

    let response;
    try {
        response = await fetch(url, config);
    } catch (networkError) {
        throw new Error("Cannot reach the API. Is the server running?");
    }

    let data = {};
    try {
        data = await response.json();
    } catch (parseError) {
        // Response had no JSON body; keep data as {}
    }

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
    }
    return data;
}

// ---- UI helpers -----------------------------------------------------------
function showToast(message, isError = false) {
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3000);
}

function showFieldError(input, errorEl, message) {
    input.classList.add("invalid");
    errorEl.textContent = message;
    errorEl.hidden = false;
}

function clearFieldError(input, errorEl) {
    input.classList.remove("invalid");
    errorEl.hidden = true;
}

/** Validates a title/author pair in the browser. Returns true when both are filled in. */
function validateFields(titleEl, titleErrEl, authorEl, authorErrEl) {
    let valid = true;
    clearFieldError(titleEl, titleErrEl);
    clearFieldError(authorEl, authorErrEl);

    if (titleEl.value.trim() === "") {
        showFieldError(titleEl, titleErrEl, "Please enter a book title.");
        valid = false;
    }
    if (authorEl.value.trim() === "") {
        showFieldError(authorEl, authorErrEl, "Please enter the author's name.");
        valid = false;
    }
    if (!valid) {
        (titleEl.value.trim() === "" ? titleEl : authorEl).focus();
    }
    return valid;
}

function setApiStatus(online) {
    apiStatusEl.textContent = online ? "Online" : "Offline";
    apiStatusEl.classList.toggle("offline", !online);
}

// ---- Rendering ------------------------------------------------------------
function createBookItem(book) {
    const li = document.createElement("li");
    li.className = "book-item";
    li.dataset.id = book.id;

    const idBadge = document.createElement("span");
    idBadge.className = "book-id";
    idBadge.textContent = "#" + book.id;

    const info = document.createElement("div");
    info.className = "book-info";
    const title = document.createElement("p");
    title.className = "book-title";
    title.textContent = book.title;
    const author = document.createElement("p");
    author.className = "book-author";
    author.textContent = "by " + book.author;
    info.append(title, author);

    const actions = document.createElement("div");
    actions.className = "book-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-btn edit";
    editBtn.dataset.action = "edit";
    editBtn.textContent = "Edit";
    editBtn.setAttribute("aria-label", "Edit " + book.title);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "icon-btn remove";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", "Delete " + book.title);

    actions.append(editBtn, deleteBtn);
    li.append(idBadge, info, actions);
    return li;
}

function renderBooks() {
    const query = searchInput.value.trim().toLowerCase();
    const visibleBooks = books.filter((book) =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query)
    );

    // Statistics always describe the whole collection
    totalBooksEl.textContent = books.length;
    totalAuthorsEl.textContent = new Set(books.map((b) => b.author.toLowerCase())).size;

    bookList.replaceChildren(...visibleBooks.map(createBookItem));

    if (visibleBooks.length === 0) {
        const searching = books.length > 0;
        emptyTitle.textContent = searching ? "No matching books" : "No books yet";
        emptyText.textContent = searching
            ? "Try a different title or author."
            : "Add your first book using the form, or load a few samples.";
        sampleButton.hidden = searching;
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;
    }
}

// ---- API actions ----------------------------------------------------------
async function loadBooks() {
    try {
        const data = await api(API_URL);
        books = data.books;
        setApiStatus(true);
        renderBooks();
    } catch (error) {
        setApiStatus(false);
        showToast(error.message, true);
    }
}

async function addBook(event) {
    event.preventDefault();
    if (!validateFields(titleInput, titleError, authorInput, authorError)) return;

    addButton.disabled = true;
    try {
        const data = await api(API_URL, {
            method: "POST",
            body: { title: titleInput.value, author: authorInput.value }
        });
        books.push(data.book);
        bookForm.reset();
        searchInput.value = "";
        renderBooks();
        showToast(data.message);
    } catch (error) {
        showToast(error.message, true);
    } finally {
        addButton.disabled = false;
    }
}

async function loadSamples() {
    sampleButton.disabled = true;
    try {
        for (const sample of SAMPLE_BOOKS) {
            const data = await api(API_URL, { method: "POST", body: sample });
            books.push(data.book);
        }
        renderBooks();
        showToast("Sample books added.");
    } catch (error) {
        showToast(error.message, true);
        loadBooks();
    } finally {
        sampleButton.disabled = false;
    }
}

async function saveEdit(event) {
    event.preventDefault();
    if (!validateFields(editTitle, editTitleError, editAuthor, editAuthorError)) return;

    try {
        const data = await api(`${API_URL}/${editingId}`, {
            method: "PUT",
            body: { title: editTitle.value, author: editAuthor.value }
        });
        books = books.map((b) => (b.id === editingId ? data.book : b));
        editDialog.close();
        renderBooks();
        showToast(data.message);
    } catch (error) {
        editDialog.close();
        showToast(error.message, true);
        loadBooks(); // the book may no longer exist, so refresh from the server
    }
}

async function confirmDelete() {
    try {
        const data = await api(`${API_URL}/${deletingId}`, { method: "DELETE" });
        books = books.filter((b) => b.id !== deletingId);
        deleteDialog.close();
        renderBooks();
        showToast(data.message);
    } catch (error) {
        deleteDialog.close();
        showToast(error.message, true);
        loadBooks();
    }
}

// ---- Dialog openers -------------------------------------------------------
function openEditDialog(book) {
    editingId = book.id;
    editTitle.value = book.title;
    editAuthor.value = book.author;
    clearFieldError(editTitle, editTitleError);
    clearFieldError(editAuthor, editAuthorError);
    editEndpoint.textContent = `/books/${book.id}`;
    editDialog.showModal();
    editTitle.focus();
}

function openDeleteDialog(book) {
    deletingId = book.id;
    deleteEndpoint.textContent = `/books/${book.id}`;
    deleteMessage.textContent = `"${book.title}" by ${book.author} will be permanently removed.`;
    deleteDialog.showModal();
}

// ---- Events ---------------------------------------------------------------
bookForm.addEventListener("submit", addBook);
titleInput.addEventListener("input", () => clearFieldError(titleInput, titleError));
authorInput.addEventListener("input", () => clearFieldError(authorInput, authorError));
editTitle.addEventListener("input", () => clearFieldError(editTitle, editTitleError));
editAuthor.addEventListener("input", () => clearFieldError(editAuthor, editAuthorError));

searchInput.addEventListener("input", renderBooks);
sampleButton.addEventListener("click", loadSamples);

// Event delegation: one listener handles the Edit/Delete buttons of every book
bookList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = Number(button.closest(".book-item").dataset.id);
    const book = books.find((b) => b.id === id);
    if (!book) return;

    if (button.dataset.action === "edit") openEditDialog(book);
    if (button.dataset.action === "delete") openDeleteDialog(book);
});

editForm.addEventListener("submit", saveEdit);
editCancel.addEventListener("click", () => editDialog.close());
deleteCancel.addEventListener("click", () => deleteDialog.close());
deleteConfirm.addEventListener("click", confirmDelete);

// ---- Init -----------------------------------------------------------------
document.getElementById("currentDate").textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric"
});

loadBooks();
