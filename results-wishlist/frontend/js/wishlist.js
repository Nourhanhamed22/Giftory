(() => {
  const grid = document.getElementById("wishlist-grid");
  const summary = document.getElementById("wishlist-summary");
  const clearButton = document.getElementById("wishlist-clear");
  const alertBox = document.getElementById("wishlist-alert");

  const heartIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>`;

  let savedGifts = [];

  // XSS protection: values from the API are escaped before they go inside innerHTML.
  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const pretty = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ") : "Gift");
  const formatPrice = (value) => `${Number(value).toLocaleString("en-US")} EGP`;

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

  const showLoginRequired = () => {
    summary.textContent = "";
    clearButton.hidden = true;
    grid.innerHTML = `
      <div class="wishlist-empty">
        <h2>Log in to see your wishlist</h2>
        <p>Your wishlist is saved to your account, so you can open it on any device.</p>
        <div class="wishlist-empty-actions">
          <a href="login.html" class="btn">Log in</a>
          <a href="register.html" class="btn btn-outline">Create an account</a>
        </div>
      </div>`;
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

  const cardTemplate = (gift) => `
    <article class="gift-card">
      <div class="gift-card-media">
        <img src="../images/${escapeHtml(gift.image)}" alt="${escapeHtml(gift.name)}" loading="lazy">
        <button type="button" class="wishlist-btn is-active" data-id="${Number(gift.id)}" aria-label="Remove ${escapeHtml(gift.name)} from wishlist" aria-pressed="true">${heartIcon}</button>
      </div>
      <div class="gift-card-body">
        <span class="gift-tag">${escapeHtml(pretty(gift.occasions[0]))}</span>
        <h3>${escapeHtml(gift.name)}</h3>
        <p class="gift-price">${formatPrice(gift.price)}</p>
        <a href="gift-details.html?id=${Number(gift.id)}" class="btn btn-outline btn-sm">View details</a>
      </div>
    </article>`;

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
    if (!GiftoryWishlist.isLoggedIn()) {
      showLoginRequired();
      return;
    }
    showState("Loading your wishlist...", false);
    try {
      savedGifts = await GiftoryWishlist.fetchSaved();
      render();
    } catch (error) {
      showState(error.message || "Could not load your wishlist", true);
    }
  };

  grid.addEventListener("click", async (event) => {
    const button = event.target.closest(".wishlist-btn");
    if (!button) return;
    showAlert("");
    const id = Number(button.dataset.id);
    try {
      await GiftoryWishlist.remove(id);
      savedGifts = savedGifts.filter((gift) => gift.id !== id);
      render();
    } catch (error) {
      showAlert(error.message || "Could not update your wishlist");
    }
  });

  clearButton.addEventListener("click", async () => {
    showAlert("");
    try {
      await GiftoryWishlist.clear();
      savedGifts = [];
      render();
    } catch (error) {
      showAlert(error.message || "Could not clear your wishlist");
    }
  });

  init();
})();
