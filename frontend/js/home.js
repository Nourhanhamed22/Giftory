const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const finderForm = document.getElementById("finder-form");
const newsletterForm = document.getElementById("newsletter-form");
const featuredGrid = document.getElementById("featured-gifts");

const heartIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
`;

let savedIds = [];

const pretty = (value) =>
  value
    ? value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ")
    : "Gift";

// Featured Gifts

// Every value is escaped before it goes into innerHTML (prevents XSS).
const cardTemplate = (gift) => {
  const saved = savedIds.includes(gift.id);
  const occasion = escapeHtml(pretty(gift.occasions?.[0]));
  const name = escapeHtml(gift.name);

  return `
    <article class="gift-card">
      <div class="gift-card-media">
        <img src="../images/${escapeHtml(gift.image)}" alt="${name}" loading="lazy">

        <button
          type="button"
          class="wishlist-btn${saved ? " is-active" : ""}"
          data-id="${escapeHtml(gift.id)}"
          aria-label="Add to wishlist"
          aria-pressed="${saved}"
        >
          ${heartIcon}
        </button>
      </div>

      <div class="gift-card-body">
        <span class="gift-tag">${occasion}</span>
        <h3>${name}</h3>
        <p class="gift-price">${escapeHtml(gift.price.toLocaleString("en-US"))} EGP</p>
        <a href="gift-details.html?id=${encodeURIComponent(gift.id)}" class="btn btn-outline btn-sm">
          View details
        </a>
      </div>
    </article>
  `;
};

const loadFeaturedGifts = async () => {
  if (!featuredGrid) return;

  featuredGrid.innerHTML = `
    <p class="state-message">Loading featured gifts...</p>
  `;

  try {
    const response = await fetch(
      `${window.GIFTORY_CONFIG.API_BASE_URL}/gifts?featured=true`
    );

    if (!response.ok) {
      throw new Error("Could not load featured gifts");
    }

    const result = await response.json();
    const gifts = result.data;

    if (!gifts || gifts.length === 0) {
      featuredGrid.innerHTML = `
        <p class="state-message">No featured gifts available right now.</p>
      `;
      return;
    }

    savedIds = WishlistAPI.isLoggedIn()
      ? await WishlistAPI.getIds({ redirect: false }).catch(() => [])
      : [];

    featuredGrid.innerHTML = gifts.map(cardTemplate).join("");
  } catch (error) {
    featuredGrid.innerHTML = `
      <p class="state-message state-error">
        ${escapeHtml(error.message || "Something went wrong while loading gifts.")}
      </p>
    `;
  }
};

// Wishlist

if (featuredGrid) {
  featuredGrid.addEventListener("click", async (event) => {
    const button = event.target.closest(".wishlist-btn");

    if (!button) return;

    if (!WishlistAPI.isLoggedIn()) {
      WishlistAPI.goToLogin();
      return;
    }

    const id = Number(button.dataset.id);
    const wasSaved = button.classList.contains("is-active");

    try {
      if (wasSaved) {
        await WishlistAPI.remove(id);
      } else {
        await WishlistAPI.add(id);
      }

      button.classList.toggle("is-active", !wasSaved);
      button.setAttribute("aria-pressed", String(!wasSaved));
    } catch (error) {
      alert(error.message);
    }
  });
}

// Gift Finder

function setError(id, message) {
  document.getElementById(id).textContent = message;
}

function clearErrors(form) {
  form.querySelectorAll(".error").forEach((span) => {
    span.textContent = "";
  });
}

function validateSelect(id, errorId, message) {
  const value = document.getElementById(id).value;

  if (value === "") {
    setError(errorId, message);
    return false;
  }

  return true;
}

// Newsletter

function validateNewsletterEmail(value) {
  if (value === "") {
    setError("newsletter-email-error", "Email is required");
    return false;
  }

  if (!emailPattern.test(value)) {
    setError("newsletter-email-error", "Enter a valid email address");
    return false;
  }

  return true;
}

if (finderForm) {
  finderForm.noValidate = true;

  finderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors(finderForm);

    const isRecipientValid = validateSelect(
      "recipient",
      "recipient-error",
      "Choose who the gift is for"
    );

    const isOccasionValid = validateSelect(
      "occasion",
      "occasion-error",
      "Choose an occasion"
    );

    const isBudgetValid = validateSelect(
      "budget",
      "budget-error",
      "Choose a budget"
    );

    if (!isRecipientValid || !isOccasionValid || !isBudgetValid) {
      return;
    }

    finderForm.submit();
  });
}

if (newsletterForm) {
  newsletterForm.noValidate = true;

  const message = document.getElementById("newsletter-message");

  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors(newsletterForm);

    message.textContent = "";
    message.className = "form-message";

    const email = document
      .getElementById("newsletter-email")
      .value.trim();

    if (!validateNewsletterEmail(email)) {
      return;
    }

    message.textContent = "Thank you for subscribing!";
    message.className = "form-message success";

    newsletterForm.reset();
  });
}

// Initialize Home Page

loadFeaturedGifts();