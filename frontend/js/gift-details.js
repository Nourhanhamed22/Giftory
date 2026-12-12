(() => {
  const API_URL = window.GIFTORY_CONFIG.API_BASE_URL;
  const WISHLIST_KEY = "wishlist";
  const content = document.getElementById("details-content");
  const relatedSection = document.getElementById("details-related");
  const relatedGrid = document.getElementById("details-related-grid");
  const TOKEN_KEY = "token";

  const heartIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>`;

  const readWishlist = () => JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
  const writeWishlist = (ids) => localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  const pretty = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ");

  const toggleWishlist = (id) => {
    const ids = readWishlist();
    const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    writeWishlist(next);
    return next.includes(id);
  };

  // Every value is escaped before it goes into innerHTML (prevents XSS).
  const showState = (text, isError) => {
    content.innerHTML = `<p class="state-message${isError ? " state-error" : ""}">${escapeHtml(text)}</p>`;
  };

  const cardTemplate = (gift) => {
    const saved = readWishlist().includes(gift.id);
    const name = escapeHtml(gift.name);
    return `
      <article class="gift-card">
        <div class="gift-card-media">
          <img src="../images/${escapeHtml(gift.image)}" alt="${name}" loading="lazy">
          <button type="button" class="wishlist-btn${saved ? " is-active" : ""}" data-id="${escapeHtml(gift.id)}" aria-label="Add to wishlist" aria-pressed="${saved}">${heartIcon}</button>
        </div>
        <div class="gift-card-body">
          <span class="gift-tag">${escapeHtml(pretty(gift.occasions[0]))}</span>
          <h3>${name}</h3>
          <p class="gift-price">${escapeHtml(gift.price.toLocaleString("en-US"))} EGP</p>
          <a href="gift-details.html?id=${encodeURIComponent(gift.id)}" class="btn btn-outline btn-sm">View details</a>
        </div>
      </article>`;
  };

  const detailsTemplate = (gift) => `
    <div class="details-media">
      <img src="../images/${escapeHtml(gift.image)}" alt="${escapeHtml(gift.name)}">
    </div>
    <div class="details-info">
      <span class="gift-tag">${escapeHtml(gift.category ? gift.category.name : "")}</span>
      <h1>${escapeHtml(gift.name)}</h1>
      <p class="gift-price">${escapeHtml(gift.price.toLocaleString("en-US"))} EGP</p>
      <p>${escapeHtml(gift.description)}</p>
      <ul class="details-meta">
        <li>Occasions: ${escapeHtml(gift.occasions.map(pretty).join(", "))}</li>
        <li>For: ${escapeHtml(gift.recipients.map(pretty).join(", "))}</li>
        <li>Interests: ${escapeHtml(gift.interests.map(pretty).join(", "))}</li>
      </ul>
      <button type="button" class="btn" id="details-wishlist"></button>
    </div>`;

  const loadGifts = async () => {
    const response = await fetch(`${API_URL}/gifts`);
    if (!response.ok) throw new Error("Request failed");
    const result = await response.json();
    return result.data;
  };
  const loadReviews = async (giftId, box) => {
    const summary = box.querySelector(".details-reviews-summary");
    const list = box.querySelector(".details-reviews-list");
    const response = await fetch(`${API_URL}/gifts/${giftId}/reviews`);
    if (!response.ok) throw new Error("Request failed");
    const result = await response.json();

    summary.textContent = result.count
      ? `${result.average} / 5 (${result.count} review${result.count === 1 ? "" : "s"})`
      : "No reviews yet";
    list.replaceChildren();

    result.data.forEach((review) => {
      const item = document.createElement("article");
      item.className = "details-review";
      const head = document.createElement("strong");
      head.textContent = `${review.user ? review.user.fullName : "User"} - ${review.rating}/5`;
      const text = document.createElement("p");
      text.textContent = review.comment || "";
      item.append(head, text);
      list.append(item);
    });
  };

  const setupReviews = (giftId) => {
    const box = document.createElement("section");
    box.className = "container details-reviews";
    box.innerHTML = `
    <h2>Reviews</h2>
    <p class="details-reviews-summary"></p>
    <div class="details-reviews-list"></div>
    <form class="details-review-form">
      <div class="form-field">
        <label for="details-rating">Rating</label>
        <select id="details-rating" name="rating" required>
          <option value="5">5</option>
          <option value="4">4</option>
          <option value="3">3</option>
          <option value="2">2</option>
          <option value="1">1</option>
        </select>
      </div>
      <div class="form-field">
        <label for="details-comment">Comment</label>
        <textarea id="details-comment" name="comment" maxlength="500"></textarea>
      </div>
      <button type="submit" class="btn btn-sm">Submit review</button>
      <p class="details-review-message" role="status"></p>
    </form>`;
    content.insertAdjacentElement("afterend", box);

    const form = box.querySelector(".details-review-form");
    const message = box.querySelector(".details-review-message");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        message.textContent = "Please log in to write a review.";
        return;
      }
      try {
        const response = await fetch(`${API_URL}/gifts/${giftId}/reviews`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            rating: Number(form.rating.value),
            comment: form.comment.value.trim()
          })
        });
        const result = await response.json();
        if (!response.ok) {
          message.textContent = result.message || "Could not save the review.";
          return;
        }
        form.reset();
        message.textContent = "Thanks for your review!";
        await loadReviews(giftId, box);
      } catch (error) {
        message.textContent = "Could not save the review.";
      }
    });

    loadReviews(giftId, box).catch(() => {
      box.querySelector(".details-reviews-summary").textContent = "Could not load reviews.";
    });
  };
  const init = async () => {
    showState("Loading gift...", false);
    try {
      const gifts = await loadGifts();
      const id = Number(new URLSearchParams(window.location.search).get("id"));
      const gift = gifts.find((item) => item.id === id);

      if (!gift) {
        showState("Gift not found", true);
        return;
      }

      document.title = `Giftory | ${gift.name}`;
      content.innerHTML = detailsTemplate(gift);

      const wishlistButton = document.getElementById("details-wishlist");
      const updateLabel = () => {
        wishlistButton.textContent = readWishlist().includes(gift.id) ? "Remove from wishlist" : "Add to wishlist";
      };
      updateLabel();
      setupReviews(gift.id);
      wishlistButton.addEventListener("click", () => {
        toggleWishlist(gift.id);
        updateLabel();
      });

      const related = gifts
        .filter((item) => item.id !== gift.id && item.occasions.some((occasion) => gift.occasions.includes(occasion)))
        .slice(0, 4);
      if (related.length > 0) {
        relatedGrid.innerHTML = related.map(cardTemplate).join("");
        relatedSection.hidden = false;
      }
    } catch (error) {
      showState("Could not load gift. Please try again.", true);
    }
  };

  relatedGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".wishlist-btn");
    if (!button) return;
    const isSaved = toggleWishlist(Number(button.dataset.id));
    button.classList.toggle("is-active", isSaved);
    button.setAttribute("aria-pressed", String(isSaved));
  });

  init();
})();