# Krinix Battery Management System - Spring Boot Backend

## 🚀 Quick Start

### Prerequisites:
- Java 17 or higher
- Maven 3.6+

### Run the Application:

```bash
cd krinix-backend
mvn spring-boot:run
```

Server will start on: **http://localhost:5000**

### H2 Database Console:
- URL: http://localhost:5000/h2-console
- JDBC URL: `jdbc:h2:mem:krinixdb`
- Username: `sa`
- Password: (leave empty)

## 📋 API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/profile` - Get user profile (requires token)

### Batteries
- GET `/api/batteries` - Get all batteries
- POST `/api/batteries` - Add new battery
- PUT `/api/batteries/{id}` - Update battery
- DELETE `/api/batteries/{id}` - Delete battery

### Orders
- GET `/api/orders` - Get all orders
- POST `/api/orders` - Create new order
- PUT `/api/orders/{id}` - Update order status
- DELETE `/api/orders/{id}` - Delete order

### Shopkeepers
- GET `/api/shopkeepers` - Get all shopkeepers
- POST `/api/shopkeepers` - Add new shopkeeper
- PUT `/api/shopkeepers/{id}` - Update shopkeeper
- DELETE `/api/shopkeepers/{id}` - Delete shopkeeper

### Dashboard
- GET `/api/dashboard/stats` - Get dashboard statistics

## 🔧 Configuration

Edit `src/main/resources/application.properties` to change:
- Server port
- Database settings
- JWT secret
- CORS origins

## 📦 Build for Production

```bash
mvn clean package
java -jar target/krinix-backend-1.0.0.jar
```

## 🎯 Features

✅ JWT Authentication
✅ Spring Security
✅ H2 In-Memory Database
✅ RESTful API
✅ CORS Enabled
✅ Lombok for clean code
✅ JPA/Hibernate ORM
