// Shared wishlist helper (talks to /api/v1/wishlist).
// Load it BEFORE the page script:  <script src="../js/wishlist-api.js"></script>
// It only creates one global name: GiftoryWishlist (everything else is private).
//
//   await GiftoryWishlist.load()        -> fills the saved ids (empty when logged out)
//   GiftoryWishlist.has(id)             -> true / false (after load)
//   await GiftoryWishlist.toggle(id)    -> true (saved) / false (removed) / null (sent to login)
//   await GiftoryWishlist.fetchSaved()  -> the saved gift objects (wishlist page)
//   await GiftoryWishlist.remove(id)    -> remove one gift
//   await GiftoryWishlist.clear()       -> remove all gifts
(() => {
  const API_URL = "http://localhost:5000/api/v1";
  const LOGIN_PAGE = "login.html";
  let savedIds = new Set();

  const getToken = () => localStorage.getItem("token");
  const isLoggedIn = () => Boolean(getToken());
  const goToLogin = () => {
    window.location.href = LOGIN_PAGE;
  };

  // One place for every wishlist request: adds the token and turns errors into Error objects.
  const request = async (path, options = {}) => {
    const response = await fetch(`${API_URL}/wishlist${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      }
    });
    let data = {};
    try {
      data = await response.json();
    } catch (error) {
      data = {};
    }

    if (response.status === 401) {
      // Token expired or invalid: log the user out and ask them to log in again.
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      savedIds = new Set();
      goToLogin();
      throw new Error("Please log in again");
    }
    if (!response.ok) {
      // The auth API uses "error", the gifts API uses "message": accept both.
      throw new Error(data.error || data.message || "Something went wrong");
    }
    return data;
  };

  const load = async () => {
    savedIds = new Set();
    if (!isLoggedIn()) return savedIds;
    try {
      const result = await request("");
      savedIds = new Set(result.data.map((gift) => gift.id));
    } catch (error) {
      savedIds = new Set(); // the page still works, hearts just start empty
    }
    return savedIds;
  };

  const fetchSaved = async () => {
    const result = await request("");
    savedIds = new Set(result.data.map((gift) => gift.id));
    return result.data;
  };

  const toggle = async (id) => {
    if (!isLoggedIn()) {
      goToLogin();
      return null;
    }
    if (savedIds.has(id)) {
      await request(`/${id}`, { method: "DELETE" });
      savedIds.delete(id);
      return false;
    }
    await request("", { method: "POST", body: JSON.stringify({ giftId: id }) });
    savedIds.add(id);
    return true;
  };

  const remove = async (id) => {
    await request(`/${id}`, { method: "DELETE" });
    savedIds.delete(id);
  };

  const clear = async () => {
    await request("", { method: "DELETE" });
    savedIds = new Set();
  };

  window.GiftoryWishlist = {
    isLoggedIn,
    has: (id) => savedIds.has(id),
    load,
    fetchSaved,
    toggle,
    remove,
    clear
  };
})();
