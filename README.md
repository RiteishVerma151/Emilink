# 🚀 Emilink – URL Shortener SaaS

### Your Links, Engineered Better.

Emilink is a modern, full-stack URL Shortener SaaS platform that transforms long URLs into short, shareable links while providing powerful link management, security, and analytics tools.

Built with React, Node.js, Express, and MongoDB, Emilink offers a complete solution for managing and tracking links through a clean, responsive dashboard.

---

## ✨ Features

### 🔗 URL Management
- Shorten long URLs instantly.
- Generate unique short links.
- Create custom short URLs.
- Password-protected links.
- Manage and delete shortened URLs.

### 📊 Advanced Analytics
- Track total clicks and link performance.
- Monitor visitor activity.
- Browser and operating system analytics.
- Device-based analytics.
- Geographic visitor insights.
- Time-series analytics with interactive charts.
- Export analytics reports in CSV format.

### 🔐 Authentication & Security
- User registration and login.
- Google OAuth authentication.
- Email verification.
- Password reset functionality.
- Secure password hashing with Argon2.
- JWT-based authentication.
- HTTP-only cookie-based authentication.

### 💎 Subscription Plans
- Multiple subscription tiers.
- Plan-based URL creation limits.
- Custom URL and password-protected link limits.
- API request limits.
- Subscription validity and expiry management.
- Referral points redemption for subscription upgrades.

### 👥 Referral & Rewards
- Unique referral codes.
- Referral tracking.
- Earn points through verified referrals.
- Redeem referral points for subscription plans.

### ⚙️ Developer API
- API key generation and management.
- Secure API key verification.
- Programmatic URL shortening.
- Plan-based API request limits.

### 📱 Responsive Dashboard
- Modern and responsive user interface.
- Link management dashboard.
- Analytics dashboard.
- API key management.
- Subscription and rewards management.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS Modules |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Argon2, Google OAuth |
| Email | Nodemailer |
| Charts | Chart.js, React Chart.js 2 |
| URL Generation | Nanoid |
| CSV Export | Fast-CSV |
| User-Agent Parsing | UAParser.js |
| HTTP Client | Axios |

---

## 📂 Project Structure

```text
Emilink/
│
├── backend/
│   ├── app.js
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── validators/
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── assets/
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Emilink.git
```

```bash
cd Emilink
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the required environment variables.

```env
PORT=3001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

Add other required credentials for email delivery and Google OAuth according to your backend configuration.

Start the backend:

```bash
npm start
```

For development:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:3001/api
```

Start the frontend:

```bash
npm run dev
```

---

## 🌐 Deployment

Emilink can be deployed using:

- **Frontend:** Render Static Site
- **Backend:** Render Web Service
- **Database:** MongoDB Atlas

Configure production environment variables and update the frontend API URL to point to your deployed backend.

---

## 🔒 Security

- Passwords are hashed using Argon2.
- Authentication uses JWT.
- Sensitive credentials are stored in environment variables.
- API access is protected using API keys.
- Password-protected URLs provide an additional layer of security.

---

## 🎯 Project Objective

The goal of Emilink is to build a complete URL management ecosystem that goes beyond basic link shortening.

It combines link management, security, analytics, developer integrations, subscription management, and referral rewards into one platform.

---

## 👨‍💻 Author

**Riteish Verma**

- GitHub: [@RiteishVerma151](https://github.com/RiteishVerma151)

---

### ⭐ Support

If you find Emilink interesting, consider giving this repository a star!

**Emilink – Your Links, Engineered Better.**