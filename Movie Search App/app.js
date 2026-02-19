// OMDB API Configuration
const API_KEY = "b9a5e69d"; // Free OMDB API key
const BASE_URL = "https://www.omdbapi.com/";

// State Management
let state = {
  query: "",
  type: "",
  year: "",
  page: 1,
  totalPages: 0,
  totalResults: 0,
  results: [],
  sort: "default",
  viewMode: "grid",
  favourites: JSON.parse(localStorage.getItem("omdb_favs") || "[]"),
  history: JSON.parse(localStorage.getItem("omdb_hist") || "[]"),
  theme: localStorage.getItem("omdb_theme") || "dark",
};

// DOM Elements
const $ = id => document.getElementById(id);
const searchInput = $("searchInput");
const typeFilter = $("typeFilter");
const yearFilter = $("yearFilter");
const searchBtn = $("searchBtn");
const resultsSection = $("resultsSection");
const resultsGrid = $("resultsGrid");
const resultsTitle = $("resultsTitle");
const pagination = $("pagination");
const sortSelect = $("sortSelect");
const loader = $("loader");
const toast = $("toast");
const overlay = $("overlay");
const movieModal = $("movieModal");
const modalContent = $("modalContent");
const modalClose = $("modalClose");
const favPanel = $("favPanel");
const histPanel = $("histPanel");
const favList = $("favList");
const histList = $("histList");
const favCount = $("favCount");

// Initialize
(function init() {
  populateYears();
  applyTheme();
  updateFavCount();
  bindEvents();
})();

function populateYears() {
  const cur = new Date().getFullYear();
  for (let y = cur; y >= 1900; y--) {
    const opt = document.createElement("option");
    opt.value = y;
    opt.textContent = y;
    yearFilter.appendChild(opt);
  }
}

// Event Bindings
function bindEvents() {
  searchBtn.addEventListener("click", startSearch);
  searchInput.addEventListener("keydown", e => {
    if (e.key === "Enter") startSearch();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    renderCards();
  });

  $("gridView").addEventListener("click", () => setViewMode("grid"));
  $("listView").addEventListener("click", () => setViewMode("list"));

  $("themeToggle").addEventListener("click", toggleTheme);
  $("favBtn").addEventListener("click", () => openPanel("fav"));
  $("historyBtn").addEventListener("click", () => openPanel("hist"));
  $("closeFav").addEventListener("click", closeAllPanels);
  $("closeHist").addEventListener("click", closeAllPanels);
  overlay.addEventListener("click", () => {
    closeAllPanels();
    closeModal();
  });
  modalClose.addEventListener("click", closeModal);

  $("clearFav").addEventListener("click", () => {
    state.favourites = [];
    saveStorage();
    renderFavPanel();
    updateFavCount();
    showToast("Favourites cleared");
  });

  $("clearHist").addEventListener("click", () => {
    state.history = [];
    saveStorage();
    renderHistPanel();
    showToast("History cleared");
  });

  document.querySelectorAll(".pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      const q = pill.dataset.q;
      searchInput.value = q;
      state.query = q;
      state.page = 1;
      addHistory(q);
      performSearch();
    });
  });
}

// Search Functions
function startSearch() {
  const q = searchInput.value.trim();
  if (!q) {
    showToast("Please enter a search term!", "error");
    return;
  }
  state.query = q;
  state.type = typeFilter.value;
  state.year = yearFilter.value;
  state.page = 1;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  addHistory(q);
  performSearch();
}

