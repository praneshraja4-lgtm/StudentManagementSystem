# React + Vite

# Student Management System

A full-stack web application built to manage students, staff accounts, and student assignments.

## Project Overview

The Student Management System helps administrators and staff manage student records through a web-based dashboard.

## Technologies Used

**Backend**
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- MySQL

**Frontend**
- React
- Vite
- JavaScript
- CSS

## Features

- User authentication and login
- Role-based access for Admin, Staff, and Students
- Student registration and management
- Add, view, update, and delete student records
- Create and manage staff accounts
- Assign students to specific staff members
- Search student records
- MySQL database integration

## Project Structure

```text
StudentManagementSystem/
├── StudentManagementSystem/   # Spring Boot backend
└── frontend/                  # React frontend
```

## How to Run

### 1. Backend

- Open the backend folder in IntelliJ IDEA.
- Configure your MySQL database.
- Set the required database environment variables.
- Run the Spring Boot application.

Backend runs at:

`http://localhost:8080`

### 2. Frontend

Open a terminal inside the `frontend` folder and run:

```bash
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Database

Create a MySQL database named:

`student_management`

Configure the database credentials using environment variables.

## Developer

Pranesh RK

Java Full Stack Learner