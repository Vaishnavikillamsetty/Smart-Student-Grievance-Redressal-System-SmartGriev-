# 🎓 SmartGriev - Smart Student Grievance & Accountability System

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)

A comprehensive hierarchical grievance management system designed for educational institutions, enabling students to submit grievances and track them through a multi-level approval and resolution workflow.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Usage](#-usage)
- [User Roles & Dashboards](#-user-roles--dashboards)
- [Hierarchical Flow](#-hierarchical-flow)
- [API Endpoints](#-api-endpoints)
- [Database Schema](#-database-schema)
- [Testing](#-testing)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

**SmartGriev** is a modern, full-stack web application that streamlines the grievance management process in educational institutions. It provides a transparent, hierarchical system where grievances flow from students through department HODs, to the Principal, and finally to specialized domain administrators for resolution.

### Key Highlights

- ✅ **Multi-level hierarchical workflow** (Student → HOD → Principal → Domain Admin)
- ✅ **Role-based access control** with 5 distinct user roles
- ✅ **Real-time status tracking** with automated notifications
- ✅ **AI-powered insights** using Google Generative AI
- ✅ **Secure authentication** with JWT tokens
- ✅ **File upload support** for grievance evidence
- ✅ **Responsive UI** with modern design aesthetics

---

## ✨ Features

### For Students
- 📝 Submit grievances with category selection and file attachments
- 📊 Track grievance status in real-time
- 🔔 View solutions and resolutions
- 📈 Dashboard with personal grievance statistics

### For Department HODs
- 👀 View all grievances from their department
- ➡️ Forward grievances to Principal for higher-level attention
- 📊 Department-wise statistics and analytics
- 💬 Add remarks and comments

### For Principal
- 🎯 View all forwarded grievances from all departments
- 🔄 Assign grievances to appropriate domain administrators
- 📊 Institution-wide grievance analytics
- 👥 Oversight of entire grievance ecosystem

### For Domain Administrators
- 🏢 Manage domain-specific grievances (Exam, Hostel, IT, Library, Transport, Maintenance)
- ✅ Update grievance status (Pending → In Progress → Resolved)
- 🔙 Forward back to Principal or HOD if needed
- 📝 Provide solutions and resolutions
- 📊 Domain-specific statistics

### For Super Admin
- 🔐 Complete system oversight
- 👥 User management and account creation
- 📊 System-wide analytics and reporting
- ⚙️ System configuration and maintenance

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  (HTML, CSS, JavaScript - Responsive UI)                     │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                     BACKEND (Node.js + Express)              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Auth       │  │  Grievance   │  │   AI         │      │
│  │   Routes     │  │   Routes     │  │   Routes     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE (SQLite)                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Users   │  │Grievances│  │ History  │  │ Feedback │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│              EXTERNAL SERVICES                               │
│           Google Generative AI (Gemini)                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js (v14+)
- **Framework**: Express.js v5.2.1
- **Database**: SQLite3 / Better-SQLite3
- **Authentication**: JWT (jsonwebtoken) + bcryptjs
- **AI Integration**: Google Generative AI (@google/generative-ai)
- **File Upload**: Multer
- **Environment**: dotenv

### Frontend
- **Core**: HTML5, CSS3, Vanilla JavaScript
- **Design**: Modern glassmorphism, responsive layouts
- **Icons**: Font Awesome / Custom SVG
- **Charts**: Chart.js (for analytics)

### Development Tools
- **Version Control**: Git
- **Package Manager**: npm
- **Database Tools**: SQLite3 CLI

---

## 🌍 Live Demo

👉 https://smart-student-grievance-redressal-s.vercel.app/

---
## 🚀 Hosting on Render

`render.yaml` sets up the server and a 1 GB disk that keeps the database and uploads. It needs a paid Render plan, because free services cannot have a disk.

1. In the Render dashboard, choose **New > Blueprint** and connect this repository.
2. Enter `SEED_PASSWORD` (for the first staff accounts) and `GEMINI_API_KEY` when asked.
3. Click **Deploy Blueprint**, then open `/api/health` on the new address. It should show `ok`.

On Vercel, data is temporary and disappears when the server restarts.

---
## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)
- Git

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd smartgriev
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Environment Configuration
Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# JWT Secret
JWT_SECRET=a_long_random_value

# Google AI API Key
GEMINI_API_KEY=your_google_ai_api_key_here

# Database
DB_PATH=./smartgriev_new.db

# Email Configuration (Optional)
INSTITUTION_EMAIL=@adityatekkali.edu.in
```

### Step 4: Database Setup
```bash
# Create fresh database with all tables
# First set SEED_PASSWORD in .env, then:
node create-fresh-db.js

# Or use the setup script
npm run setup
```

### Step 5: Create Test Accounts (Optional)
```bash
node create-test-accounts.js
```

### Step 6: Start the Server
```bash
# Production mode
npm start

# Development mode
npm run dev
```

The server will start at `http://localhost:3000`

---

## 🚀 Usage

### Quick Start Guide

1. **Access the Application**
   - Open your browser and navigate to `http://localhost:3000`

2. **Login**
   - Go to `http://localhost:3000/login.html`
   - Use one of the test credentials (see below)

3. **Navigate to Your Dashboard**
   - After login, you'll be redirected to your role-specific dashboard

### Default Test Credentials

#### Students
```
Register your own account with an @adityatekkali.edu.in email.
```

#### Department HODs
```
HOD IT:    hod.it@adityatekkali.edu.in
HOD CSE:   hod.cse@adityatekkali.edu.in
HOD ECE:   hod.ece@adityatekkali.edu.in
HOD EEE:   hod.eee@adityatekkali.edu.in
HOD MECH:  hod.mech@adityatekkali.edu.in
HOD CIVIL: hod.civil@adityatekkali.edu.in
```

#### Principal
```
Email: principal@adityatekkali.edu.in
Password: your SEED_PASSWORD
```

#### Domain Administrators
```
Exam Admin:        exam.admin@adityatekkali.edu.in
Maintenance Admin: maintenance.admin@adityatekkali.edu.in
IT Admin:          it.admin@adityatekkali.edu.in
Library Admin:     library.admin@adityatekkali.edu.in
Transport Admin:   transport.admin@adityatekkali.edu.in
Hostel Admin:      hostel.admin@adityatekkali.edu.in
```

---

## 👥 User Roles & Dashboards

### 1. Student Dashboard
**URL**: `/student-dashboard.html`

**Features**:
- Submit new grievances
- View all submitted grievances
- Track grievance status
- View solutions/resolutions
- Personal statistics

### 2. HOD Dashboard
**URL**: `/hod-dashboard.html`

**Role**: `department_admin`

**Features**:
- View department-specific grievances
- Forward grievances to Principal
- Add remarks and comments
- Department statistics

### 3. Principal Dashboard
**URL**: `/principal-dashboard.html`

**Role**: `principal`

**Features**:
- View all forwarded grievances
- Assign grievances to domain administrators
- Institution-wide analytics
- Multi-department oversight

### 4. Domain Admin Dashboard
**URL**: `/domain-admin-dashboard.html`

**Role**: `domain_admin`

**Features**:
- Auto-detects domain (Exam, Hostel, IT, Library, Transport, Maintenance)
- View assigned grievances
- Update status (Pending → In Progress → Resolved)
- Forward back to Principal or HOD
- Provide solutions
- Domain-specific statistics

### 5. Super Admin Dashboard
**URL**: `/admin-dashboard.html`

**Role**: `admin`

**Features**:
- Complete system access
- User management
- System-wide analytics
- Configuration management

---

## 🔄 Hierarchical Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    GRIEVANCE LIFECYCLE                       │
└─────────────────────────────────────────────────────────────┘

1. STUDENT (IT Department)
   │
   ├─ Submits Grievance (Category: Hostel)
   │
   ↓

2. HOD IT (Department Admin)
   │
   ├─ Reviews Grievance
   ├─ Can Resolve OR Forward to Principal
   │
   ↓ (Forwards to Principal)

3. PRINCIPAL
   │
   ├─ Reviews Forwarded Grievance
   ├─ Assigns to Appropriate Domain Admin
   │
   ↓ (Assigns to Hostel Admin)

4. HOSTEL ADMIN (Domain Admin)
   │
   ├─ Receives Assigned Grievance
   ├─ Updates Status: Pending → In Progress → Resolved
   ├─ Can Forward Back to Principal/HOD if needed
   ├─ Provides Solution
   │
   ↓ (Resolves)

5. STUDENT
   │
   └─ Receives Notification
   └─ Views Solution
   └─ Can Provide Feedback
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - User login
GET    /api/auth/verify            - Verify JWT token
```

### Grievances
```
GET    /api/grievances             - Get all grievances (admin)
GET    /api/grievances/my          - Get user's grievances
GET    /api/grievances/department  - Get department grievances (HOD)
GET    /api/grievances/forwarded   - Get forwarded grievances (Principal)
GET    /api/grievances/domain-admin - Get domain admin grievances
POST   /api/grievances             - Submit new grievance
PUT    /api/grievances/:id/status  - Update grievance status
PUT    /api/grievances/:id/forward - Forward grievance
PUT    /api/grievances/:id/assign  - Assign to domain admin
POST   /api/grievances/:id/solution - Add solution
```

### AI Features
```
POST   /api/ai/analyze             - Analyze grievance with AI
POST   /api/ai/suggest-solution    - Get AI solution suggestions
POST   /api/ai/categorize          - Auto-categorize grievance
```

### Feedback
```
POST   /api/feedback               - Submit feedback
GET    /api/feedback/grievance/:id - Get grievance feedback
```

---

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT,
  roll_number TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Grievances Table
```sql
CREATE TABLE grievances (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  student_email TEXT NOT NULL,
  student_name TEXT NOT NULL,
  department TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  priority TEXT DEFAULT 'medium',
  current_handler_role TEXT,
  current_handler_email TEXT,
  forwarded_by TEXT,
  forwarded_at DATETIME,
  assigned_domain TEXT,
  solution TEXT,
  resolved_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id)
)
```

### Grievance History Table
```sql
CREATE TABLE grievance_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  grievance_id INTEGER NOT NULL,
  action TEXT NOT NULL,
  performed_by TEXT NOT NULL,
  from_role TEXT,
  to_role TEXT,
  remarks TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (grievance_id) REFERENCES grievances(id)
)
```

### Feedback Table
```sql
CREATE TABLE feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  grievance_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (grievance_id) REFERENCES grievances(id),
  FOREIGN KEY (student_id) REFERENCES users(id)
)
```

---

## 🧪 Testing

### Complete Testing Flow

#### Test 1: Student Submits Grievance
1. Register a student account and log in
2. Navigate to Student Dashboard
3. Click "Submit New Grievance"
4. Fill in details (Category: Hostel)
5. Submit
6. ✅ Verify auto-routing to HOD IT

#### Test 2: HOD Forwards to Principal
1. Login as HOD IT: `hod.it@adityatekkali.edu.in` / the `SEED_PASSWORD` you chose
2. Go to HOD Dashboard
3. View the grievance
4. Click "Forward to Principal"
5. Add remarks
6. Submit
7. ✅ Verify forwarding

#### Test 3: Principal Assigns to Domain Admin
1. Login as Principal: `principal@adityatekkali.edu.in` / the `SEED_PASSWORD` you chose
2. Go to Principal Dashboard
3. View forwarded grievance
4. Click "Assign to Domain"
5. Select "Hostel Admin"
6. Submit
7. ✅ Verify assignment

#### Test 4: Domain Admin Resolves
1. Login as Hostel Admin: `hostel.admin@adityatekkali.edu.in` / the `SEED_PASSWORD` you chose
2. Go to Domain Admin Dashboard
3. View assigned grievance
4. Update status to "In Progress"
5. Add solution
6. Update status to "Resolved"
7. ✅ Verify resolution

#### Test 5: Student Views Solution
1. Login as Student
2. Go to Student Dashboard
3. View the resolved grievance
4. ✅ Verify solution is displayed

### Automated Testing Scripts
```bash
# Check database schema
node check-schema.js

# Verify user accounts
node checkUsers.js

# Check grievances
node check-grievances.js

# Debug department assignments
node debug-department.js
```

---

## 📁 Project Structure

```
smartgriev/
├── config/
│   ├── database.js          # Database configuration
│   └── auth.js              # Authentication config
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── grievanceController.js # Grievance management
│   └── feedbackController.js  # Feedback handling
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── grievanceRoutes.js   # Grievance endpoints
│   ├── aiRoutes.js          # AI endpoints
│   └── feedbackRoutes.js    # Feedback endpoints
├── services/
│   └── aiService.js         # Google AI integration
├── utils/
│   └── helpers.js           # Utility functions
├── public/
│   ├── css/
│   │   └── styles.css       # Global styles
│   ├── js/
│   │   └── common.js        # Shared JavaScript
│   ├── index.html           # Landing page
│   ├── login.html           # Login page
│   ├── register.html        # Registration page
│   ├── student-dashboard.html
│   ├── hod-dashboard.html
│   ├── principal-dashboard.html
│   ├── domain-admin-dashboard.html
│   └── admin-dashboard.html
├── uploads/                 # File uploads directory
├── database/
│   └── smartgriev_new.db    # SQLite database
├── migrations/              # Database migrations
├── .env                     # Environment variables
├── .gitignore              # Git ignore rules
├── package.json            # Dependencies
├── server.js               # Main server file
└── README.md               # This file
```

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | development |
| `JWT_SECRET` | JWT signing key | (required) |
| `GEMINI_API_KEY` | Google AI API key | (required) |
| `DB_PATH` | Database file path | ./smartgriev_new.db |

### Database Configuration

The system uses SQLite by default. To switch to MySQL:

1. Update `config/database.js`
2. Install MySQL: `npm install mysql2`
3. Update `.env` with MySQL credentials

---

## 📊 Features in Detail

### AI-Powered Features
- **Auto-categorization**: Automatically categorizes grievances
- **Solution Suggestions**: AI-generated solution recommendations
- **Sentiment Analysis**: Analyzes grievance sentiment
- **Priority Detection**: Suggests priority levels

### Security Features
- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt encryption
- **Role-based Access**: Granular permission control
- **Input Validation**: Sanitization and validation
- **CORS Protection**: Cross-origin security

### Notification System
- **Status Updates**: Real-time status notifications
- **Assignment Alerts**: Notify on grievance assignment
- **Resolution Alerts**: Notify on resolution
- **Escalation Alerts**: Notify on forwarding

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Authors

- **Vaishnavi** - Initial work

---

## 🙏 Acknowledgments

- Google Generative AI for AI capabilities
- Express.js community
- SQLite team
- All contributors and testers

---

## 📞 Support

For support, email your institution admin or create an issue in the repository.

---

## 🗺️ Roadmap

- [ ] Email notifications
- [ ] SMS alerts
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Export reports (PDF/Excel)
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Real-time chat support

---

## 📈 Version History

- **1.0.0** (Current)
  - Initial release
  - Complete hierarchical workflow
  - AI integration
  - All 5 dashboards functional

---


