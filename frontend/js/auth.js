const API_URL = window.GIFTORY_CONFIG.API_BASE_URL;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

function setError(id, message) {
  document.getElementById(id).textContent = message;
}

function clearErrors(form) {
  form.querySelectorAll(".error").forEach((span) => {
    span.textContent = "";
  });
}

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = `form-message ${type}`;
}

function clearMessage(element) {
  element.textContent = "";
  element.className = "form-message";
}

function setLoading(button, isLoading, idleText, loadingText) {
  button.disabled = isLoading;
  button.textContent = isLoading ? loadingText : idleText;
}

function validateEmail(value) {
  if (value === "") {
    setError("email-error", "Email is required");
    return false;
  }
  if (!emailPattern.test(value)) {
    setError("email-error", "Enter a valid email address");
    return false;
  }
  return true;
}

function validateLoginPassword(value) {
  if (value === "") {
    setError("password-error", "Password is required");
    return false;
  }
  return true;
}

function validateFullName(value) {
  if (value === "") {
    setError("fullName-error", "Full name is required");
    return false;
  }
  if (value.length < 3) {
    setError("fullName-error", "Name must be at least 3 characters");
    return false;
  }
  return true;
}

function validateNewPassword(value) {
  if (value === "") {
    setError("password-error", "Password is required");
    return false;
  }
  if (value.length < 8) {
    setError("password-error", "Password must be at least 8 characters");
    return false;
  }
  return true;
}

function validateConfirmPassword(password, confirmPassword) {
  if (confirmPassword === "") {
    setError("confirmPassword-error", "Please confirm your password");
    return false;
  }
  if (password !== confirmPassword) {
    setError("confirmPassword-error", "Passwords do not match");
    return false;
  }
  return true;
}

async function sendRequest(path, payload) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  // The server may return a non-JSON body (for example a proxy error page).
  let data = {};
  try {
    data = await response.json();
  } catch (parseError) {
    data = {};
  }

  if (!response.ok) {
    // Most API errors use "error". The rate limiter uses "message".
    const text = data.error || data.message;
    if (text) {
      throw new Error(text);
    }
    if (response.status === 429) {
      throw new Error("Too many attempts. Please try again later.");
    }
    throw new Error("Something went wrong. Please try again.");
  }

  return data;
}

function getErrorText(error) {
  // fetch() throws a TypeError when the server cannot be reached.
  if (error instanceof TypeError) {
    return "Cannot reach the server. Please try again later.";
  }
  return error.message;
}

if (loginForm) {
  loginForm.noValidate = true;

  const message = document.getElementById("login-message");
  const button = document.getElementById("login-btn");

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors(loginForm);
    clearMessage(message);

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const isEmailValid = validateEmail(email);
    const isPasswordValid = validateLoginPassword(password);

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    setLoading(button, true, "Login", "Logging in...");
    try {
      const data = await sendRequest("/auth/login", { email, password });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      showMessage(message, "Welcome back! Redirecting...", "success");
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect");

      const allowedPages = [
        "index.html",
        "wishlist.html",
        "gifts.html",
        "gift-details.html",
        "gift-finder.html",
        "results.html"
      ];

      const redirectPage = (redirect || "").split("?")[0];
      const targetPage = allowedPages.includes(redirectPage)
        ? redirect
        : "index.html";

      setTimeout(() => {
        window.location.href = targetPage;
      }, 1200);
    } catch (error) {
      showMessage(message, getErrorText(error), "failure");
    } finally {
      setLoading(button, false, "Login", "Logging in...");
    }
  });
}

if (registerForm) {
  registerForm.noValidate = true;

  const message = document.getElementById("register-message");
  const button = document.getElementById("register-btn");

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors(registerForm);
    clearMessage(message);

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const isNameValid = validateFullName(fullName);
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validateNewPassword(password);
    const isConfirmValid = validateConfirmPassword(password, confirmPassword);

    if (!isNameValid || !isEmailValid || !isPasswordValid || !isConfirmValid) {
      return;
    }

    setLoading(button, true, "Create account", "Creating account...");

    try {
      await sendRequest("/auth/register", { fullName, email, password });
      showMessage(message, "Account created! Redirecting to login...", "success");
      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);
    } catch (error) {
      showMessage(message, getErrorText(error), "failure");
    } finally {
      setLoading(button, false, "Create account", "Creating account...");
    }
  });
}