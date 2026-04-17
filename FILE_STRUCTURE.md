# Krinix Project - File Structure & Responsibilities

## Frontend Files (React)

### `/react-landing-site/src/App.jsx`
- **Purpose**: Main application router
- **What it does**:
  - Handles routing between pages (/, /login, /register, /dashboard)
  - Role-based dashboard routing (factory-manager, installer, shopkeeper, end-consumer)
  - Manages authentication state
  - Renders Navbar and page components

### `/react-landing-site/src/main.jsx`
- **Purpose**: React application entry point
- **What it does**:
  - Renders the root App component
  - Mounts React to the DOM

### `/react-landing-site/src/components/Navbar.jsx`
- **Purpose**: Navigation bar component
- **What it does**:
  - Shows Register dropdown with 4 role options
  - Login/Logout buttons
  - Navigation links
  - User profile display

### `/react-landing-site/src/components/Login.jsx`
- **Purpose**: User login form
- **What it does**:
  - Email and password input
  - Calls `/api/auth/login` endpoint
  - Stores JWT token in localStorage
  - Redirects to dashboard on success

### `/react-landing-site/src/components/Register.jsx`
- **Purpose**: User registration form
- **What it does**:
  - Different forms based on role prop (factory-manager, installer, etc.)
  - Collects user information
  - Calls `/api/auth/register` endpoint
  - Redirects to login on success

### `/react-landing-site/src/components/FactoryDashboard.jsx`
- **Purpose**: Main factory manager dashboard (LARGEST FILE)
- **What it does**:
  - **Sidebar Navigation**: 6 sections (Inventory, Battery Config, Sales Dashboard, etc.)
  - **Inventory Section**:
    - Add inventory form
    - Outstanding Production table
    - QR code generation and management
  - **Battery Configuration Section**:
    - 11 configuration types (Items, Watts, Cells, etc.)
    - Add/Edit/Delete configuration items
    - UID auto-generation
  - **Sales Dashboard Section**:
    - Setup: Add Franchise, Shopkeeper, Installer, End-Consumer
    - Transaction: Dispatch form with user selection
    - Outstanding Batch table
  - **Universal QR Section**:
    - Generate universal QR codes
    - QR preview and management
  - **State Management**: 50+ useState hooks for all data
  - **API Calls**: All inventory, config, and user operations

### `/react-landing-site/src/components/InstallerDashboard.jsx`
- **Purpose**: Installer-specific dashboard
- **What it does**:
  - Add Device tab with QR scanner
  - Commission Dashboard for earnings
  - My Settings for profile management

### `/react-landing-site/src/components/Hero.jsx`
- **Purpose**: Landing page hero section
- **What it does**:
  - Marketing content
  - Call-to-action buttons

### `/react-landing-site/src/components/About.jsx`
- **Purpose**: About section on landing page
- **What it does**:
  - Company information
  - Product features

### `/react-landing-site/src/components/Testimonials.jsx`
- **Purpose**: Customer testimonials section
- **What it does**:
  - Display customer reviews
  - Social proof

