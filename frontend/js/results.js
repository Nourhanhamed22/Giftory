(() => {
  const WISHLIST_KEY = "wishlist";
  const grid = document.getElementById("results-grid");
  const chips = document.getElementById("results-chips");
  const count = document.getElementById("results-count");
  const note = document.getElementById("results-note");
  const sortSelect = document.getElementById("results-sort");

  const BUDGET_LABELS = {
    "0-500": "Up to 500 EGP",
    "500-1000": "500 - 1,000 EGP",
    "1000-2000": "1,000 - 2,000 EGP",
    "2000-up": "Over 2,000 EGP"
  };

  const heartIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>`;

  let allGifts = [];
  let criteria = { recipient: "", occasion: "", budget: "" };
  let shown = [];

  const readWishlist = () => {
    try {
      const ids = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
      return Array.isArray(ids) ? ids : [];
    } catch (error) {
      return [];
    }
  };
  const writeWishlist = (ids) => localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  const pretty = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ");
  const formatPrice = (value) => `${value.toLocaleString("en-US")} EGP`;

  const parseBudget = (value) => {
    const numbers = value.match(/\d+/g);
    if (!numbers) return { min: 0, max: Infinity };
    return { min: Number(numbers[0]), max: numbers[1] ? Number(numbers[1]) : Infinity };
  };

  // Every value is escaped before it goes into innerHTML (prevents XSS).
  const showState = (text, isError) => {
    grid.innerHTML = `<p class="state-message${isError ? " state-error" : ""}">${escapeHtml(text)}</p>`;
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
    const items = [
      ["For", criteria.recipient ? pretty(criteria.recipient) : "Anyone"],
      ["Occasion", criteria.occasion ? pretty(criteria.occasion) : "Any occasion"],
      ["Budget", criteria.budget ? BUDGET_LABELS[criteria.budget] || criteria.budget : "Any budget"]
    ];
    chips.innerHTML = items
      .map(([label, value]) => `<li class="results-chip"><span>${escapeHtml(label)}:</span> ${escapeHtml(value)}</li>`)
      .join("");
  };

  // How many of the three answers a gift satisfies (empty answer always counts)
  const matchScore = (gift) => {
    const budget = parseBudget(criteria.budget);
    let score = 0;
    if (criteria.recipient === "" || gift.recipients.includes(criteria.recipient)) score += 1;
    if (criteria.occasion === "" || gift.occasions.includes(criteria.occasion)) score += 1;
    if (gift.price >= budget.min && gift.price <= budget.max) score += 1;
    return score;
  };

  const cardTemplate = (gift) => {
    const saved = readWishlist().includes(gift.id);
    const id = escapeHtml(gift.id);
    const name = escapeHtml(gift.name);
    return `
      <article class="gift-card">
        <div class="gift-card-media">
          <img src="../images/${escapeHtml(gift.image)}" alt="${name}" loading="lazy">
          <button type="button" class="wishlist-btn${saved ? " is-active" : ""}" data-id="${id}" aria-label="Add ${name} to wishlist" aria-pressed="${saved}">${heartIcon}</button>
        </div>
        <div class="gift-card-body">
          <span class="gift-tag">${escapeHtml(pretty(gift.occasions[0]))}</span>
          <h3>${name}</h3>
          <p class="gift-price">${escapeHtml(formatPrice(gift.price))}</p>
          <a href="gift-details.html?id=${encodeURIComponent(gift.id)}" class="btn btn-outline btn-sm">View details</a>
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

  const findMatches = () => {
    const scored = allGifts.map((gift) => ({ gift, score: matchScore(gift) }));
    const exact = scored.filter((item) => item.score === 3).map((item) => item.gift);
    if (exact.length > 0) {
      note.hidden = true;
      shown = exact;
      render();
      return;
    }

    // No perfect match: offer the closest gifts instead of an empty page
    const best = Math.max(...scored.map((item) => item.score));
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

  const loadGifts = async () => {
  const params = new URLSearchParams(window.location.search);
  const hasCriteria = ["recipient", "occasion", "budget", "interest"].some((key) => params.get(key));
  const path = hasCriteria ? `/gifts/recommend?${params.toString()}` : "/gifts";
  const response = await fetch(`${window.GIFTORY_CONFIG.API_BASE_URL}${path}`);
  if (!response.ok) throw new Error("Could not load gifts");
  const body = await response.json();
  return body.data;
};

  const init = async () => {
    readCriteria();
    renderChips();
    showState("Loading your matches...", false);
    try {
      allGifts = await loadGifts();
      findMatches();
    } catch (error) {
      showState(error.message || "Something went wrong", true);
    }
  };

  sortSelect.addEventListener("change", () => {
    if (shown.length > 0) render();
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