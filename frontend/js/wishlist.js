(() => {
  const grid = document.getElementById("wishlist-grid");
  const summary = document.getElementById("wishlist-summary");
  const clearButton = document.getElementById("wishlist-clear");

  const heartIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>`;

  const pretty = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ");
  const formatPrice = (value) => `${value.toLocaleString("en-US")} EGP`;

  let savedGifts = [];

  // Every value is escaped before it goes into innerHTML (prevents XSS).
  const showState = (text, isError) => {
    grid.innerHTML = `<p class="state-message${isError ? " state-error" : ""}">${escapeHtml(text)}</p>`;
  };

  const showEmpty = () => {
    summary.textContent = "";
    clearButton.hidden = true;
    grid.innerHTML = `
      <div class="wishlist-empty">
        <h2>Your wishlist is empty</h2>
        <p>Tap the heart on any gift to save it here and come back to it later.</p>
        <div class="wishlist-empty-actions">
          <a href="gifts.html" class="btn">Browse gifts</a>
          <a href="gift-finder.html" class="btn btn-outline">Try the Gift Finder</a>
        </div>
      </div>`;
  };

  const cardTemplate = (gift) => {
    const name = escapeHtml(gift.name);

    return `
    <article class="gift-card">
      <div class="gift-card-media">
        <img src="../images/${escapeHtml(gift.image)}" alt="${name}" loading="lazy">
        <button type="button" class="wishlist-btn is-active" data-id="${escapeHtml(gift.id)}" aria-label="Remove ${name} from wishlist" aria-pressed="true">${heartIcon}</button>
      </div>
      <div class="gift-card-body">
        <span class="gift-tag">${escapeHtml(pretty(gift.occasions[0]))}</span>
        <h3>${name}</h3>
        <p class="gift-price">${escapeHtml(formatPrice(gift.price))}</p>
        <a href="gift-details.html?id=${encodeURIComponent(gift.id)}" class="btn btn-outline btn-sm">View details</a>
      </div>
    </article>`;
  };

  const render = () => {
    if (savedGifts.length === 0) {
      showEmpty();
      return;
    }
    const total = savedGifts.reduce((sum, gift) => sum + gift.price, 0);
    summary.textContent = `${savedGifts.length} saved gift${savedGifts.length === 1 ? "" : "s"} · ${formatPrice(total)} in total`;
    clearButton.hidden = false;
    grid.innerHTML = savedGifts.map(cardTemplate).join("");
  };

  const init = async () => {
    if (!WishlistAPI.isLoggedIn()) {
      WishlistAPI.goToLogin();
      return;
    }
    showState("Loading your wishlist...", false);
    try {
      savedGifts = await WishlistAPI.getGifts();
      render();
    } catch (error) {
      showState(error.message || "Something went wrong", true);
    }
  };

  grid.addEventListener("click", async (event) => {
    const button = event.target.closest(".wishlist-btn");
    if (!button) return;
    const id = Number(button.dataset.id);
    try {
      await WishlistAPI.remove(id);
      savedGifts = savedGifts.filter((gift) => gift.id !== id);
      render();
    } catch (error) {
      alert(error.message);
    }
  });

  clearButton.addEventListener("click", async () => {
    try {
      await WishlistAPI.clear();
      savedGifts = [];
      render();
    } catch (error) {
      alert(error.message);
    }
  });

  init();
})();