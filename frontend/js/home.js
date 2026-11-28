const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const finderForm = document.getElementById("finder-form");
const newsletterForm = document.getElementById("newsletter-form");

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

    const isRecipientValid = validateSelect("recipient", "recipient-error", "Choose who the gift is for");
    const isOccasionValid = validateSelect("occasion", "occasion-error", "Choose an occasion");
    const isBudgetValid = validateSelect("budget", "budget-error", "Choose a budget");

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

    const email = document.getElementById("newsletter-email").value.trim();

    if (!validateNewsletterEmail(email)) {
      return;
    }

    message.textContent = "Thank you for subscribing!";
    message.className = "form-message success";
    newsletterForm.reset();
  });
}