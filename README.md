# Giftory

Giftory is a gift-finding website. Users find suitable gifts by recipient, occasion, and budget, save favourites to a personal wishlist, and browse the catalogue.

## Team

| Member | Responsibility |
|---|---|
| Nourhan | Home, Login, Register, Authentication, README |
| Malak | Gift Discovery (Gifts, Gift Details, Gift Finder), Gifts API |
| Merna | Results, Wishlist (page + API), Seed data, Testing |

## Technologies

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB Atlas, Mongoose
- Authentication: JWT, bcryptjs
- Testing: Node.js built-in test runner (`node:test`)

## Project Structure

```
Giftory/
├── backend/
│   ├── config/            database connection
│   ├── controllers/       auth, gift and wishlist logic
│   ├── middleware/        JWT protection
│   ├── models/            User, Gift, Wishlist
│   ├── routes/            auth, gifts, wishlist
│   ├── tests/             automated API tests
│   ├── gifts.js           seed data (9 gifts)
│   ├── seed.js            fills the gifts collection
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── css/
│   ├── html/
│   ├── images/
│   └── js/                wishlist-api.js is the shared wishlist helper
├── docs/                  test report and bug reports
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

Do not share or commit the `.env` file.

```
npm run dev
```

The server runs on `http://localhost:5000`.

Optional: load the 9 sample gifts (tell the team first, because this replaces the gifts in the shared database):

```
npm run seed
```

### 2. Frontend

1. Open the project folder in VS Code.
2. Open `frontend/html/index.html`.
3. Click **Go Live** (Live Server).
4. The site opens at `http://127.0.0.1:5500/frontend/html/index.html`.

The backend must be running for login, register, gifts, results and wishlist to work.

## API Endpoints

Base URL: `http://localhost:5000/api/v1`

### Authentication

| Method | Endpoint | Description | Protected |
|---|---|---|---|
| POST | `/auth/register` | Create a new account | No |
| POST | `/auth/login` | Log in and get a JWT token | No |
| GET | `/auth/profile` | Test a protected route | Yes |

### Gifts

| Method | Endpoint | Description |
|---|---|---|
| GET | `/gifts` | Gift list. Optional filters: `recipient`, `occasion`, `budget` (`0-500`, `500-1000`, `1000-2000`, `2000-up`), `search`, `featured=true` |
| GET | `/gifts/:id` | One gift. The id must be a whole number greater than zero |

### Wishlist (all routes need a token)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/wishlist` | The logged-in user's saved gifts |
| POST | `/wishlist` | Add a gift. Body: `{ "giftId": 3 }` |
| DELETE | `/wishlist/:id` | Remove one gift |
| DELETE | `/wishlist` | Remove all gifts |

The wishlist stores the numeric `gift.id` (1 to 9), the same id the frontend uses, not the MongoDB `_id`.

### Other

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Server health check |

Protected routes need this header:

```
Authorization: Bearer <token>
```

Status codes: 200 OK, 201 created, 400 invalid input, 401 not logged in, 404 not found, 409 email already registered, 500 server error.

## Database Collections

| Collection | Main fields |
|---|---|
| users | fullName, email (unique), password (hashed), role |
| gifts | id (unique number), name, description, price, image, category, occasions[], interests[], recipients[], featured |
| wishlists | userId (one per user), giftIds[] (numbers that match gifts.id) |

## How Authentication Works

1. The user registers. The password is hashed with bcryptjs.
2. The user logs in. The server returns a JWT token (valid for 7 days).
3. The frontend saves `token` and `user` in localStorage.
4. Logout removes `token` and `user` from localStorage.

## How the Wishlist Works

1. The heart button needs a logged-in user. When nobody is logged in it opens the login page.
2. `frontend/js/wishlist-api.js` sends the token with every wishlist request.
3. The wishlist is saved in the `wishlists` collection, so it stays after logout and on other devices.

## Security Notes

- Values that come from the URL or the API are escaped (`escapeHtml`) before they are placed in the page, to prevent XSS.
- Passwords are hashed, and the password field is never returned by the API.
- The gifts API validates budget and id values and answers 400 for invalid input.

## Testing

Automated API tests (29 tests). The backend must be running and the database seeded:

```
cd backend
npm test
```

The test plan, manual integration tests and results are in `docs/TEST_REPORT.md`. Bugs are listed in `docs/BUG_REPORTS.md`.

## Notes

- Never commit `.env` or `node_modules`.
- Only run `npm run seed` after telling the team.
