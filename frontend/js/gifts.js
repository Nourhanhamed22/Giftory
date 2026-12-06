(() => {
  const API_URL = "http://localhost:5000/api/v1";
  const WISHLIST_KEY = "wishlist";
  const form = document.getElementById("gifts-toolbar");
  const grid = document.getElementById("gifts-grid");
  const count = document.getElementById("gifts-count");
  const searchInput = document.getElementById("gifts-search");
  const recipientSelect = document.getElementById("gifts-recipient");
  const occasionSelect = document.getElementById("gifts-occasion");
  const budgetSelect = document.getElementById("gifts-budget");
  let allGifts = [];

  const heartIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>`;

  const readWishlist = () => JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
  const writeWishlist = (ids) => localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  const pretty = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ");

  const showState = (text, isError) => {
    grid.innerHTML = `<p class="state-message${isError ? " state-error" : ""}">${text}</p>`;
  };

  const parseBudget = (value) => {
    const numbers = value.match(/\d+/g);
    if (!numbers) return { min: 0, max: Infinity };
    return { min: Number(numbers[0]), max: numbers[1] ? Number(numbers[1]) : Infinity };
  };

  const cardTemplate = (gift) => {
    const saved = readWishlist().includes(gift.id);
    return `
      <article class="gift-card">
        <div class="gift-card-media">
          <img src="../images/${gift.image}" alt="${gift.name}" loading="lazy">
          <button type="button" class="wishlist-btn${saved ? " is-active" : ""}" data-id="${gift.id}" aria-label="Add to wishlist" aria-pressed="${saved}">${heartIcon}</button>
        </div>
        <div class="gift-card-body">
          <span class="gift-tag">${pretty(gift.occasions[0])}</span>
          <h3>${gift.name}</h3>
          <p class="gift-price">${gift.price.toLocaleString("en-US")} EGP</p>
          <a href="gift-details.html?id=${gift.id}" class="btn btn-outline btn-sm">View details</a>
        </div>
      </article>`;
  };

  const renderGifts = (list) => {
    count.textContent = `${list.length} gift${list.length === 1 ? "" : "s"}`;
    if (list.length === 0) {
      showState("No gifts match your filters", false);
      return;
    }
    grid.innerHTML = list.map(cardTemplate).join("");
  };

  const applyFilters = () => {
    const text = searchInput.value.trim().toLowerCase();
    const recipient = recipientSelect.value;
    const occasion = occasionSelect.value;
    const budget = parseBudget(budgetSelect.value);

    const result = allGifts.filter((gift) =>
      (gift.name.toLowerCase().includes(text) || gift.description.toLowerCase().includes(text)) &&
      (recipient === "" || gift.recipients.includes(recipient)) &&
      (occasion === "" || gift.occasions.includes(occasion)) &&
      gift.price >= budget.min &&
      gift.price <= budget.max
    );
    renderGifts(result);
  };

  const fillFromQuery = () => {
    const params = new URLSearchParams(window.location.search);
    recipientSelect.value = params.get("recipient") || "";
    occasionSelect.value = params.get("occasion") || "";
    budgetSelect.value = params.get("budget") || "";
  };

  const loadGifts = async () => {
    const response = await fetch(`${API_URL}/gifts`);
    if (!response.ok) throw new Error("Request failed");
    const result = await response.json();
    return result.data;
  };

  const init = async () => {
    showState("Loading gifts...", false);
    try {
      allGifts = await loadGifts();
      fillFromQuery();
      applyFilters();
    } catch (error) {
      showState("Could not load gifts. Please try again.", true);
    }
  };

  form.addEventListener("input", applyFilters);
  form.addEventListener("submit", (event) => event.preventDefault());

  document.getElementById("gifts-reset").addEventListener("click", () => {
    form.reset();
    window.history.replaceState(null, "", window.location.pathname);
    applyFilters();
  });

  grid.addEventListener("click", (event) => {
    const button = event.target.closest(".wishlist-btn");
    if (!button) return;
    const id = Number(button.dataset.id);
    const ids = readWishlist();
    const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    writeWishlist(next);
    const isSaved = next.includes(id);
    button.classList.toggle("is-active", isSaved);
    button.setAttribute("aria-pressed", String(isSaved));
  });

  init();
})();