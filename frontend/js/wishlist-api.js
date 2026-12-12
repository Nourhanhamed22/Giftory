// Shared helper that talks to the Wishlist API (/api/v1/wishlist).
// Every call sends the JWT stored in localStorage ("token").
// Exposes one global object: WishlistAPI.
(() => {
    const WISHLIST_URL = `${window.GIFTORY_CONFIG.API_BASE_URL}/wishlist`;
    const getToken = () => localStorage.getItem("token");
    const isLoggedIn = () => Boolean(getToken());

    // Send the visitor to login.html and remember the page to come back to.
    const goToLogin = () => {
        const page = window.location.pathname.split("/").pop() + window.location.search;
        window.location.href = `login.html?redirect=${encodeURIComponent(page)}`;
    };

    // redirect: false means "don't send the user to login.html" (used when
    // just colouring hearts on page load).
    const request = async (method, path = "", body, { redirect = true } = {}) => {
        const token = getToken();
        if (!token) {
            if (redirect) goToLogin();
            throw new Error("Please log in first");
        }

        const response = await fetch(`${WISHLIST_URL}${path}`, {
            method,
            headers: {
                Authorization: `Bearer ${token}`,
                ...(body ? { "Content-Type": "application/json" } : {})
            },
            body: body ? JSON.stringify(body) : undefined
        });

        let data = {};
        try {
            data = await response.json();
        } catch (error) {
            data = {};
        }

        // Token expired or invalid: clear it and ask the user to log in again.
        if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            if (redirect) goToLogin();
            throw new Error(data.error || "Please log in again");
        }

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }
        return data;
    };

    // Full gift objects, in the order they were added.
    const getGifts = async (options) => (await request("GET", "", undefined, options)).data;

    // Just the numeric gift ids (used to colour the hearts).
    const getIds = async (options) => (await getGifts(options)).map((gift) => gift.id);

    const add = (giftId) => request("POST", "", { giftId });
    const remove = (giftId) => request("DELETE", `/${giftId}`);
    const clear = () => request("DELETE");

    window.WishlistAPI = { isLoggedIn, goToLogin, getGifts, getIds, add, remove, clear };
})();