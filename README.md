# Kypson Mini RFQ Desk

A B2B packaging procurement app built with the MERN stack (MongoDB, Express, React, Node.js). Buyers can browse packaging products, raise Requests for Quotes (RFQs), filter RFQs by city, and compare supplier quotes ranked from lowest to highest unit price.

## Features

- **Product Catalogue**: Displays 5 seeded packaging products (`Corrugated Boxes`, `Plastic Bottles`, `BOPP Bags`, `Woven PP Sacks`, `Shrink Film`).
- **Raise RFQ**: Create an RFQ with buyer name, product, quantity, delivery city, and optional notes.
- **City Filter**: Filter existing RFQs by delivery city using search or the city dropdown.
- **Supplier Quotes & Best Price**: Add quotes (supplier name, unit price, delivery days), sorted lowest price first with a **Best Price** badge.
- **Validation**: Inline field validation in the UI and server-side validation in Express.

## Tech Stack

- **Frontend**: React 18, React Router, Axios, Vite, CSS
- **Backend**: Node.js, Express, Mongoose
- **Database**: MongoDB (Atlas or local)

## Project Structure

```text
kypson-mini-rfq-mern/
├── client/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── api.js
│       ├── App.jsx
│       ├── main.jsx
│       └── style.css
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── models/        # Product, RFQ, Quote schemas
│       ├── routes/        # /api/products and /api/rfqs
│       ├── seed.js        # CLI seed script
│       ├── seedData.js    # Starter products data & helper
│       └── server.js      # Express server & DB connection
├── .gitignore
└── README.md
```

## 1. Create the Database

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) (or use a local MongoDB instance).
2. Create a database user, allow your IP in **Network Access**, and copy the connection string.
3. Copy `server/.env.example` to `server/.env` and add your connection string:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<USERNAME>:<PASSWORD>@<CLUSTER-URL>/kypson_intern?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

> Never commit `.env` files or database passwords.

## 2. Install Dependencies

**Backend:**
```bash
cd server
npm install
```

**Frontend (in a new terminal):**
```bash
cd client
npm install
```

## 3. Run the App

**Start the backend (port `5000`):**
```bash
cd server
npm run seed
npm run dev
```

**Start the frontend (port `5173`):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser. *(Optional: copy `client/.env.example` to `client/.env` if your API runs on a different URL.)*

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/products` | Get products and RFQs (supports `?city=`) |
| `GET` | `/api/rfqs` | Get RFQs (supports `?city=`) |
| `POST` | `/api/rfqs` | Create a new RFQ |
| `GET` | `/api/rfqs/:id` | Get RFQ details and sorted quotes |
| `POST` | `/api/rfqs/:id/quotes` | Submit a supplier quote |
