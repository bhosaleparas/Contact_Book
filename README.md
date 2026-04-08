# 📒 Contact Book

A personal contact book built with **Node.js 22**, **Express**, **Prisma ORM**, and **PostgreSQL**.

---

## Project Structure

```
contact-book/
├── prisma/
│   └── schema.prisma        // Database schema
├── public/
│   ├── css/style.css        
│   ├── js/app.js            // Frontend logic
│   └── index.html           // Single-page frontend
├── src/
│   ├── controllers/
│   │   └── contactController.js  // Business logic
│   ├── routes/
│   │   └── contactRoutes.js      // API routes
│   ├── db.js                     //  Prisma client (DB connection)
│   └── server.js                 //  Express server entry point
├── .env                     
└── package.json
```

---

## Setup Instructions

### 1. Copy Repository

```bash
https://github.com/bhosaleparas/Contact_Book.git
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the database

Edit the `.env` file and replace the placeholder with your PostgreSQL credentials:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/contact_book?schema=public"
PORT=3000
```

**Create the database first** (if it doesn't exist):


### 4. Run Prisma migrations

```bash
npx prisma migrate dev --name init
```

This creates the `contacts` table in your database.

### 5. Start the server

```bash
# Development (auto-restart on file changes):
npm run dev

# Production:
npm start
```

Open your browser at **http://localhost:3000**

---

## Features

| Feature | Description |
|---|---|
| Add Contact | Enter name, phone, email, company, address, notes |
| View Contact | Click any row to see full details |
| Edit Contact | Update any field |
| Delete Contact | Confirmation dialog before deleting |
| Search | Search by name, phone, email, or company (live, debounced) |
| Merge Contacts | Merge two contacts — primary is kept, secondary is deleted; missing fields are filled in |

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/contacts` | Get all contacts |
| GET | `/api/contacts/search?q=term` | Search contacts |
| GET | `/api/contacts/:id` | Get one contact |
| POST | `/api/contacts` | Create contact |
| PUT | `/api/contacts/:id` | Update contact |
| DELETE | `/api/contacts/:id` | Delete contact |
| POST | `/api/contacts/merge` | Merge two contacts |


