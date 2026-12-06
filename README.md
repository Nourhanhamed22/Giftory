# Giftory

Giftory is a gift-finding website. Users can find suitable gifts by recipient, occasion, and budget.

## Team

| Member | Responsibility |
|---|---|
| Nourhan | Home, Login, Register, Authentication, README |
| Malak | Gift Discovery (Gifts, Gift Details, Gift Finder) |
| Merna | Results, Wishlist |

## Technologies

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT, bcryptjs

## Project Structure

```
Giftory/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── data/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── css/
│   ├── html/
│   ├── images/
│   └── js/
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

Start the server:

```
npm run dev
```

The server runs on `http://localhost:5000`.

Optional: load the sample gifts into the database (tell the team first, because this changes shared data):

```
npm run seed
```

### 2. Frontend

1. Open the project folder in VS Code.
2. Open `frontend/html/index.html`.
3. Click **Go Live** (Live Server).
4. The site opens at `http://127.0.0.1:5500/frontend/html/index.html`.

The backend must be running for login, register, and gifts to work.

## API Endpoints

### Authentication

| Method | Endpoint | Description | Protected |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Create a new account | No |
| POST | `/api/v1/auth/login` | Log in and get a JWT token | No |
| GET | `/api/v1/auth/profile` | Test a protected route | Yes |

Protected routes need this header:

```
Authorization: Bearer <token>
```

### Other

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health` | Server health check |
| GET | `/api/v1/gifts` | Gift list |

## How Authentication Works

1. The user registers. The password is hashed with bcryptjs.
2. The user logs in. The server returns a JWT token (valid for 7 days).
3. The frontend saves `token` and `user` in localStorage.
4. Logout removes `token` and `user` from localStorage.

## Notes

- Never commit `.env` or `node_modules`.
- Only run `npm run seed` after telling the team.