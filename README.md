# E-Commerce-App 🛒✨

A fully functional, full-stack E-Commerce application featuring a scalable Node.js/Express backend API and a stunning "Glassmorphism" dark-mode Vanilla JavaScript frontend.

## 🚀 Features

- **Secure Authentication**: User registration and login utilizing `bcrypt` for password hashing and JSON Web Tokens (JWT) for secure session management.
- **Dynamic Inventory System**: Real-time stock validation preventing users from adding out-of-stock items to their cart.
- **Cart & Order Management**: Fully integrated shopping cart flow that automatically calculates totals.
- **Checkout Simulation**: Mock payment gateway that securely deducts inventory stock and clears the user's cart upon a successful transaction.
- **Premium UI/UX**: A lightning-fast Single Page Application (SPA) frontend built without heavy frameworks, utilizing modern CSS glassmorphism, hover animations, and a sleek dark mode.

---

## 🛠️ Tech Stack

**Backend:**
- **Node.js & Express.js**: RESTful API architecture
- **MongoDB & Mongoose**: NoSQL Database and Object Data Modeling
- **JWT & bcrypt**: Authentication and Security

**Frontend:**
- **HTML5, CSS3, Vanilla JS**: Hosted statically via the Express server.

---

## 💻 Getting Started

Follow these instructions to run the project on your local machine.

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (or local MongoDB server)

### 1. Installation
Clone the repository and install the backend dependencies:
```bash
git clone https://github.com/HarshAnand04/E-Commerce-App.git
cd E-Commerce-App
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory and add the following keys:
```ini
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_super_secret_jwt_key
```

### 3. Database Seeding (Optional but Recommended)
To populate the store with the default high-quality products (Headphones, Smartwatch, Keyboard), run the seed script:
```bash
node seed.js
```

### 4. Run the Application
Start the development server:
```bash
npm run dev
```
Open your web browser and navigate to **`http://localhost:5000`** to view the live website!

---

## 🔗 API Endpoints

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/users/register` | Register a new user | Public |
| `POST` | `/api/users/login` | Authenticate user & get token | Public |
| `GET`  | `/api/products` | Fetch all store products | Public |
| `GET`  | `/api/cart` | Get logged-in user's cart | Private |
| `POST` | `/api/cart` | Add item to cart | Private |
| `POST` | `/api/orders/checkout`| Checkout and deduct stock | Private |

---
*Built with ❤️ for scalable backend architecture and beautiful web design.*
