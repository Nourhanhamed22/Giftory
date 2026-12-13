# Giftory – Software Requirements Specification (Short)

> Draft based on the project README. Review each requirement against the actual implementation before merging.

## 1. Purpose
Giftory is a gift-finding website. Users answer a few questions (recipient, occasion, budget, interest) and receive ranked gift recommendations. It is a discovery tool, not an online shop.

## 2. Scope
Web frontend (HTML/CSS/JavaScript) + REST API (Node.js/Express, MongoDB). Base path: `/api/v1`.

## 3. User Roles
| Role | Description |
|------|-------------|
| Guest | Browses gifts, uses Gift Finder, reads reviews |
| User | Guest + wishlist, reviews, quiz history |
| Staff | User permissions (staff-specific permissions: to be confirmed) |
| Admin | User permissions + list users |

## 4. Functional Requirements
| ID | Requirement |
|----|-------------|
| FR-01 | The system shall list all gifts. |
| FR-02 | The system shall show a gift details page with its reviews. |
| FR-03 | The system shall recommend ranked gifts from at least one of: recipient, occasion, budget, interest. |
| FR-04 | The system shall let a visitor register with name, email and password. |
| FR-05 | The system shall let a registered user log in and receive a JWT (valid 7 days). |
| FR-06 | The system shall let a logged-in user view, add, remove one, and clear wishlist items, stored on the server. |
| FR-07 | The system shall let a logged-in user add a rating (1–5) and a comment (max 500 chars) to a gift. |
| FR-08 | The system shall save and return the logged-in user's latest quiz answers. |
| FR-09 | The system shall restrict the user list to admins. |
| FR-10 | The system shall let a user log out (token and user removed from the browser). |

## 5. Non-Functional Requirements
| ID | Requirement |
|----|-------------|
| NFR-01 | Passwords shall be hashed (bcryptjs, 12 rounds) and never returned by the API. |
| NFR-02 | Protected routes shall require `Authorization: Bearer <token>`. |
| NFR-03 | CORS shall allow only listed origins. |
| NFR-04 | Rate limits per IP: login 5/15 min, register 5/hour, other API 100/15 min. |
| NFR-05 | Request input shall be sanitized against MongoDB operator injection. |
| NFR-06 | Dynamic values shall be escaped before insertion into the page (XSS). |
| NFR-07 | Errors shall be returned as JSON without internal details for server errors. |
| NFR-08 | CI shall run syntax checks and `npm test` on every push and PR to `main`. |

## 6. Data Entities
Users, Categories, Gifts, Reviews, Wishlists (one per user, array of numeric gift ids), QuizResults. See `docs/erd.png`.

## 7. External Interfaces
REST API described in `docs/openapi.yaml`. Hosting: Vercel (frontend and backend separately). Database: MongoDB Atlas.

## 8. Constraints
- `npm run seed` deletes and reloads gifts and reviews; it must never run against the shared or production database.
- `.env` must never be committed.
