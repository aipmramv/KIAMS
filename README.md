# K-IAMS

A full-stack Asset Management System clone built with React, Node.js, and MongoDB (Cosmos DB compatible).

## Project Structure

- `client`: React frontend (Vite + Tailwind CSS)
- `server`: Node.js backend (Express + Mongoose)

## Prerequisites

- Node.js (v16+)
- MongoDB (Local or Atlas/Cosmos DB connection string)

## Setup & Run

### Backend

1. Navigate to `server`:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `.env`:
   - Ensure `MONGODB_URI` is set correctly.
4. Start the server:
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000`.

### Frontend

1. Navigate to `client`:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Client runs on `http://localhost:5173`.

## Features

- **Dashboard**: Overview of assets, values, and status.
- **Asset Management**: List, add, edit, and delete assets.
- **Reports**: (Placeholder)
- **Administration**: (Placeholder)
