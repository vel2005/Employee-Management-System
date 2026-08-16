# 🏢 Full-Stack Employee Management System

A modern, production-ready enterprise **Employee Management System** built with **Spring Boot 3 (Java 17)**, **React (Vite)**, **MySQL / H2 Database**, **Spring Security (JWT Authentication)**, and **Role-Based Access Control (RBAC)**.

---

## 🌟 Role Authorization & Feature Comparison Matrix

| Feature Area | ADMIN Access | EMPLOYEE Access |
| :--- | :--- | :--- |
| **Dashboard** | **Executive Control Center**: Company KPIs, pending leave approvals, daily attendance, notice board | **Personal Workspace**: Check In/Out button, my leave status, latest payslip card, company notices |
| **Employee Records** | Full CRUD on all employee records | View / Edit own account profile only |
| **Attendance** | View daily workforce attendance logs | Single-click Check In / Check Out & view personal monthly history |
| **Leave Management** | Review, approve, or reject employee leave requests | Apply for leave (Casual, Sick, Vacation) & track real-time status |
| **Payroll** | Batch generate monthly payrolls & disburse salaries | View & download personal monthly salary statements |
| **Announcements** | Post, edit, & delete company notices | View company announcement board |
| **Executive Reports** | Full access to workforce stats, department costs, & CSV export | Restricted |

---

## 📁 Repository Structure

```text
Employee Management System/
├── backend/                  # Spring Boot 3 Maven application
│   ├── src/main/java/com/example/employeemanagement/
│   │   ├── config/       # Security & DataInitializer seed data
│   │   ├── controller/   # Auth, Employee, Attendance, Leave, Payroll, Announcement, Report REST API
│   │   ├── dto/          # Data Transfer Objects
│   │   ├── entity/       # User, Employee, Attendance, LeaveRequest, Payroll, Announcement entities & Enums
│   │   ├── exception/    # GlobalExceptionHandler
│   │   ├── repository/   # JPA Repositories
│   │   ├── security/     # JwtTokenProvider, JwtAuthenticationFilter, SecurityConfig
│   │   └── service/      # Business logic services
│   └── pom.xml
│
├── frontend/                 # React 18 + Vite SPA
│   ├── src/
│   │   ├── api/          # Axios instance with JWT interceptors
│   │   ├── components/   # ProtectedRoute, Navbar, Sidebar, Toast
│   │   ├── context/      # AuthContext
│   │   ├── pages/        # AdminDashboard, EmployeeDashboard, EmployeeList, AttendancePage, LeavePage, PayrollPage, AnnouncementsPage, ReportsPage
│   │   └── index.css     # Glassmorphism design system
│   ├── package.json
│   └── vite.config.js
│
├── postman/                  # Postman API Collection
│   └── Employee_Management_System.postman_collection.json
└── README.md
```

---

## 🚀 Quick Start Guide

### **1. Running the Backend (Spring Boot)**

```bash
cd backend
mvn spring-boot:run
```

- Defaults to **H2 in-memory DB** (`jdbc:h2:mem:employee_db`) for zero-setup execution.
- To connect to local MySQL, run: `mvn spring-boot:run -Dspring-boot.run.profiles=mysql`

> 💡 **Pre-Seeded Demo Accounts**:
> - **Admin Account**: `admin` / Password: `admin123` (Role: `ROLE_ADMIN`)
> - **Employee Account**: `john_doe` / Password: `employee123` (Role: `ROLE_EMPLOYEE`)

---

### **2. Running the Frontend (React + Vite)**

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 📖 Extended API Reference

| Method | Endpoint | Role Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT token |
| `GET` | `/api/employees` | Authenticated | List employees with search, department/status filter, & pagination |
| `POST` | `/api/employees` | Admin Only | Create employee record |
| `POST` | `/api/attendance/check-in` | Employee | Record today's check-in timestamp |
| `POST` | `/api/attendance/check-out` | Employee | Record today's check-out timestamp |
| `GET` | `/api/attendance/my` | Employee | Get personal attendance log history |
| `POST` | `/api/leaves` | Employee | Submit leave application |
| `GET` | `/api/leaves/pending` | Admin Only | Get pending leave requests queue |
| `PUT` | `/api/leaves/{id}/approval` | Admin Only | Approve or reject leave request |
| `POST` | `/api/payrolls/generate-all` | Admin Only | Batch generate monthly payroll for active employees |
| `GET` | `/api/payrolls/my` | Employee | Get personal payslips |
| `GET` | `/api/reports/summary` | Admin Only | Fetch executive workforce & financial analytics |
