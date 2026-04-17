# 🚀 How to Start Krinix Application

## You need TWO terminals running simultaneously:

### Terminal 1 - Backend Server (Port 5000)
```bash
cd react-landing-site/server
node server.js
```

You should see: `Server running on http://localhost:5000`

---

### Terminal 2 - Frontend React App (Port 5173)
```bash
cd react-landing-site
npm run dev
```

You should see: `Local: http://localhost:5173/`

---

## ✅ Once Both Are Running:

1. Open browser: http://localhost:5173
2. Click "Register" button
3. Fill in the form:
   - Full Name: Your Name
   - Email: test@example.com
   - Phone: +91 1234567890
   - Role: Factory Manager
   - Company Name: Test Company
   - Address: Test Address
   - Password: password123
   - Confirm Password: password123
4. Click "Create Account"
5. Login with your credentials
6. You'll be redirected to the Factory Manager Dashboard!

---

## 🔧 Troubleshooting:

**If backend fails:**
- Make sure you're in `react-landing-site/server` folder
- Check if port 5000 is available

**If frontend fails:**
- Make sure you're in `react-landing-site` folder
- Check if port 5173 is available

**If login fails:**
- Make sure backend server is running first
- Check browser console for errors (F12)

---

## 📱 Test the Responsive Design:

- Open browser DevTools (F12)
- Click the device toolbar icon
- Try different screen sizes
- Test the mobile menu (hamburger icon)

Enjoy your professional Krinix Battery Management System! 🔋
