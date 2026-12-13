# Giftory

Giftory is a gift-finding website. Users answer a few questions (who the gift is for, the occasion, the budget, an interest) and Giftory recommends suitable gifts. It is a discovery tool, not an online shop.

## Live Demo

- Website: https://giftory-frontend.vercel.app/html/index.html
- API base URL: https://giftory-website.vercel.app/api/v1
- API documentation (OpenAPI): [docs/openapi.yaml](docs/openapi.yaml)

## Features

- Browse all gifts and open a gift details page with reviews
- Gift Finder quiz with ranked recommendations (`/gifts/recommend`)
- Register and log in (JWT authentication, passwords hashed with bcryptjs)
- Wishlist for logged-in users
- Reviews and ratings on gifts (logged-in users)
- Quiz history saved for logged-in users
- Role-based access control (`user`, `staff`, `admin`)

## Team

| Member | Responsibility |
|---|---|
| Nourhan | Home, Login, Register, Authentication, security hardening, CORS, error handler, CI, deployment, README |
| Malak | Gift Discovery (Gifts, Gift Details, Gift Finder), reviews, gift recommendations, ERD, OpenAPI documentation |
| Merna | Results, Wishlist, tests, SRS, test report |

## Technologies

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB (Atlas), Mongoose
- Authentication: JWT, bcryptjs
- Security: helmet, CORS allowlist, express-rate-limit, MongoDB query sanitization
- Testing: Node.js built-in test runner
- CI: GitHub Actions
- Hosting: Vercel (frontend and backend as separate projects)

## Project Structure

```
Giftory/
├── .github/workflows/ci.yml
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── docs/
│   ├── erd.png
│   └── openapi.yaml
├── frontend/
│   ├── css/
│   ├── html/
│   ├── images/
│   ├── js/
│   └── vercel.json
└── README.md
```

## Requirements

- Node.js (v18 or later)
- MongoDB (local or MongoDB Atlas)
- VS Code with the Live Server extension (for the frontend)

## Setup

### 1. Backend

```
cd backend
npm install
```

Create a file named `.env` inside the `backend` folder. Copy the names from `.env.example` and add your own values:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_here
```

Optional variables:

| Variable | Purpose |
|---|---|
| `CORS_ORIGINS` | Comma-separated list of allowed frontend origins. Default: the live frontend, `http://127.0.0.1:5500` and `http://localhost:5500` |
| `DISABLE_RATE_LIMIT` | Set to `true` to skip rate limiting. It is ignored when `NODE_ENV=production` |

Do not share or commit the `.env` file.

Start the server:

```
npm run dev
```

The server runs on `http://localhost:5000`.

> **Warning:** `npm run seed` deletes and reloads all gifts and reviews in the database it is connected to. Never run it against the shared or production database, and tell the team first.

### 2. Frontend

1. Open the project folder in VS Code.
2. Open `frontend/html/index.html`.
3. Click **Go Live** (Live Server).
4. The site opens at `http://127.0.0.1:5500/frontend/html/index.html`.

By default the frontend talks to the live API. The address is set in one place, `frontend/js/config.js` (`API_BASE_URL`). To use your local backend, change it to `http://localhost:5000/api/v1` and do not commit that change.

## API Endpoints

Base URL: `/api/v1`. Full details are in [docs/openapi.yaml](docs/openapi.yaml).

Protected routes need this header:

