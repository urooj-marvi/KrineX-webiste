# Technology Stack

## Backend Options

The project includes TWO backend implementations that are functionally equivalent:

### Option 1: Spring Boot Backend (Production-Ready)
- **Framework**: Spring Boot 3.2.0
- **Language**: Java 17
- **Build Tool**: Maven 3.6+
- **Database**: H2 in-memory (development), JPA/Hibernate ORM
- **Security**: Spring Security with JWT authentication
- **Libraries**: Lombok, JJWT 0.11.5, Spring Validation

### Option 2: Node.js Backend (Development/Testing)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Authentication**: JWT with bcryptjs
- **Storage**: In-memory arrays (development only)

## Frontend

- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **HTTP Client**: Axios (via api.js service layer)
- **Styling**: CSS modules with responsive design
- **State Management**: React hooks (useState, useEffect)

## Common Commands

### Spring Boot Backend
```bash
cd krinix-backend
mvn spring-boot:run          # Start server on port 5000
mvn clean package            # Build JAR
java -jar target/krinix-backend-1.0.0.jar  # Run production build
```

### Node.js Backend
```bash
cd react-landing-site/server
node server.js               # Start server on port 5000
```

### Frontend
```bash
cd react-landing-site
npm install                  # Install dependencies
npm run dev                  # Start dev server on port 5173
npm run build                # Production build
npm run lint                 # Run ESLint
```

### Quick Start (Windows)
```bash
START_BACKEND.bat            # Start Spring Boot backend
START_FRONTEND.bat           # Start React frontend
```

## Configuration

### Backend Configuration
- **Spring Boot**: `krinix-backend/src/main/resources/application.properties`
  - Server port: 5000
  - JWT secret and expiration
  - Database settings
  - CORS origins

- **Node.js**: `react-landing-site/server/server.js`
  - Port and JWT secret defined in code
  - In-memory data structures

### Frontend Configuration
- **Environment**: `.env` file (see `.env.example`)
  - `VITE_API_URL`: Backend API URL (default: http://localhost:5000/api)

## Development Tools

- **H2 Console**: http://localhost:5000/h2-console (Spring Boot only)
  - JDBC URL: `jdbc:h2:mem:krinixdb`
  - Username: `sa`
  - Password: (empty)

## Security

- JWT-based authentication with Bearer tokens
- Password hashing with BCrypt
- CORS enabled for localhost:5173
- Stateless session management
- Token expiration: 24 hours
