(() => {
  const API_URL = "http://localhost:5000/api/v1";
  const grid = document.getElementById("results-grid");
  const chips = document.getElementById("results-chips");
  const count = document.getElementById("results-count");
  const note = document.getElementById("results-note");
  const alertBox = document.getElementById("results-alert");
  const sortSelect = document.getElementById("results-sort");

  const BUDGET_LABELS = {
    "0-500": "Up to 500 EGP",
    "500-1000": "500 - 1,000 EGP",
    "1000-2000": "1,000 - 2,000 EGP",
    "2000-up": "Over 2,000 EGP"
  };

  const heartIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>`;

  let criteria = { recipient: "", occasion: "", budget: "" };
  let shown = [];

  // XSS protection: every value that comes from the URL or the API is escaped before it
  // is placed inside innerHTML. Plain messages use textContent instead.
  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const pretty = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ") : "Gift");
  const formatPrice = (value) => `${Number(value).toLocaleString("en-US")} EGP`;

  const parseBudget = (value) => {
    const numbers = value.match(/\d+/g);
    if (!numbers) return { min: 0, max: Infinity };
    return { min: Number(numbers[0]), max: numbers[1] ? Number(numbers[1]) : Infinity };
  };

  const showState = (text, isError) => {
    const message = document.createElement("p");
    message.className = `state-message${isError ? " state-error" : ""}`;
    message.textContent = text;
    grid.replaceChildren(message);
  };

  const showAlert = (text) => {
    alertBox.textContent = text;
    alertBox.hidden = text === "";
  };

  const readCriteria = () => {
    const params = new URLSearchParams(window.location.search);
    criteria = {
      recipient: params.get("recipient") || "",
      occasion: params.get("occasion") || "",
      budget: params.get("budget") || ""
    };
  };

  const renderChips = () => {
    const budgetLabel = Object.hasOwn(BUDGET_LABELS, criteria.budget) ? BUDGET_LABELS[criteria.budget] : criteria.budget;
    const items = [
      ["For", criteria.recipient ? pretty(criteria.recipient) : "Anyone"],
      ["Occasion", criteria.occasion ? pretty(criteria.occasion) : "Any occasion"],
      ["Budget", criteria.budget ? budgetLabel : "Any budget"]
    ];
    chips.innerHTML = items
      .map(([label, value]) => `<li class="results-chip"><span>${label}:</span> ${escapeHtml(value)}</li>`)
      .join("");
  };

  // How many of the three answers a gift satisfies (an empty answer always counts)
  const matchScore = (gift) => {
    const budget = parseBudget(criteria.budget);
    let score = 0;
    if (criteria.recipient === "" || gift.recipients.includes(criteria.recipient)) score += 1;
    if (criteria.occasion === "" || gift.occasions.includes(criteria.occasion)) score += 1;
    if (gift.price >= budget.min && gift.price <= budget.max) score += 1;
    return score;
  };

  const cardTemplate = (gift) => {
    const saved = GiftoryWishlist.has(gift.id);
    return `
      <article class="gift-card">
        <div class="gift-card-media">
          <img src="../images/${escapeHtml(gift.image)}" alt="${escapeHtml(gift.name)}" loading="lazy">
          <button type="button" class="wishlist-btn${saved ? " is-active" : ""}" data-id="${Number(gift.id)}" aria-label="Add ${escapeHtml(gift.name)} to wishlist" aria-pressed="${saved}">${heartIcon}</button>
        </div>
        <div class="gift-card-body">
          <span class="gift-tag">${escapeHtml(pretty(gift.occasions[0]))}</span>
          <h3>${escapeHtml(gift.name)}</h3>
          <p class="gift-price">${formatPrice(gift.price)}</p>
          <a href="gift-details.html?id=${Number(gift.id)}" class="btn btn-outline btn-sm">View details</a>
        </div>
      </article>`;
  };

  const sortList = (list) => {
    const sorted = [...list];
    if (sortSelect.value === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sortSelect.value === "price-desc") sorted.sort((a, b) => b.price - a.price);
    return sorted;
  };

  const render = () => {
    count.textContent = `${shown.length} gift${shown.length === 1 ? "" : "s"}`;
    grid.innerHTML = sortList(shown).map(cardTemplate).join("");
  };

  // GET /api/v1/gifts (with the filters from the URL). The backend validates the values
  // and answers 400 for a bad budget, which we show as an error message.
  const fetchGifts = async (useFilters) => {
    const params = new URLSearchParams();
    if (useFilters) {
      if (criteria.recipient) params.set("recipient", criteria.recipient);
      if (criteria.occasion) params.set("occasion", criteria.occasion);
      if (criteria.budget) params.set("budget", criteria.budget);
    }
    const query = params.toString();
    const response = await fetch(`${API_URL}/gifts${query ? `?${query}` : ""}`);
    let result = {};
    try {
      result = await response.json();
    } catch (error) {
      result = {};
    }
    if (!response.ok) {
      throw new Error(result.error || result.message || "Could not load gifts");
    }
    return result.data;
  };

  const findMatches = async () => {
    const exact = await fetchGifts(true);
    if (exact.length > 0) {
      note.hidden = true;
      shown = exact;
      render();
      return;
    }

    // No perfect match: show the closest gifts instead of an empty page.
    const everything = await fetchGifts(false);
    const scored = everything.map((gift) => ({ gift, score: matchScore(gift) }));
    const best = scored.length > 0 ? Math.max(...scored.map((item) => item.score)) : 0;
    if (best < 2) {
      note.hidden = true;
      shown = [];
      count.textContent = "0 gifts";
      showState("No gifts match your answers", false);
      return;
    }
    note.hidden = false;
    note.textContent = "No gift matches every answer, so here are the closest ones.";
    shown = scored.filter((item) => item.score === best).map((item) => item.gift);
    render();
  };

  const init = async () => {
    readCriteria();
    renderChips();
    showState("Loading your matches...", false);
    try {
      await GiftoryWishlist.load();
      await findMatches();
    } catch (error) {
      count.textContent = "";
      note.hidden = true;
      showState(error.message || "Something went wrong", true);
    }
  };

  sortSelect.addEventListener("change", () => {
    if (shown.length > 0) render();
  });

  grid.addEventListener("click", async (event) => {
    const button = event.target.closest(".wishlist-btn");
    if (!button) return;
    showAlert("");
    try {
      const isSaved = await GiftoryWishlist.toggle(Number(button.dataset.id));
      if (isSaved === null) return; // not logged in: sent to the login page
      button.classList.toggle("is-active", isSaved);
      button.setAttribute("aria-pressed", String(isSaved));
    } catch (error) {
      showAlert(error.message || "Could not update your wishlist");
    }
  });

  init();
})();
