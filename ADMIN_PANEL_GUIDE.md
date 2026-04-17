# Admin Panel Guide

## 🔐 Admin Access

### Secret Key
The admin panel is protected by a hardcoded secret key:
```
KRINIX_ADMIN_2024_SECRET_KEY
```

### How to Access Admin Panel

1. **Navigate to Admin Login**
   - Go to: `http://localhost:5173` (your frontend URL)
   - Manually navigate to admin login by typing in browser console:
     ```javascript
     // In browser console
     window.location.hash = 'admin-login'
     ```
   - Or add a hidden link in your navbar (for development)

2. **Enter Secret Key**
   - Enter the secret key: `KRINIX_ADMIN_2024_SECRET_KEY`
   - Click "Access Admin Panel"

3. **Admin Dashboard**
   - You'll be redirected to the admin dashboard
   - Access to approve/reject factory managers

## 📋 Admin Features

### 1. Pending Approvals Tab
- View all factory managers waiting for approval
- See complete registration details:
  - Full Name
  - Email
  - Phone
  - Company Name
  - City
  - Registration Date
- Actions:
  - ✓ Approve - Activates the account
  - ✗ Reject - Rejects with reason

### 2. All Users Tab
- View complete user directory
- Filter by role and approval status
- See registration dates

### 3. Statistics Tab
- Total Users
- Pending Approvals
- Approved Managers
- Total Devices
- Inventory Items

## 🔄 Approval Workflow

### Factory Manager Registration Flow:

1. **User Registers** as Factory Manager
   - Account created with `isApproved: false`
   - Cannot login until approved

2. **User Tries to Login**
   - Gets message: "Your account is pending approval"
   - Must wait for admin approval

3. **Admin Reviews**
   - Admin logs into admin panel
   - Reviews pending registrations
   - Approves or rejects

4. **Approval**
   - User's `isApproved` set to `true`
   - Notification sent to user
   - User can now login

5. **Rejection**
   - Rejection reason stored
   - Notification sent to user
   - User cannot login

## 🗄️ Database Changes

### User Model Updates:
```javascript
{
  isApproved: BOOLEAN (default: false),
  approvedBy: STRING,
  approvedAt: DATE,
  rejectionReason: TEXT
}
```

## 🔌 API Endpoints

### Admin Endpoints:
- `POST /api/admin/login` - Admin login with secret key
- `GET /api/admin/pending-users` - Get pending factory managers
- `GET /api/admin/all-users` - Get all users
- `POST /api/admin/approve-user/:id` - Approve user
- `POST /api/admin/reject-user/:id` - Reject user
- `GET /api/admin/stats` - Get platform statistics

### Authentication:
- All admin endpoints require JWT token with `isAdmin: true`
- Token generated on successful secret key verification

## 🎨 Design Features

- Dark theme by default (red accent colors)
- Glassmorphism UI
- Responsive design
- Real-time data updates
- Confirmation dialogs for actions

## 🚀 Quick Start

1. **Start Backend**
   ```bash
   cd react-landing-site
   node server/server.js
   ```

2. **Start Frontend**
   ```bash
   cd react-landing-site
   npm run dev
   ```

3. **Access Admin**
   - Open browser console on homepage
   - Type: `window.location.href = 'http://localhost:5173/#admin-login'`
   - Or modify App.jsx to add admin link temporarily

4. **Login**
   - Enter secret key: `KRINIX_ADMIN_2024_SECRET_KEY`
   - Access admin dashboard

## 🔒 Security Notes

- Secret key is hardcoded in server (change for production)
- Admin JWT tokens expire in 24 hours
- All admin actions are logged in console
- No admin user in database (stateless authentication)

## 📝 Future Enhancements

- Email notifications to users on approval/rejection
- Admin activity logs
- Multiple admin accounts
- Role-based admin permissions
- Bulk approval/rejection
- Export user data
- Advanced filtering and search

## ⚠️ Important Notes

1. **Other Roles Don't Need Approval**
   - Installers, Shopkeepers, End Consumers can login immediately
   - Only Factory Managers require admin approval

2. **Restart Backend**
   - After database model changes, restart the backend
   - Database will auto-sync with new fields

3. **Secret Key**
   - Keep the secret key secure
   - Change it in production environment
   - Located in: `react-landing-site/server/server.js` (line ~420)

## 🎯 Testing

1. Register as Factory Manager
2. Try to login (should be blocked)
3. Login as admin
4. Approve the factory manager
5. Factory manager can now login successfully
