# Krinix Battery Management System - Setup Guide

## Installation Complete! ✅

### What's Been Added:

1. **Backend Authentication Server**
   - JWT-based authentication
   - User registration and login
   - Role-based access control
   - In-memory database (can be replaced with MongoDB)

2. **Professional Dashboard**
   - Fully responsive design
   - Modern UI with stats cards
   - Orders table
   - Top products section
   - Mobile-friendly sidebar

3. **Frontend Integration**
   - Axios for API calls
   - Token-based authentication
   - Persistent login sessions
   - Error handling

## How to Run:

### Terminal 1 - Backend Server:
```bash
cd react-landing-site/server
node server.js
```
Server will run on: http://localhost:5000

### Terminal 2 - Frontend:
```bash
cd react-landing-site
npm run dev
```
Frontend will run on: http://localhost:5173

## Test Credentials:

1. **Register a new account:**
   - Go to Register page
   - Fill in details
   - Select role: Factory Manager
   - Create account

2. **Login:**
   - Use your registered email and password
   - You'll be redirected to the Factory Manager Dashboard

## Features:

✅ Secure authentication with JWT
✅ Password hashing with bcrypt
✅ Role-based registration (Factory Manager, Shopkeeper, Installer, End Consumer)
✅ Professional responsive dashboard
✅ Mobile-friendly design
✅ Persistent login sessions
✅ Real-time stats and analytics
✅ Orders management interface

## Color Scheme:
- Primary Orange: #ff6b35, #f7931e
- Primary Blue: #1e88e5
- Background: #f8f9fa
- White: #ffffff

Enjoy your professional Krinix Battery Management System! 🔋