### `/react-landing-site/src/services/api.js`
- **Purpose**: Centralized API client
- **What it does**:
  - Axios instance configuration
  - Base URL setup (http://localhost:5000/api)
  - Request interceptor: Adds JWT token to all requests
  - Response interceptor: Handles 401/403 errors, auto-logout
  - Exports API functions:
    - `authAPI`: register, login, getProfile
    - `batteryAPI`: getAll, create, update, delete
    - `orderAPI`: getAll, create, updateStatus, delete
    - `shopkeeperAPI`: getAll, create, update, delete
    - `dashboardAPI`: getStats
    - `configAPI`: get, save, addItem, updateItem, deleteItem
    - `inventoryAPI`: getAll, create, update, delete

### `/react-landing-site/src/index.css`
- **Purpose**: Global styles
- **What it does**:
  - CSS reset
  - Global typography
  - Common utility classes

### `/react-landing-site/src/App.css`
- **Purpose**: App-level styles
- **What it does**:
  - Layout styles
  - Container styles

### `/react-landing-site/src/components/Dashboard.css`
- **Purpose**: Dashboard-specific styles
- **What it does**:
  - Sidebar styles
  - Table styles
  - Modal styles
  - Form styles
  - Button styles

---

## Backend Files (Node.js)

### `/react-landing-site/server/server.js`
- **Purpose**: Main Express server (ENTIRE BACKEND)
- **What it does**:

#### Configuration (Lines 1-20)
- Express setup
- CORS configuration
- JWT secret definition
- Port configuration (5000)

#### In-Memory Storage (Lines 22-80)
- `users[]`: All registered users
- `batteries[]`: Sample battery data
- `orders[]`: Sample order data
- `shopkeepers[]`: Sample shopkeeper data
- `batteryConfig{}`: All configuration items
- `inventoryList[]`: All inventory items
- `uidCounters{}`: Auto-increment counters

#### Middleware (Lines 82-110)
- `authenticateToken()`: JWT verification middleware
  - Extracts token from Authorization header
  - Verifies token with JWT secret
  - Attaches user to request object
  - Returns 401/403 on invalid token

#### Authentication Endpoints (Lines 112-180)
- `POST /api/auth/register`: User registration
  - Validates email uniqueness
  - Hashes password with bcrypt
  - Creates user with auto-increment ID
  - Returns success message

- `POST /api/auth/login`: User login
  - Finds user by email
  - Verifies password with bcrypt
  - Generates JWT token (24h expiration)
  - Returns token and user data

- `GET /api/auth/profile`: Get user profile
  - Protected route (requires token)
  - Returns user information

#### Battery Endpoints (Lines 182-260)
- `GET /api/batteries`: Get all batteries
- `POST /api/batteries`: Add new battery
- `PUT /api/batteries/:id`: Update battery
- `DELETE /api/batteries/:id`: Delete battery

#### Order Endpoints (Lines 262-330)
- `GET /api/orders`: Get all orders
- `POST /api/orders`: Create new order
- `PUT /api/orders/:id`: Update order status
- `DELETE /api/orders/:id`: Delete order

#### Shopkeeper Endpoints (Lines 332-400)
- `GET /api/shopkeepers`: Get all shopkeepers
- `POST /api/shopkeepers`: Add new shopkeeper
- `PUT /api/shopkeepers/:id`: Update shopkeeper
- `DELETE /api/shopkeepers/:id`: Delete shopkeeper

#### Dashboard Stats Endpoint (Lines 402-420)
- `GET /api/dashboard/stats`: Calculate statistics
  - Total batteries (sum of stock)
  - Active orders count
  - Total shopkeepers count
  - Total revenue

#### Battery Configuration Endpoints (Lines 422-490)
- `GET /api/config/battery`: Get all configuration
  - Returns batteryConfig and uidCounters

- `POST /api/config/battery`: Save entire configuration
  - Replaces batteryConfig and uidCounters

- `POST /api/config/battery/:type`: Add config item
  - Adds item to specific config type
  - Increments UID counter

- `PUT /api/config/battery/:type/:index`: Update config item
  - Updates item at specific index

- `DELETE /api/config/battery/:type/:index`: Delete config item
  - Removes item from array

#### Inventory Endpoints (Lines 492-540)
- `GET /api/inventory`: Get all inventory
  - Returns inventoryList and counter

- `POST /api/inventory`: Add inventory item
  - Auto-generates UID
  - Creates inventory with empty QR arrays
  - Returns created inventory

- `PUT /api/inventory/:uid`: Update inventory item
  - Finds inventory by UID
  - Updates all fields including QR codes
  - Preserves qrCodes, printedQRCodes, qrGenerated
  - Returns updated inventory

- `DELETE /api/inventory/:uid`: Delete inventory item
  - Removes from inventoryList

#### Server Startup (Lines 542-560)
- Starts Express server on port 5000
- Displays startup banner with statistics

### `/react-landing-site/server/package.json`
- **Purpose**: Backend dependencies
- **What it does**:
  - Lists required npm packages:
    - express: Web framework
    - cors: Cross-origin resource sharing
    - bcryptjs: Password hashing
    - jsonwebtoken: JWT token generation
  - Defines start script

---

## Configuration Files

### `/react-landing-site/package.json`
- **Purpose**: Frontend dependencies
- **What it does**:
  - Lists React and Vite dependencies
  - QR code libraries (qrcode, jspdf)
  - Axios for HTTP requests
  - Build and dev scripts

### `/react-landing-site/vite.config.js`
- **Purpose**: Vite build configuration
- **What it does**:
  - React plugin setup
  - Dev server configuration
  - Build optimization

### `/react-landing-site/.env`
- **Purpose**: Environment variables
- **What it does**:
  - `VITE_API_URL`: Backend API URL

### `/react-landing-site/index.html`
- **Purpose**: HTML entry point
- **What it does**:
  - Loads React app
  - Defines root div

---

## Data Flow Between Files

### Example: Add Inventory with QR Codes

1. **User Action** in `FactoryDashboard.jsx`:
   - User fills inventory form
   - Clicks "Save Inventory"

2. **Frontend** (`FactoryDashboard.jsx`):
   - `handleSaveInventory()` function called
   - Validates form data
   - Calls `inventoryAPI.create(inventoryData)`

3. **API Client** (`api.js`):
   - `inventoryAPI.create()` makes POST request
   - Adds JWT token from localStorage
   - Sends to `http://localhost:5000/api/inventory`

4. **Backend** (`server.js`):
   - `POST /api/inventory` endpoint receives request
   - `authenticateToken` middleware verifies JWT
   - Increments `inventoryUIDCounter`
   - Creates inventory object
   - Adds to `inventoryList` array
   - Returns created inventory

5. **Frontend** (`FactoryDashboard.jsx`):
   - Receives response
   - Updates `inventoryList` state
   - Shows success alert
   - Closes modal
   - Inventory appears in Outstanding Production table

6. **User Action** in `FactoryDashboard.jsx`:
   - User clicks "View" on inventory item
   - `handleOutstandingQRClick()` called

7. **Frontend** (`FactoryDashboard.jsx`):
   - Opens QR modal
   - Shows "Generate X QR Codes" button
   - User clicks generate

8. **Frontend** (`FactoryDashboard.jsx`):
   - `generateOutstandingQRCodes()` function called
   - Loops to generate unique 14-digit codes
   - Creates QR images using `qrcode` library
   - Updates UI in batches of 10
   - Stores in `inventory.qrCodes` array
   - Calls `inventoryAPI.update(uid, updatedInventory)`

9. **Backend** (`server.js`):
   - `PUT /api/inventory/:uid` endpoint receives request
   - Finds inventory by UID
   - Updates with QR codes array
   - Returns updated inventory

10. **Frontend** (`FactoryDashboard.jsx`):
    - Displays QR codes in 4-column grid
    - User selects QR codes
    - Clicks "Save"
    - `handleSaveOutstandingQR()` called
    - Adds selected codes to `printedQRCodes` array
    - Calls `inventoryAPI.update(uid, updatedInventory)`

11. **Backend** (`server.js`):
    - Updates inventory with printed QR codes
    - Returns updated inventory

12. **Frontend** (`FactoryDashboard.jsx`):
    - Updates local state
    - "Printed QR Codes" column shows count
    - Next time "View" is clicked, filters out printed codes

---

## Key State Management (FactoryDashboard.jsx)

### Authentication State
- `user`: Current logged-in user

### Inventory State
- `inventoryList`: All inventory items
- `inventoryUIDCounter`: Auto-increment counter
- `inventoryData`: Form data for new inventory
- `inventoryQRCodes`: Generated QR codes
- `selectedInventoryItem`: Currently selected inventory
- `selectedOutstandingQRCodes`: Selected QR indices
- `showOutstandingQRModal`: QR modal visibility

### Configuration State
- `batteryConfig`: All configuration items (11 types)
- `uidCounters`: Auto-increment counters for each type
- `configModalType`: Current config type being edited
- `configFormData`: Form data for config items

### Sales Dashboard State
- `franchiseList`: All franchises
- `shopkeeperList`: All shopkeepers
- `installerList`: All installers
- `endConsumerList`: All end consumers
- `userUIDCounters`: UID counters for each user type
- `dispatchData`: Selected users for dispatch
- `outstandingBatchList`: Dispatched items

### UI State
- `activeSection`: Current sidebar section
- `showTransactionModal`: Modal visibility
- `transactionType`: Type of transaction modal
- Various modal visibility flags

---

## Summary

### Frontend (React)
- **Main Files**: 3 (App.jsx, FactoryDashboard.jsx, InstallerDashboard.jsx)
- **Component Files**: 6 (Navbar, Login, Register, Hero, About, Testimonials)
- **Service Files**: 1 (api.js - handles all HTTP requests)
- **Style Files**: 3 (index.css, App.css, Dashboard.css)

### Backend (Node.js)
- **Main File**: 1 (server.js - entire backend in one file)
- **Contains**: All routes, middleware, authentication, data storage

### Data Storage
- **Development**: In-memory arrays in server.js
- **Production**: Should be replaced with database

