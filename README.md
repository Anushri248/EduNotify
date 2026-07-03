# 📚 EduNotify

**EduNotify** is a full-stack educational notification and content management platform built for coaching institutes and academies. It features a powerful **Admin Panel** to manage students, topics, notes, and email campaigns — and a clean **Student Portal** for learners to access their study material and notifications.

---

## ✨ Features

### 🛠️ Admin Panel
- 🔐 Secure admin login with JWT authentication
- 📊 Dashboard with key stats (students, topics, emails sent)
- 👩‍🎓 Student management — add, edit, delete students
- 📁 Topic & Notes management — upload PDFs and study material
- 📧 Email Notification system — compose and send emails to all/selected students via **Brevo (Sendinblue)**
- 📢 Ads / Announcements management
- 👤 Admin account management

### 🎓 Student Portal
- 🔐 Student login with JWT authentication
- 🏠 Dashboard with enrolled topics and recent notifications
- 📖 Browse topics and view detailed notes/resources
- 🔔 Receive email notifications from the academy
- 👤 Profile management

---

## 🗂️ Project Structure

```
edu_notes_notify/
├── admin/
│   ├── backend/          # Node.js + Express REST API
│   │   ├── controllers/  # Route logic
│   │   ├── models/       # Mongoose schemas (Student, Topic, User, Ad, EmailNotification)
│   │   ├── routes/       # API route definitions
│   │   ├── middleware/   # Auth middleware (JWT)
│   │   ├── utils/        # Helper utilities
│   │   ├── config/       # Database connection
│   │   ├── public/       # Static file uploads
│   │   └── server.js     # App entry point
│   └── frontend/         # React + Vite (Admin UI)
│       └── src/
│           ├── pages/    # Dashboard, Students, Topics, EmailNotifications, Admins, Ads
│           ├── components/
│           └── context/  # Auth context
└── student/
    └── frontend/         # React + Vite (Student Portal UI)
        └── src/
            ├── pages/    # StudentDashboard, StudentTopics, StudentTopicDetail, StudentProfile
            ├── components/
            └── context/  # Auth context
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router |
| **Backend** | Node.js, Express.js 5 |
| **Database** | MongoDB (Mongoose ODM) |
| **Authentication** | JWT (JSON Web Tokens), bcryptjs |
| **Email Service** | Brevo (Sendinblue) API |
| **File Uploads** | Multer |
| **Styling** | CSS |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) (local or Atlas)
- A [Brevo](https://www.brevo.com/) account for email notifications

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/Anushri248/EduNotify.git
cd EduNotify
```

---

### 2️⃣ Backend Setup

```bash
cd admin/backend
npm install
```

Create a `.env` file in `admin/backend/`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/edunotify
JWT_SECRET=your_super_secret_jwt_key

# Brevo (Email Service)
BRAVO_API_KEY=your_brevo_api_key
EMAIL_FROM="Your Academy Name <youremail@example.com>"
```

> ⚠️ **Never commit your real `.env` file.** It is already listed in `.gitignore`.

Start the backend server:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will be running at `http://localhost:5000`.

---

### 3️⃣ Create the First Admin

Run the helper script to seed the first admin account:

```bash
node createAdmin.js
```

---

### 4️⃣ Admin Frontend Setup

```bash
cd admin/frontend
npm install
npm run dev
```

Admin panel will be available at `http://localhost:5173`.

---

### 5️⃣ Student Portal Setup

```bash
cd student/frontend
npm install
npm run dev
```

Student portal will be available at `http://localhost:5174` (or next available port).

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Admin login |
| `GET` | `/api/students` | Get all students |
| `POST` | `/api/students` | Add a new student |
| `PUT` | `/api/students/:id` | Update student |
| `DELETE` | `/api/students/:id` | Delete student |
| `GET` | `/api/topics` | Get all topics |
| `POST` | `/api/topics` | Create a topic |
| `DELETE` | `/api/topics/:id` | Delete a topic |
| `POST` | `/api/emails/send` | Send email notification |
| `GET` | `/api/dashboard` | Get dashboard stats |
| `POST` | `/api/auth/student/login` | Student login |
| `GET` | `/api/student/topics` | Get topics for student |

---

## 📬 Email Notifications

EduNotify uses the **Brevo (Sendinblue)** transactional email API to send bulk or targeted email notifications to students. Admins can:
- Compose rich email content from the panel
- Send to all students or selected groups
- Track sent notification history

---

## 🤝 Contributing

Contributions, issues and feature requests are welcome!

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **ISC License**.

---

## 👩‍💻 Author

**Anushri** — [GitHub @Anushri248](https://github.com/Anushri248)

---

> Built with ❤️ for students and educators.