```
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint | Description | Protected |
|---|---|---|---|
| POST | `/auth/register` | Create a new account | No |
| POST | `/auth/login` | Log in and get a JWT token | No |
| GET | `/auth/profile` | Get the logged-in user's token data | Yes |

### Gifts and reviews

| Method | Endpoint | Description | Protected |
|---|---|---|---|
| GET | `/gifts` | Gift list | No |
| GET | `/gifts/recommend` | Ranked recommendations. Query: `recipient`, `occasion`, `budget`, `interest` (at least one) | No |
| GET | `/gifts/:id` | One gift by its numeric id | No |
| GET | `/gifts/:id/reviews` | Reviews of a gift | No |
| POST | `/gifts/:id/reviews` | Add a review | Yes |

### Wishlist

| Method | Endpoint | Description | Protected |
|---|---|---|---|
| GET | `/wishlist` | Get my wishlist | Yes |
| POST | `/wishlist` | Add a gift | Yes |
| DELETE | `/wishlist/:id` | Remove one gift | Yes |
| DELETE | `/wishlist` | Clear the wishlist | Yes |

### Quiz results

| Method | Endpoint | Description | Protected |
|---|---|---|---|
| GET | `/quiz-results` | My latest quiz answers | Yes |
| POST | `/quiz-results` | Save quiz answers | Yes |

### Admin and health

| Method | Endpoint | Description | Protected |
|---|---|---|---|
| GET | `/admin/users` | List users | Yes (admin only) |
| GET | `/health` | Server health check | No |

## How Authentication Works

1. The user registers. The password is hashed with bcryptjs (12 rounds).
2. The user logs in. The server returns a JWT token (valid for 7 days) that contains the user id and role.
3. The frontend saves `token` and `user` in localStorage and sends the token in the `Authorization` header.
4. Logout removes `token` and `user` from localStorage.

## Security

- Passwords are hashed and never returned by the API.
- `helmet` sets secure HTTP headers.
- CORS only allows the origins listed in `CORS_ORIGINS`.
- Rate limits (per IP): login 5 attempts per 15 minutes, register 5 per hour, other API requests 100 per 15 minutes.
- MongoDB operator injection is blocked by request sanitization.
- The frontend escapes all dynamic values before inserting them into the page (XSS protection).
- A central error handler returns JSON errors and hides internal details for server errors.
- Secrets live only in `backend/.env` (not committed).

## Testing and CI

Run the backend tests:

```
cd backend
npm test
```

The tests use Node.js's built-in test runner. The suite has 64 tests: 29 API integration, 12 authentication, 7 error handling, 8 quiz results and 8 recommendations. The integration tests run only when `TEST_BASE_URL` points to a server connected to a test database.

GitHub Actions (`.github/workflows/ci.yml`) runs on every push and pull request to `main`: it installs the dependencies, checks the syntax of all backend files and runs `npm test`.

## Notes

- Never commit `.env` or `node_modules`.
- Only run `npm run seed` after telling the team, and never against the production database.

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | ADMIN_EMAIL | ADMIN_PASSWORD |
| Staff | STAFF_EMAIL | STAFF_PASSWORD |
| User | user.demo@giftory.com | USER_PASSWORD |

These accounts are for evaluation only.

## Architecture

```mermaid
flowchart LR
    B[Browser] --> F["Frontend: HTML, CSS, JavaScript (Vercel)"]
    F -->|"HTTPS REST /api/v1 + JWT"| A["Backend: Node.js, Express (Vercel)"]
    A -->|Mongoose| D[("MongoDB Atlas")]
```

## Known Limitations

- The frontend uses plain HTML, CSS and JavaScript, not a framework such as React.
- There is no admin dashboard or charts.
- Lists have no server-side pagination.
- No refresh token rotation. The JWT lasts 7 days and logout only clears it from the browser.
- The `staff` role has no dedicated features yet.
- No WebSockets, email, file upload or third-party API integration.
- There are no automated frontend tests.
- The wishlist buttons on Gift Details and Results still use localStorage.

## Screenshots

| Home | Gifts |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Gifts](docs/screenshots/gifts.png) |

| Gift Details | Gift Finder |
|---|---|
| ![Gift Details](docs/screenshots/gift-details.png) | ![Gift Finder](docs/screenshots/gift-finder.png) |

| Results | Wishlist |
|---|---|
| ![Results](docs/screenshots/results.png) | ![Wishlist](docs/screenshots/wishlist.png) |

| Login |
|---|
| ![Login](docs/screenshots/login.png) |

## Database Design

```mermaid
erDiagram
    USERS {
        ObjectId _id PK
        string fullName
        string email UK
        string password
        string role "user | staff | admin"
        date createdAt
        date updatedAt
    }
    CATEGORIES {
        ObjectId _id PK
        string name UK
        date createdAt
        date updatedAt
    }
    GIFTS {
        ObjectId _id PK
        number id UK "numeric id 1..9"
        string name
        string description
        number price
        string image
        boolean featured
        ObjectId category FK
        string_array occasions
        string_array interests
        string_array recipients
        date createdAt
        date updatedAt
    }
    REVIEWS {
        ObjectId _id PK
        ObjectId user FK
        ObjectId gift FK
        number rating "1..5"
        string comment "max 500"
        date createdAt
        date updatedAt
    }
    WISHLISTS {
        ObjectId _id PK
        ObjectId userId FK "unique"
        number_array giftIds "numeric Gift.id values"
        date createdAt
        date updatedAt
    }
    QUIZRESULTS {
        ObjectId _id PK
        ObjectId user FK
        string recipient
        string occasion
        string budget
        string interest
        date createdAt
        date updatedAt
    }

    CATEGORIES ||--o{ GIFTS : "has"
    USERS ||--o{ REVIEWS : "writes"
    GIFTS ||--o{ REVIEWS : "receives"
    USERS ||--o| WISHLISTS : "owns"
    WISHLISTS }o--o{ GIFTS : "saves (by numeric id)"
    USERS ||--o{ QUIZRESULTS : "takes"
```

![ERD](docs/erd.png)