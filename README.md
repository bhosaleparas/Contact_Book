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

---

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

Open your browser at **[http://localhost:3000](http://localhost:3000)**

---

## Features

| Feature        | Description                                                                              |
| -------------- | ---------------------------------------------------------------------------------------- |
| Add Contact    | Enter name, phone, email, company, address, notes                                        |
| View Contact   | Click any row to see full details                                                        |
| Edit Contact   | Update any field                                                                         |
| Delete Contact | Confirmation dialog before deleting                                                      |
| Search         | Search by name, phone, email, or company (live, debounced)                               |
| Merge Contacts | Merge two contacts — primary is kept, secondary is deleted; missing fields are filled in |

---

## API Endpoints

| Method | Endpoint                      | Description        |
| ------ | ----------------------------- | ------------------ |
| GET    | `/api/contacts`               | Get all contacts   |
| GET    | `/api/contacts/search?q=term` | Search contacts    |
| GET    | `/api/contacts/:id`           | Get one contact    |
| POST   | `/api/contacts`               | Create contact     |
| PUT    | `/api/contacts/:id`           | Update contact     |
| DELETE | `/api/contacts/:id`           | Delete contact     |
| POST   | `/api/contacts/merge`         | Merge two contacts |

---

# 🚀 Scaling the Application (For Large-Scale Use)

As more users start using the application, we need to improve the system to handle high traffic, better performance, and reliability.

---

## 🧠 Current State (Single User / Small Scale)

* Single backend server
* Single database
* All users share same system
* Works fine for small usage

---

## 🧩 Step 1: Add User-Based Architecture

Currently, contacts are global. For real-world use:

* Add **User Authentication (Login/Register)**
* Each contact should have a `user_id`
* Each user sees **only their own contacts**

👉 This ensures data isolation and security

---

## 🔐 Step 2: Secure the Application

* Use **JWT (JSON Web Tokens)** for authentication
* Hash passwords using bcrypt
* Add rate limiting to prevent abuse
* Validate all inputs

---

## ⚡ Step 3: Improve Performance

### Database Optimization

* Add indexes on:

  * `name`
  * `email`
  * `phone`

👉 This makes search much faster

---

### Pagination

Instead of returning all contacts:

```
GET /api/contacts?page=1&limit=10
```

👉 Reduces load on server and database

---

## 🧠 Step 4: Introduce Caching

Use **Redis** to store:

* Frequently searched contacts
* Recently accessed data

👉 Reduces database load and improves speed

---

## 🏗️ Step 5: Scale Backend

Instead of one server:

* Run multiple instances of backend
* Use a **Load Balancer**

```
User → Load Balancer → Multiple Servers → Database
```

👉 Helps handle many users at the same time

---

## 🗄️ Step 6: Database Scaling

* Use **connection pooling**
* Add **read replicas** for heavy read operations
* Backup database regularly

---

## 📦 Step 7: Containerization & Deployment

* Use **Docker** for backend and database
* Use **Docker Compose** for local setup
* Deploy on cloud platforms:

  * AWS / GCP / Azure

---

## 🧩 Step 8: Microservices (Advanced)

Split the system into smaller services:

* Auth Service (login/register)
* Contact Service (CRUD operations)

👉 Makes system easier to scale independently

---

## 🌍 Step 9: Frontend Scaling

* Host frontend on CDN (faster loading)
* Use caching for static assets


---

## ✅ Summary

To scale this app:

* Add user-based system
* Secure authentication
* Optimize database
* Use caching
* Scale backend horizontally
* Move to cloud infrastructure

---

💡 This turns your simple project into a **production-ready system design**.
