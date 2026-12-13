# Giftory - Bug Reports

Prepared by: Merna (Testing) | Project: Giftory | Environment: Windows, Node.js, Chrome, MongoDB Atlas

Severity: **High** = feature broken or security risk | **Medium** = wrong behaviour, workaround exists | **Low** = cosmetic or code quality.
Status: **Fixed** (merged or ready in a PR) | **Open** (still needs a fix).

| ID | Title | Severity | Found in | Status | Fixed by |
|---|---|---|---|---|---|
| BUG-01 | XSS in results page (URL value placed in innerHTML) | High | results.js | Fixed | results-wishlist branch |
| BUG-02 | Login and Register call a route that does not exist | High | auth.js / backend | Fixed | PR #10 (auth-api) |
| BUG-03 | Negative budget accepted by the gifts API | Medium | giftController.js | Fixed | PR #9 |
| BUG-04 | Gift id not validated (abc, 1.5, 0, -1) | Medium | giftController.js | Fixed | PR #7 / PR #9 |
| BUG-05 | Results and Wishlist pages read data.js, not the API | Medium | results.js, wishlist.js | Fixed | results-wishlist branch |
| BUG-06 | Wishlist lives in localStorage, not in the database | Medium | all pages with a heart | Partially fixed | Wishlist API + wishlist-api.js |
| BUG-07 | Same innerHTML risk in gifts, gift-details and home pages | Medium | gifts.js, gift-details.js, home.js | Fixed | PR #20 (escapeHtml) |
| BUG-08 | Stray Arabic character after the Featured heading | Low | index.html | Fixed | Nourhan |
| BUG-09 | Error responses use two different keys | Low | gifts API vs auth API | Open | Team decision |
| BUG-10 | API_URL declared in several places | Low | auth.js and page files | Partially fixed | Shared frontend/js/config.js |
| BUG-11 | gift-details.js downloads all gifts to show one | Low | gift-details.js | Open | Malak |

---

## BUG-01 - XSS in the results page
- **Severity:** High (security)
- **Steps:** open `results.html?budget=<img src=x onerror=alert(1)>`.
- **Expected:** the value is shown as plain text, or rejected.
- **Actual:** the budget value was inserted into `innerHTML` in the answer chips, so the script ran.
- **Cause:** values from the URL and from the API were written into `innerHTML` without escaping.
- **Fix:** an `escapeHtml()` function escapes every value before it enters a template; messages use `textContent`; ids are converted with `Number()`. The gifts API also answers 400 for a bad budget, which the page shows as an error message.
- **Retest:** TC-M12 in the Test Report.

## BUG-02 - Login and Register not working
- **Severity:** High
- **Actual:** `auth.js` posted to a route that the backend did not have, so both forms failed.
- **Fix:** PR #10 added `/api/v1/auth/register`, `/login` and `/profile` and connected `auth.js`.
- **Retest:** TC-14 to TC-19 (automated).

## BUG-03 - Negative budget accepted
- **Steps:** `GET /api/v1/gifts?budget=-100-500`
- **Expected:** 400 Bad Request. **Actual (before):** the request passed.
- **Fix:** PR #9 validates min and max (numbers, not negative, min not greater than max, `up` allowed as open end).
- **Retest:** TC-10 (automated).

## BUG-04 - Gift id not validated
- **Steps:** `GET /api/v1/gifts/abc`, `/1.5`, `/0`, `/-3`
- **Expected:** 400. A valid id that does not exist gives 404.
- **Fix:** only whole numbers greater than zero are accepted.
- **Retest:** TC-12, TC-13 (automated).

## BUG-05 - Pages read data.js
- **Actual:** `results.js` and `wishlist.js` used `GIFTS_DATA`, so a change in the database was never shown.
- **Fix:** both pages call `/api/v1/gifts` and `/api/v1/wishlist`. `data.js` is kept until every page is connected.

## BUG-06 - Wishlist stored in localStorage
- **Actual:** the wishlist was shared by everyone using the same browser, lost on another device, and independent of the logged-in user.
- **Fix:** new `Wishlist` collection (one document per user) and `/api/v1/wishlist` routes protected by the JWT middleware. The heart sends the user to the login page when nobody is logged in.
- **Note:** the old `wishlist` localStorage key is no longer used by the new code, so it is not removed on logout.
- **Retest:** TC-20 to TC-29 (automated) and TC-M05 to TC-M10.

## BUG-07 - Same innerHTML risk in other pages
- **Details:** card templates in `gifts.js`, `gift-details.js` and `home.js` put `gift.name` and `gift.description` into `innerHTML`. The data comes from the database, so the risk is lower, but it is the same weakness as BUG-01.
- **Suggested fix:** use the same `escapeHtml()` helper for every value inside a template.

## BUG-08 - Stray character in index.html
- **Details:** an extra Arabic diacritic appears after the closing `</div>` of the Featured section heading. Remove it.

## BUG-09 - Two error formats
- **Details:** auth returns `{ "error": "..." }`, gifts return `{ "message": "..." }`. The wishlist API uses `error` (as in the team guide). `wishlist-api.js` reads both keys, so nothing breaks, but one format should be chosen.

## BUG-10 - API_URL in several places
- **Details:** `auth.js` declares a global `const API_URL`. If another script declares the same global name, the page stops with "Identifier has already been declared". Page files avoid this by declaring it inside an IIFE. Suggested: one shared `js/api.js`.

## BUG-11 - gift-details.js loads every gift
- **Details:** the page calls `GET /gifts` and searches the array, although `GET /gifts/:id` exists. Works for 9 gifts, but it does not scale.

## Status update (2026-12-13)
Statuses re-checked against the code on `main`:
- BUG-06 (partially fixed): the Wishlist page uses the API, but the hearts on the Results and Gift details pages still use localStorage.
- BUG-07 (fixed): `escapeHtml` is used in `gifts.js`, `gift-details.js` and `home.js` (PR #20).
- BUG-08 (fixed): no stray Arabic character is left in `index.html`.
- BUG-10 (partially fixed): the API address now comes from one shared file, `frontend/js/config.js`; it is still assigned to `API_URL` in `auth.js`, `gifts.js` and `gift-details.js`.
- BUG-09 and BUG-11 are still open (`gift-details.js` still calls `GET /gifts` and picks one gift from the list).