async function performSearch() {
  showLoader(true);
  const params = {
    s: state.query,
    page: state.page,
  };
  if (state.type) params.type = state.type;
  if (state.year) params.y = state.year;

  const data = await omdbFetch(params);
  showLoader(false);

  if (!data || data.Response === "False") {
    const errorMsg = data?.Error || "No results found";
    resultsTitle.textContent = `No results for "${state.query}"`;
    resultsGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:80px 20px;color:var(--muted)">
        <div style="font-size:4rem;margin-bottom:16px">😕</div>
        <div style="font-size:1.2rem;margin-bottom:8px">${errorMsg}</div>
        <div>Try different keywords or filters</div>
      </div>`;
    pagination.innerHTML = "";
    resultsSection.style.display = "block";
    showToast(errorMsg, "error");
    return;
  }

  state.results = data.Search || [];
  state.totalResults = parseInt(data.totalResults) || 0;
  state.totalPages = Math.ceil(state.totalResults / 10);

  resultsTitle.textContent = `${state.totalResults.toLocaleString()} results for "${state.query}"`;
  resultsSection.style.display = "block";
  renderCards();
  renderPagination();
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Render Cards
function renderCards() {
  let movies = [...state.results];

  // Sorting
  switch (state.sort) {
    case "year-desc":
      movies.sort((a, b) => (b.Year || "0").localeCompare(a.Year || "0"));
      break;
    case "year-asc":
      movies.sort((a, b) => (a.Year || "0").localeCompare(b.Year || "0"));
      break;
    case "title-asc":
      movies.sort((a, b) => a.Title.localeCompare(b.Title));
      break;
    case "title-desc":
      movies.sort((a, b) => b.Title.localeCompare(a.Title));
      break;
  }

  resultsGrid.className = `results-grid${state.viewMode === "list" ? " list-mode" : ""}`;
  resultsGrid.innerHTML = "";

  movies.forEach((m, i) => {
    const isFav = state.favourites.some(f => f.imdbID === m.imdbID);
    const poster = m.Poster !== "N/A" ? m.Poster : null;

    const card = document.createElement("div");
    card.className = "movie-card";
    card.style.animationDelay = `${i * 0.05}s`;
    card.innerHTML = `
      ${poster
        ? `<img class="movie-poster" src="${poster}" alt="${escHtml(m.Title)}" loading="lazy">`
        : `<div class="no-poster">🎬</div>`}
      <button class="fav-heart ${isFav ? "active" : ""}" title="${isFav ? "Remove" : "Add to favourites"}">
        ${isFav ? "❤️" : "🤍"}
      </button>
      <div class="card-body">
        <div class="card-title">${escHtml(m.Title)}</div>
        <div class="card-meta">
          <span>${m.Year || "—"}</span>
          <span class="card-type">${m.Type || "Movie"}</span>
        </div>
      </div>`;

    card.querySelector(".fav-heart").addEventListener("click", e => {
      e.stopPropagation();
      toggleFavourite(m, card.querySelector(".fav-heart"));
    });

    card.addEventListener("click", () => openModal(m.imdbID));
    resultsGrid.appendChild(card);
  });
}

function setViewMode(mode) {
  state.viewMode = mode;
  $("gridView").classList.toggle("active", mode === "grid");
  $("listView").classList.toggle("active", mode === "list");
  renderCards();
}

// Pagination
function renderPagination() {
  pagination.innerHTML = "";
  if (state.totalPages <= 1) return;

  const maxPages = Math.min(state.totalPages, 100); // OMDB limit

  const makeBtn = (label, page, active = false, disabled = false) => {
    const btn = document.createElement("button");
    btn.className = `page-btn${active ? " active" : ""}`;
    btn.textContent = label;
    btn.disabled = disabled;
    btn.addEventListener("click", () => {
      state.page = page;
      performSearch();
      window.scrollTo({ top: resultsSection.offsetTop - 100, behavior: "smooth" });
    });
    pagination.appendChild(btn);
  };

  const maxVisible = 7;
  let start = Math.max(1, state.page - 3);
  let end = Math.min(maxPages, start + maxVisible - 1);
  if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

  makeBtn("«", 1, false, state.page === 1);
  makeBtn("‹", state.page - 1, false, state.page === 1);
  for (let p = start; p <= end; p++) makeBtn(p, p, p === state.page);
  makeBtn("›", state.page + 1, false, state.page === maxPages);
  makeBtn("»", maxPages, false, state.page === maxPages);
}

// Modal
async function openModal(imdbID) {
  showLoader(true);
  const details = await omdbFetch({ i: imdbID, plot: "full" });
  showLoader(false);

  if (!details || details.Response === "False") {
    showToast("Failed to load details", "error");
    return;
  }

  const poster = details.Poster !== "N/A" ? details.Poster : null;
  const rating = details.imdbRating !== "N/A" ? details.imdbRating : "N/A";
  const stars = getStars(parseFloat(rating) || 0);
  const isFav = state.favourites.some(f => f.imdbID === details.imdbID);

  modalContent.innerHTML = `
    <div class="modal-hero">
      ${poster
        ? `<img class="modal-poster" src="${poster}" alt="${escHtml(details.Title)}"/>`
        : `<div class="modal-no-poster">🎬</div>`}
      <div class="modal-info">
        <div class="modal-title">${escHtml(details.Title)}</div>
        <div class="modal-meta">
          ${details.Year !== "N/A" ? `<span class="badge highlight">📅 ${details.Year}</span>` : ""}
          ${details.Runtime !== "N/A" ? `<span class="badge">⏱ ${details.Runtime}</span>` : ""}
          ${details.Rated !== "N/A" ? `<span class="badge">🎫 ${details.Rated}</span>` : ""}
          ${details.Type ? `<span class="badge">${details.Type.toUpperCase()}</span>` : ""}
          ${details.Language !== "N/A" ? `<span class="badge">🌐 ${details.Language}</span>` : ""}
        </div>
        ${details.Genre !== "N/A" ? `<div class="modal-meta">${details.Genre.split(", ").map(g => `<span class="badge">${g}</span>`).join("")}</div>` : ""}
        <div class="modal-rating">
          <span class="stars">${stars}</span>
          <span class="rating-val">${rating}</span>
          <span style="color:var(--muted);font-size:0.9rem">/ 10 ${details.imdbVotes !== "N/A" ? `· ${details.imdbVotes} votes` : ""}</span>
        </div>
        ${details.Plot !== "N/A" ? `<p class="modal-plot">${escHtml(details.Plot)}</p>` : ""}
        <div class="modal-details">
          ${details.Director !== "N/A" ? `<div class="detail-row"><span>Director</span><span>${escHtml(details.Director)}</span></div>` : ""}
          ${details.Actors !== "N/A" ? `<div class="detail-row"><span>Cast</span><span>${escHtml(details.Actors)}</span></div>` : ""}
          ${details.Writer !== "N/A" ? `<div class="detail-row"><span>Writer</span><span>${escHtml(details.Writer)}</span></div>` : ""}
          ${details.Country !== "N/A" ? `<div class="detail-row"><span>Country</span><span>${escHtml(details.Country)}</span></div>` : ""}
          ${details.Awards !== "N/A" ? `<div class="detail-row"><span>Awards</span><span>${escHtml(details.Awards)}</span></div>` : ""}
          ${details.BoxOffice !== "N/A" ? `<div class="detail-row"><span>Box Office</span><span>${details.BoxOffice}</span></div>` : ""}
        </div>
        ${details.Ratings && details.Ratings.length > 0 ? `
        <div style="margin-bottom:20px">
          <div style="color:var(--muted);font-size:0.85rem;margin-bottom:8px">Other Ratings</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${details.Ratings.map(r => `<span class="badge">${r.Source}: ${r.Value}</span>`).join("")}
          </div>
        </div>` : ""}
        <div class="modal-actions">
          <a href="https://www.imdb.com/title/${details.imdbID}" target="_blank" rel="noopener">
            <button class="btn-primary">🔗 View on IMDb</button>
          </a>
          <button class="btn-secondary ${isFav ? "fav-active" : ""}" id="modalFavBtn">
            ${isFav ? "❤️ Saved" : "🤍 Save"}
          </button>
          <button class="btn-secondary" id="shareBtn">📋 Share</button>
        </div>
      </div>
    </div>`;

  $("modalFavBtn").addEventListener("click", () => {
    const movie = {
      imdbID: details.imdbID,
      Title: details.Title,
      Year: details.Year,
      Poster: details.Poster,
      Type: details.Type,
    };
    toggleFavourite(movie, null);
    const nowFav = state.favourites.some(f => f.imdbID === details.imdbID);
    $("modalFavBtn").textContent = nowFav ? "❤️ Saved" : "🤍 Save";
    $("modalFavBtn").className = `btn-secondary ${nowFav ? "fav-active" : ""}`;
  });

  $("shareBtn").addEventListener("click", () => {
    const url = `https://www.imdb.com/title/${details.imdbID}`;
    if (navigator.share) {
      navigator.share({ title: details.Title, url });
    } else {
      navigator.clipboard.writeText(url).then(() => showToast("Link copied! 🔗", "success"));
    }
  });

  movieModal.classList.add("show");
  overlay.classList.add("show");
}

