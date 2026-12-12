# Giftory – Test Report

Prepared by: Merna · Version tested: `main` after PR #10 plus the results-wishlist branch

## 1. Scope
- Gifts API (list, filters, search, budget, get by id)
- Authentication API (register, login, protected route)
- Wishlist API (get, add, remove, clear, per-user separation)
- Frontend integration: Results page, Wishlist page, heart buttons, security (XSS)

## 2. Test approach
| Type | Tool | Where |
|---|---|---|
| Automated API tests (29 tests) | Node.js built-in test runner (`node:test`) | `backend/tests/api.test.js` |
| Integration tests (manual, browser) | Chrome + Live Server + running backend | Section 4 |
| Bug tracking | Markdown | `docs/BUG_REPORTS.md` |

Environment: Windows, Node.js, Chrome, Live Server on port 5500, backend on port 5000, MongoDB Atlas with the 9 seeded gifts.

How to run the automated tests:
```
cd backend
npm run dev        # terminal 1
npm test           # terminal 2
```
Each run creates its own temporary accounts, so the tests can be repeated.

## 3. Automated tests (29)
| ID | What is tested | Expected |
|---|---|---|
| TC-01 | Health check | 200, status ok |
| TC-02 | List gifts | 200, 9 gifts |
| TC-03 | Required fields on every gift | all present |
| TC-04 | Filter by recipient | only matching gifts |
| TC-05 | Filter by occasion | only matching gifts |
| TC-06 | Budget 0-500 | prices 0 to 500 |
| TC-07 | Open budget 2000-up | prices 2000 or more |
| TC-08 | Recipient + occasion + budget together | all conditions hold |
| TC-09 | Search "watch" | finds Classic Watch |
| TC-10 | Invalid budgets (negative, text, one number, min > max, empty max) | 400 |
| TC-11 | Get gift 1 | 200, Kraft Gift Box |
| TC-12 | Invalid ids (abc, 1.5, 0, -3) | 400 |
| TC-13 | Unknown id 9999 | 404 |
| TC-14 | Register with short name, bad email, short password | 400 |
| TC-15 | Register valid account | 201, no password in response |
| TC-16 | Register same email again | 409 |
| TC-17 | Login with wrong password | 401 |
| TC-18 | Login | 200 and a token |
| TC-19 | Profile without / with bad / with valid token | 401 / 401 / 200 |
| TC-20 | Wishlist routes without a token | 401 |
| TC-21 | New user wishlist | empty |
| TC-22 | Add gift 3 | 201 |
| TC-23 | Add gift 3 again | 200, no duplicate |
| TC-24 | Bad giftId / missing gift | 400 / 404 |
| TC-25 | Get wishlist | gift objects in added order |
| TC-26 | Remove gift 3 | 200 |
| TC-27 | Remove gift not saved / bad id | 404 / 400 |
| TC-28 | Second user has own wishlist | empty |
| TC-29 | Clear wishlist | empty |

**Automated result:** run `npm test` and write the numbers here: ____ passed / ____ failed (of 29).

## 4. Integration tests (manual)
Start the backend, open the site with Live Server and tick the result.

| ID | Steps | Expected | Result |
|---|---|---|---|
| TC-M01 | Home: fill the Gift Finder form and submit | Results page opens with the chosen answers as chips | ☐ Pass ☐ Fail |
| TC-M02 | `results.html?recipient=mother&occasion=birthday&budget=0-500` | Matching gifts from the API | ☐ Pass ☐ Fail |
| TC-M03 | `results.html?recipient=kids&occasion=wedding&budget=2000-up` | Closest matches with a note, or "No gifts match" | ☐ Pass ☐ Fail |
| TC-M04 | Change "Sort by" on the results page | Order changes by price | ☐ Pass ☐ Fail |
| TC-M05 | Logged out: click a heart | Login page opens | ☐ Pass ☐ Fail |
| TC-M06 | Log in, click hearts on 3 gifts, open Wishlist | The 3 gifts, count and total price are correct | ☐ Pass ☐ Fail |
| TC-M07 | Refresh the Wishlist page | Same 3 gifts (saved in the database) | ☐ Pass ☐ Fail |
| TC-M08 | Remove one gift with its heart | Card disappears, total updates | ☐ Pass ☐ Fail |
| TC-M09 | Click "Clear all" | Empty-wishlist message | ☐ Pass ☐ Fail |
| TC-M10 | Log out, log in as another user, open Wishlist | That user's own list (empty for a new user) | ☐ Pass ☐ Fail |
| TC-M11 | Open Wishlist while logged out | "Log in to see your wishlist" with buttons | ☐ Pass ☐ Fail |
| TC-M12 | `results.html?budget=<img src=x onerror=alert(1)>` | No alert; an error message is shown (BUG-01) | ☐ Pass ☐ Fail |
| TC-M13 | Stop the backend and open Results and Wishlist | Clear error message, no blank page | ☐ Pass ☐ Fail |
| TC-M14 | Console (F12) on Results and Wishlist | No red errors | ☐ Pass ☐ Fail |
| TC-M15 | Mobile width 375px | No horizontal scroll | ☐ Pass ☐ Fail |

## 5. Defects
See `docs/BUG_REPORTS.md`: 11 reports, 6 fixed, 5 open (BUG-07 to BUG-11 are low or medium and assigned to the team).

## 6. Summary (fill in after running)
| Item | Count |
|---|---|
| Automated tests passed | __ / 29 |
| Manual tests passed | __ / 15 |
| Open defects | __ |

**Conclusion:** ______________________________________________
