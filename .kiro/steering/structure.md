# Project Structure

## Repository Layout

```
/
├── krinix-backend/              # Spring Boot backend
├── react-landing-site/          # React frontend + Node.js backend
├── .kiro/                       # Kiro configuration
├── START_BACKEND.bat            # Windows launcher for Spring Boot
├── START_FRONTEND.bat           # Windows launcher for React
└── QUICK_START.md               # Quick start guide
```

## Spring Boot Backend Structure

```
krinix-backend/
├── src/main/java/com/krinix/
│   ├── config/                  # Application configuration
│   │   └── DataInitializer.java # Seed data for development
│   ├── controller/              # REST API endpoints
│   │   ├── AuthController.java
│   │   ├── BatteryController.java
│   │   ├── DashboardController.java
│   │   ├── OrderController.java
│   │   └── ShopkeeperController.java
│   ├── dto/                     # Data Transfer Objects
│   │   ├── AuthResponse.java
│   │   ├── LoginRequest.java
│   │   ├── RegisterRequest.java
│   │   └── UserDTO.java
│   ├── model/                   # JPA entities
│   │   ├── Battery.java
│   │   ├── Order.java
│   │   ├── Shopkeeper.java
│   │   └── User.java
│   ├── repository/              # JPA repositories
│   │   ├── BatteryRepository.java
│   │   ├── OrderRepository.java
│   │   ├── ShopkeeperRepository.java
│   │   └── UserRepository.java
│   ├── security/                # Security configuration
│   │   ├── JwtAuthenticationFilter.java
│   │   ├── JwtUtil.java
│   │   └── SecurityConfig.java
│   ├── service/                 # Business logic
│   │   └── AuthService.java
│   └── KrinixApplication.java   # Main application class
├── src/main/resources/
│   └── application.properties   # Configuration file
└── pom.xml                      # Maven dependencies
```

## React Frontend Structure

```
react-landing-site/
├── src/
│   ├── components/              # React components
│   │   ├── modals/              # Modal dialogs
│   │   │   ├── AddBatteryModal.jsx
│   │   │   ├── AddOrderModal.jsx
│   │   │   ├── AddShopkeeperModal.jsx
│   │   │   └── Modal.css
│   │   ├── About.jsx            # Landing page sections
│   │   ├── Hero.jsx
│   │   ├── Testimonials.jsx
│   │   ├── Navbar.jsx           # Navigation
│   │   ├── Login.jsx            # Authentication
│   │   ├── Register.jsx
│   │   └── FactoryDashboard.jsx # Main dashboard
│   ├── services/
│   │   └── api.js               # Axios API client with interceptors
│   ├── assets/                  # Static assets
│   ├── App.jsx                  # Root component with routing
│   ├── main.jsx                 # React entry point
│   └── index.css                # Global styles
├── server/                      # Node.js backend (alternative)
│   ├── server.js                # Express server
│   └── package.json
├── public/                      # Static files
├── package.json                 # Frontend dependencies
└── vite.config.js               # Vite configuration
```

## Architecture Patterns

### Backend (Spring Boot)

- **Layered Architecture**: Controller → Service → Repository → Model
- **DTOs**: Separate request/response objects from entities
- **Repository Pattern**: JPA repositories for data access
- **Dependency Injection**: Constructor injection with Lombok @RequiredArgsConstructor
- **Security Filter Chain**: JWT authentication filter before Spring Security

### Frontend

- **Component-Based**: Reusable React components
- **Service Layer**: Centralized API calls in `services/api.js`
- **Axios Interceptors**: Automatic token injection for authenticated requests
- **Local Storage**: Token and user data persistence
- **Client-Side Routing**: Page navigation via state management in App.jsx

## API Structure

All endpoints follow REST conventions:

- **Base URL**: `http://localhost:5000/api`
- **Authentication**: Bearer token in Authorization header
- **Public Routes**: `/api/auth/register`, `/api/auth/login`
- **Protected Routes**: All other endpoints require JWT token

### Endpoint Groups

- `/api/auth/*` - Authentication and user management
- `/api/batteries/*` - Battery inventory CRUD
- `/api/orders/*` - Order management CRUD
- `/api/shopkeepers/*` - Shopkeeper management CRUD
- `/api/dashboard/*` - Dashboard statistics

## Naming Conventions

### Java (Spring Boot)
- **Classes**: PascalCase (e.g., `AuthController`, `UserRepository`)
- **Methods**: camelCase (e.g., `registerUser`, `findByEmail`)
- **Constants**: UPPER_SNAKE_CASE
- **Packages**: lowercase (e.g., `com.krinix.controller`)

### JavaScript/React
- **Components**: PascalCase (e.g., `FactoryDashboard`, `AddBatteryModal`)
- **Files**: Match component name (e.g., `FactoryDashboard.jsx`)
- **Functions**: camelCase (e.g., `handleLogin`, `fetchBatteries`)
- **CSS Files**: Match component name (e.g., `Dashboard.css`)

## Data Flow

1. User interacts with React component
2. Component calls API service method (`api.js`)
3. Axios interceptor adds JWT token to request
4. Backend controller receives request
5. Controller delegates to service layer
6. Service performs business logic and calls repository
7. Repository interacts with database
8. Response flows back through layers
9. Frontend updates component state and re-renders