function closeModal() {
  movieModal.classList.remove("show");
  if (!favPanel.classList.contains("open") && !histPanel.classList.contains("open"))
    overlay.classList.remove("show");
}

// Favourites
function toggleFavourite(movie, heartEl) {
  const idx = state.favourites.findIndex(f => f.imdbID === movie.imdbID);
  if (idx > -1) {
    state.favourites.splice(idx, 1);
    if (heartEl) {
      heartEl.textContent = "🤍";
      heartEl.classList.remove("active");
    }
    showToast("Removed from favourites");
  } else {
    state.favourites.unshift(movie);
    if (heartEl) {
      heartEl.textContent = "❤️";
      heartEl.classList.add("active");
    }
    showToast("Added to favourites! ❤️", "success");
  }
  saveStorage();
  updateFavCount();
  renderFavPanel();
}

function renderFavPanel() {
  favList.innerHTML = "";
  if (!state.favourites.length) {
    favList.innerHTML = `<p class="empty-panel">No favourites yet.<br/>Press 🤍 on any movie!</p>`;
    return;
  }
  state.favourites.forEach(m => {
    const poster = m.Poster !== "N/A" ? m.Poster : "";
    const el = document.createElement("div");
    el.className = "panel-item";
    el.innerHTML = `
      <img src="${poster}" alt="${escHtml(m.Title)}" onerror="this.style.display='none'"/>
      <div class="panel-item-info">
        <div class="panel-item-title">${escHtml(m.Title)}</div>
        <div class="panel-item-year">${m.Year || "—"} · ${m.Type || "Movie"}</div>
      </div>
      <button class="remove-item" title="Remove">✕</button>`;
    el.querySelector(".remove-item").addEventListener("click", e => {
      e.stopPropagation();
      toggleFavourite(m, null);
    });
    el.addEventListener("click", e => {
      if (e.target.classList.contains("remove-item")) return;
      openModal(m.imdbID);
    });
    favList.appendChild(el);
  });
}

