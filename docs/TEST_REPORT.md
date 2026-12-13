# Giftory - Test Report

**Prepared by:** Giftory Project Team  
**Version tested:** `main` - commit `f62505a`  
**Test date:** 13 December 2026

---

## 1. Testing Scope

Testing covered the following areas:

- Gifts API: listing, filtering, searching, budget filtering, and retrieving gifts by ID.
- Authentication API: registration, login, and protected routes.
- Wishlist API: getting, adding, removing, and clearing wishlist items, including per-user separation.
- Error handling and invalid requests.
- Quiz Results: saving and retrieving quiz results.
- Gift Recommendations: scoring, sorting, and filtering recommendations.
- Frontend integration and XSS security checks.

## 2. Test Environment

| Item | Environment |
|---|---|
| Operating System | Windows |
| Runtime | Node.js |
| Backend | Express.js |
| Database | MongoDB Atlas test database (`giftory_test`) for API integration testing |
| API test server | Port 5055 |
| Frontend | Chrome / Live Server |
| Tested commit | `f62505a` |

**Database safety:** API integration tests use a dedicated test database. The real `giftory` database must not be used for test seeding.

## 3. Automated Test Results

The command `npm test` was executed from the `backend` directory on 13 December 2026.

### Test Breakdown

| Test Group | Number of Tests |
|---|---:|
| API Integration Tests (TC-01 to TC-29) | 29 |
| Authentication Controller Tests | 12 |
| Not Found and Error Handler Tests | 7 |
| Quiz Results Tests | 8 |
| Gift Recommendations Tests | 8 |
| **Total** | **64** |

### Execution Summary

| Result | Count |
|---|---:|
| Passed | 64 |
| Failed | 0 |
| Skipped | 0 |
| Cancelled | 0 |
| **Total** | **64** |

**Overall Result: PASS - 64 out of 64 automated tests passed.**

The complete test run finished successfully in approximately 7 seconds.

## 4. Manual Frontend Integration Tests

Manual testing covers the interaction between the frontend and backend using Chrome and Live Server.

| ID | Test Scenario | Expected Result | Result |
|---|---|---|---|
| TC-M01 | Submit the Gift Finder form from Home | Results page displays the selected filters | Pending |
| TC-M02 | Open Results with valid recipient, occasion, and budget | Matching gifts are displayed | Pending |
| TC-M03 | Search with filters that have no exact matches | Closest matches or an appropriate empty message | Pending |
| TC-M04 | Change the sorting option | Gift order changes correctly | Pending |
| TC-M05 | Click a heart while logged out | User is redirected to Login | Pending |
| TC-M06 | Add three gifts to the wishlist | Correct gifts, count, and total price appear | Pending |
| TC-M07 | Refresh the Wishlist page | Saved gifts remain available | Pending |
| TC-M08 | Remove a saved gift | Card disappears and total updates | Pending |
| TC-M09 | Clear the wishlist | Empty-wishlist message appears | Pending |
| TC-M10 | Log in using another account | Each account displays its own wishlist | Pending |
| TC-M11 | Open Wishlist while logged out | Login message and buttons appear | Pending |
| TC-M12 | Test malicious HTML input in the URL | No JavaScript executes | Pending |
| TC-M13 | Stop the backend and open Results/Wishlist | A clear error message appears | Pending |
| TC-M14 | Check the browser console | No unexpected JavaScript errors | Pending |
| TC-M15 | Test the website at 375px screen width | No horizontal scrolling | Pending |

*Pending means the result has not yet been confirmed in this report.*

## 5. Defect Tracking

Defects are documented in:

`docs/BUG_REPORTS.md`

The document contains the reported bugs, their severity, status, and assigned team members.

## 6. How to Run the Automated Tests

From the `backend` directory:

```powershell
npm test
```

To run the API integration tests separately, configure the environment to use the dedicated test database and start the backend on port 5055.

Example:

**Terminal 1:**

```powershell
$env:MONGO_URI = "<TEST_DATABASE_URI>"
$env:PORT = "5055"
$env:DISABLE_RATE_LIMIT = "true"
npm run dev
```

**Terminal 2:**

```powershell
$env:TEST_BASE_URL = "http://localhost:5055/api/v1"
node --test tests/api.test.js
```

**Important:** Never use the real `giftory` database for test seeding. The test database should contain the required seed data before running API integration tests.

## 7. Conclusion

The automated test suite completed successfully on 13 December 2026.

A total of 64 automated tests passed with zero failures, skips, or cancellations.

Manual frontend integration scenarios are documented separately and should only be marked as passed after they have been executed and verified.

The test results demonstrate successful automated coverage of the main backend functionality, including gifts, authentication, wishlist management, error handling, quiz results, and gift recommendations.

**End of Report**