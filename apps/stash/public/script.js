let currentPreview = null;
let currentCategoryFilter = 'All';

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});

// --- AUTHENTICATION ---

async function checkAuth() {
    try {
        const res = await fetch('api/me');
        const data = await res.json();
        if (data.loggedIn) {
            showApp();
            loadLibrary();
            loadTags();
        } else {
            showAuth();
        }
    } catch (err) {
        console.error('Auth check failed', err);
    }
}

function showAuth() {
    document.getElementById('auth-overlay').classList.remove('hidden');
    document.getElementById('app-container').classList.add('hidden');
}

function showApp() {
    document.getElementById('auth-overlay').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
}

function showRegister() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.remove('hidden');
}

function showLogin() {
    document.getElementById('register-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
}

async function register() {
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;
    
    if (!username || !password) return alert('Please fill in all fields');

    try {
        const res = await fetch('api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok) {
            showApp();
            loadLibrary(); // Init library
            loadTags();
        } else {
            alert(data.error);
        }
    } catch (err) {
        console.error(err);
        alert('Registration failed');
    }
}

async function login() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    if (!username || !password) return alert('Please fill in all fields');

    try {
        const res = await fetch('api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok) {
            showApp();
            loadLibrary();
            loadTags();
        } else {
            alert(data.error);
        }
    } catch (err) {
        console.error(err);
        alert('Login failed');
    }
}

async function logout() {
    await fetch('api/logout', { method: 'POST' });
    location.reload();
}

// --- LIBRARIAN LOGIC ---

async function analyzeUrl() {
    const urlInput = document.getElementById('url-input');
    const url = urlInput.value;
    const btn = document.getElementById('analyze-btn');

    if (!url) return;

    btn.textContent = 'Reading...';
    btn.disabled = true;

    try {
        const res = await fetch('api/preview', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });
        
        const data = await res.json();
        if (res.ok) {
            currentPreview = data;
            showPreview(data);
        } else {
            alert(data.error || 'Failed to analyze');
        }
    } catch (err) {
        console.error(err);
        alert('Analysis error');
    } finally {
        btn.textContent = 'Analyze';
        btn.disabled = false;
        urlInput.value = '';
    }
}

function showPreview(data) {
    document.getElementById('preview-title').textContent = data.title;
    document.getElementById('preview-summary').textContent = data.summary;
    document.getElementById('preview-category').textContent = data.category;
    document.getElementById('preview-tags').textContent = data.tags.join(', ');
    
    document.getElementById('preview-modal').classList.remove('hidden');
}

function closePreview() {
    document.getElementById('preview-modal').classList.add('hidden');
    currentPreview = null;
}

async function confirmStash() {
    if (!currentPreview) return;

    try {
        const res = await fetch('api/stash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentPreview)
        });

        if (res.ok) {
            closePreview();
            loadLibrary();
            loadTags();
        } else {
            alert('Failed to stash');
        }
    } catch (err) {
        console.error(err);
        alert('Stash error');
    }
}

// --- LIBRARY & BOOKSHELF ---

async function loadLibrary() {
    const filter = document.getElementById('category-filter').value;
    try {
        // Construct URL based on filter
        let url = '/api/library';
        if (filter && filter !== 'All') {
            url += `?tag=${encodeURIComponent(filter)}`;
        }

        const res = await fetch(url);
        const books = await res.json();
        renderBooks(books);
    } catch (err) {
        console.error(err);
    }
}

async function loadTags() {
    try {
        const res = await fetch('api/tags');
        const tags = await res.json();
        const select = document.getElementById('category-filter');
        const currentVal = select.value;

        // Keep 'All' option
        select.innerHTML = '<option value="All">All Tags</option>';

        tags.forEach(tag => {
            const option = document.createElement('option');
            option.value = tag;
            option.textContent = tag;
            select.appendChild(option);
        });

        // Restore selection if it exists in new tags
        if (tags.includes(currentVal)) {
            select.value = currentVal;
        }
    } catch (err) {
        console.error('Failed to load tags', err);
    }
}

function renderBooks(books) {
    const shelf = document.getElementById('bookshelf');
    shelf.innerHTML = '';

    books.forEach(book => {
        const spine = document.createElement('div');
        spine.className = `book-spine cat-${book.category || 'Other'}`;
        spine.textContent = book.title;
        spine.title = book.title; // Tooltip
        spine.onclick = () => openBook(book);
        
        // Random height variation for realism
        const randomHeight = 160 + Math.random() * 40;
        spine.style.height = `${randomHeight}px`;

        shelf.appendChild(spine);
    });
}

function filterLibrary() {
    loadLibrary();
}

// --- READING ---

function openBook(book) {
    document.getElementById('read-title').textContent = book.title;
    document.getElementById('read-summary').textContent = book.summary;
    document.getElementById('read-link').href = book.original_url;
    document.getElementById('read-modal').classList.remove('hidden');
}

function closeRead() {
    document.getElementById('read-modal').classList.add('hidden');
}
