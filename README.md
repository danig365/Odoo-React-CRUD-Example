# Odoo React CRUD Example

This project demonstrates a basic **CRUD (Create, Read, Update, Delete)** application using **Odoo** as the backend and **React** as the frontend.

---

## 🚀 Getting Started

Follow the steps below to set up and run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/danig365/Odoo-React-CRUD-Example.git
cd Odoo-React-CRUD-Example
```

### 2. Install Dependencies

Install required packages for both the **root** and **client** directories:

```bash
npm install
cd client
npm install
```

### 3. Add Environment Variables

In the project root, create a `.env` file and configure your environment variables (e.g., Odoo credentials, API URLs).

Example:

```
ODOO_URL=https://your-odoo-instance.com
DB_NAME=your_database
USERNAME=your_username
PASSWORD=your_password
```

### 4. Run the Project

Open **two terminals**:

**Terminal 1 – Root Directory:**

```bash
npm run dev
```

**Terminal 2 – Client Directory:**

```bash
npm start
```

Once both servers are running:

* The backend (Odoo integration) will be available at the specified API endpoint.
* The frontend (React app) will run on `http://localhost:3000/` by default.

---

## 📂 Directory Structure

```
odoo-react-crud/
│
├── .env
├── .gitignore
├── package-lock.json
├── package.json
├── server.js
├── test-connection.js
│
└── client/
    ├── package-lock.json
    ├── package.json
    ├── public/
    │   ├── favicon.ico
    │   ├── index.html
    │   ├── logo192.png
    │   ├── logo512.png
    │   ├── manifest.json
    │   └── robots.txt
    └── src/
        ├── App.css
        ├── App.js
        ├── App.test.js
        ├── index.css
        ├── index.js
        ├── logo.svg
        ├── reportWebVitals.js
        ├── setupProxy.js
        └── setupTests.js
```