function updateFavCount() {
  favCount.textContent = state.favourites.length;
}

// History
function addHistory(query) {
  state.history = [query, ...state.history.filter(h => h !== query)].slice(0, 25);
  saveStorage();
}

function renderHistPanel() {
  histList.innerHTML = "";
  if (!state.history.length) {
    histList.innerHTML = `<p class="empty-panel">No search history yet.</p>`;
    return;
  }
  state.history.forEach(q => {
    const el = document.createElement("div");
    el.className = "panel-item";
    el.innerHTML = `
      <span style="font-size:1.4rem">🔍</span>
      <div class="panel-item-info"><div class="panel-item-title">${escHtml(q)}</div></div>
      <button class="remove-item" title="Remove">✕</button>`;
    el.querySelector(".remove-item").addEventListener("click", e => {
      e.stopPropagation();
      state.history = state.history.filter(h => h !== q);
      saveStorage();
      renderHistPanel();
    });
    el.addEventListener("click", e => {
      if (e.target.classList.contains("remove-item")) return;
      searchInput.value = q;
      state.query = q;
      state.page = 1;
      performSearch();
      closeAllPanels();
    });
    histList.appendChild(el);
  });
}

// Panels
function openPanel(which) {
  closeAllPanels();
  if (which === "fav") {
    renderFavPanel();
    favPanel.classList.add("open");
  } else {
    renderHistPanel();
    histPanel.classList.add("open");
  }
  overlay.classList.add("show");
}

function closeAllPanels() {
  favPanel.classList.remove("open");
  histPanel.classList.remove("open");
  if (!movieModal.classList.contains("show")) overlay.classList.remove("show");
}

// Theme
function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem("omdb_theme", state.theme);
  applyTheme();
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  $("themeToggle").textContent = state.theme === "dark" ? "☀️" : "🌙";
}

// Toast
let toastTimer;
function showToast(msg, type = "success") {
  toast.textContent = msg;
  toast.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

function showLoader(show) {
  loader.classList.toggle("show", show);
}

// OMDB API Fetch
async function omdbFetch(params = {}) {
  try {
    const url = new URL(BASE_URL);
    url.searchParams.set("apikey", API_KEY);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") url.searchParams.set(k, v);
    });
    console.log("Fetching:", url.toString());
    const res = await fetch(url.toString());
    if (!res.ok) return null;
    const data = await res.json();
    console.log("Response:", data);
    return data;
  } catch (e) {
    console.error("Fetch error:", e);
    showToast("Network error. Please try again.", "error");
    return null;
  }
}

// Utilities
function getStars(rating) {
  const full = Math.min(Math.round(rating / 2), 5);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function escHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function saveStorage() {
  localStorage.setItem("omdb_favs", JSON.stringify(state.favourites));
  localStorage.setItem("omdb_hist", JSON.stringify(state.history));
}
