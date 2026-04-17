# Design Document: Installer Device Persistence

## Overview

When an installer adds a device via QR scan or manual entry in the Installer Dashboard, the device record must be persisted to a dedicated `installer_devices` SQL table. This feature adds the Spring Boot JPA entity, repository, service, and REST controller for installer device persistence, and updates the Node.js backend and React frontend API layer to align with the new endpoint contract.

Currently, device registrations are stored in a generic `Devices` table (Node.js/Sequelize) with no dedicated installer-scoped table, and the Spring Boot backend has no device persistence at all. This feature closes that gap.

The design covers both backends for consistency: the Spring Boot backend gets the canonical implementation (new entity + controller), and the Node.js backend gets a new `InstallerDevice` Sequelize model that mirrors the same schema.

## Architecture

```mermaid
graph TD
    A[InstallerDashboard.jsx] -->|POST /api/installer-devices/register| B[InstallerDeviceController]
    A -->|GET /api/installer-devices/user/:userId| B
    B --> C[InstallerDeviceService]
    C --> D[InstallerDeviceRepository]
    D --> E[(installer_devices table)]

    A2[InstallerDashboard.jsx] -->|POST /api/installer-devices/register| B2[Node.js server.js]
    B2 --> D2[InstallerDevice Sequelize Model]
    D2 --> E2[(installer_devices table - MySQL)]
```

## Sequence Diagrams

### Add Device via QR Scan or Manual Entry

```mermaid
sequenceDiagram
    participant UI as InstallerDashboard.jsx
    participant API as api.js (installerDeviceAPI)
    participant BE as InstallerDeviceController
    participant SVC as InstallerDeviceService
    participant REPO as InstallerDeviceRepository
    participant DB as installer_devices (SQL)

    UI->>API: installerDeviceAPI.register(deviceData)
    API->>BE: POST /api/installer-devices/register (JWT)
    BE->>SVC: registerDevice(dto)
    SVC->>REPO: findByQrCode(qrCode)
    alt Device already exists
        REPO-->>SVC: existing InstallerDevice
        SVC->>REPO: save(updated registeredBy)
    else New device
        SVC->>REPO: save(new InstallerDevice)
    end
    REPO-->>SVC: saved entity
    SVC-->>BE: InstallerDeviceResponseDTO
    BE-->>API: 201 Created / 200 OK
    API-->>UI: device record
    UI->>UI: update devices state
```

### Load Devices on Dashboard Mount

```mermaid
sequenceDiagram
    participant UI as InstallerDashboard.jsx
    participant API as api.js
    participant BE as InstallerDeviceController
    participant DB as installer_devices

    UI->>API: installerDeviceAPI.getByUser(userId)
    API->>BE: GET /api/installer-devices/user/:userId (JWT)
    BE->>DB: SELECT * WHERE installer_user_id = :userId
    DB-->>BE: List<InstallerDevice>
    BE-->>API: 200 OK [devices]
    API-->>UI: devices array
    UI->>UI: setDevices(devices)
```

## Components and Interfaces

### Spring Boot: InstallerDevice Entity

**Purpose**: JPA entity mapped to the `installer_devices` table.

**Interface**:
```java
@Entity
@Table(name = "installer_devices")
public class InstallerDevice {
    Long id;                    // PK, auto-generated
    String qrCode;              // unique QR code identifier
    String itemName;
    String manufacturer;
    String category;
    String watt;
    String cells;
    String bms;
    String numberOfCells;
    String volts;
    String warehouse;
    String dispatchDate;
    String productionDate;
    String refNumber;
    String manufacturingType;
    String installerUserId;     // FK reference to the installer (User.id or email)
    String installerUserName;
    LocalDate addedDate;
    String status;              // default: "Active"
}
```

### Spring Boot: InstallerDeviceController

**Purpose**: REST controller exposing installer device endpoints.

**Interface**:
```java
@RestController
@RequestMapping("/api/installer-devices")
public class InstallerDeviceController {
    ResponseEntity<InstallerDevice> registerDevice(InstallerDeviceRequestDTO dto);
    ResponseEntity<List<InstallerDevice>> getDevicesByUser(String userId);
    ResponseEntity<InstallerDevice> getDeviceByQRCode(String qrCode);
    ResponseEntity<List<InstallerDevice>> getAllDevices();
}
```

**Responsibilities**:
- Validate JWT and extract authenticated user context
- Delegate to `InstallerDeviceService`
- Return appropriate HTTP status codes (201 for new, 200 for update/fetch)

### Spring Boot: InstallerDeviceService

**Purpose**: Business logic layer for device registration and retrieval.

**Interface**:
```java
public interface InstallerDeviceService {
    InstallerDevice registerDevice(InstallerDeviceRequestDTO dto);
    List<InstallerDevice> getDevicesByUser(String userId);
    Optional<InstallerDevice> getDeviceByQRCode(String qrCode);
    List<InstallerDevice> getAllDevices();
}
```

**Responsibilities**:
- Check for duplicate QR codes before saving
- Set `addedDate` to current date if not provided
- Set default `status = "Active"`

### Spring Boot: InstallerDeviceRepository

**Purpose**: JPA repository for `installer_devices` table.

**Interface**:
```java
public interface InstallerDeviceRepository extends JpaRepository<InstallerDevice, Long> {
    Optional<InstallerDevice> findByQrCode(String qrCode);
    List<InstallerDevice> findByInstallerUserId(String installerUserId);
}
```

### Node.js: InstallerDevice Sequelize Model

**Purpose**: Mirror of the Spring Boot entity for the Node.js backend.

**Interface**:
```javascript
const InstallerDevice = sequelize.define('InstallerDevice', {
    qrCode: { type: DataTypes.STRING, unique: true },
    itemName: DataTypes.STRING,
    manufacturer: DataTypes.STRING,
    category: DataTypes.STRING,
    watt: DataTypes.STRING,
    cells: DataTypes.STRING,
    bms: DataTypes.STRING,
    numberOfCells: DataTypes.STRING,
    volts: DataTypes.STRING,
    warehouse: DataTypes.STRING,
    dispatchDate: DataTypes.STRING,
    productionDate: DataTypes.STRING,
    refNumber: DataTypes.STRING,
    manufacturingType: DataTypes.STRING,
    installerUserId: DataTypes.STRING,
    installerUserName: DataTypes.STRING,
    addedDate: DataTypes.DATEONLY,
    status: { type: DataTypes.STRING, defaultValue: 'Active' }
}, { freezeTableName: true });
```

### React: installerDeviceAPI (api.js addition)

**Purpose**: Frontend API service methods for the new endpoints.

**Interface**:
```javascript
export const installerDeviceAPI = {
    register: (data) => api.post('/installer-devices/register', data),
    getByUser: (userId) => api.get(`/installer-devices/user/${userId}`),
    getByQRCode: (qrCode) => api.get(`/installer-devices/qr/${qrCode}`),
    getAll: () => api.get('/installer-devices')
};
```

## Data Models

### InstallerDevice (SQL Table: `installer_devices`)

```java
Field              Type            Constraints
-------------------------------------------------
id                 BIGINT          PK, AUTO_INCREMENT
qr_code            VARCHAR(255)    NOT NULL, UNIQUE
item_name          VARCHAR(255)
manufacturer       VARCHAR(255)
category           VARCHAR(255)
watt               VARCHAR(50)
cells              VARCHAR(50)
bms                VARCHAR(100)
number_of_cells    VARCHAR(50)
volts              VARCHAR(50)
warehouse          VARCHAR(255)
dispatch_date      VARCHAR(50)
production_date    VARCHAR(50)
ref_number         VARCHAR(100)
manufacturing_type VARCHAR(100)
installer_user_id  VARCHAR(255)    NOT NULL  (User id or email)
installer_user_name VARCHAR(255)
added_date         DATE            NOT NULL
status             VARCHAR(50)     DEFAULT 'Active'
```

**Validation Rules**:
- `qrCode` must be non-null and non-empty
- `installerUserId` must be non-null (extracted from JWT or request body)
- `addedDate` defaults to current date if not supplied

### DTOs

```java
// Request
class InstallerDeviceRequestDTO {
    String qrCode;          // required
    String itemName;
    String manufacturer;
    String category;
    String watt;
    String cells;
    String bms;
    String numberOfCells;
    String volts;
    String warehouse;
    String dispatchDate;
    String productionDate;
    String refNumber;
    String manufacturingType;
    String installerUserId;  // required
    String installerUserName;
    String addedDate;        // optional, defaults to today
}
```

## Error Handling

### Duplicate QR Code

**Condition**: `POST /api/installer-devices/register` with a `qrCode` already in the table for the same `installerUserId`.
**Response**: `200 OK` — return the existing record (idempotent registration).
**Recovery**: No action needed; frontend shows the device as already registered.

### QR Code Not Found in Inventory

**Condition**: Frontend calls `fetchDeviceInfo(qrCode)` and inventory lookup returns nothing.
**Response**: `404 Not Found` from inventory endpoint.
**Recovery**: `InstallerDashboard` sets `scanError` state and displays the error message to the user.

### Missing Required Fields

**Condition**: `qrCode` or `installerUserId` is null/empty in the request body.
**Response**: `400 Bad Request` with a descriptive message.
**Recovery**: Frontend validation should prevent this; backend returns error message for display.

### Unauthenticated Request

**Condition**: JWT token missing or expired.
**Response**: `401 Unauthorized` from `JwtAuthenticationFilter`.
**Recovery**: Axios interceptor in `api.js` clears localStorage and redirects to login.

## Testing Strategy

### Unit Testing Approach

- Test `InstallerDeviceService` in isolation with a mocked `InstallerDeviceRepository`
- Verify: new device is saved, duplicate QR returns existing record, `addedDate` defaults to today, `status` defaults to `"Active"`

### Property-Based Testing Approach

**Property Test Library**: fast-check (frontend), JUnit 5 with arbitrary data (backend)

- For any valid `qrCode` string, `registerDevice` must always return a non-null entity with the same `qrCode`
- For any `installerUserId`, `getDevicesByUser` must return only records where `installerUserId` matches
- Registering the same `qrCode` twice for the same user must be idempotent (same record returned both times)

### Integration Testing Approach

- Spring Boot: `@SpringBootTest` + `@AutoConfigureMockMvc` to test the full controller → service → repository → H2 stack
- Node.js: Supertest against the Express app with an in-memory SQLite or test MySQL database
- Verify `POST /api/installer-devices/register` creates a row in `installer_devices`
- Verify `GET /api/installer-devices/user/:userId` returns only that user's devices

## Performance Considerations

- `qr_code` column should be indexed (unique constraint provides this automatically)
- `installer_user_id` column should have a non-unique index to speed up `findByInstallerUserId` queries
- No pagination required at this stage given expected device counts per installer

## Security Considerations

- All endpoints require a valid JWT Bearer token (enforced by `JwtAuthenticationFilter` in Spring Boot and `authenticateToken` middleware in Node.js)
- `installerUserId` should be validated against the authenticated user's identity to prevent one installer from registering devices under another installer's ID
- QR codes should be treated as opaque strings; no SQL injection risk with JPA parameterized queries

## Dependencies

- Spring Boot: no new dependencies required (JPA/Hibernate, Spring Security, Lombok already in `pom.xml`)
- Node.js: no new npm packages required (Sequelize + MySQL2 already installed)
- Frontend: no new npm packages required (Axios already in use via `api.js`)
- MySQL 8+ (already configured in `application.properties` and `server/.env`)


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Device Registration Round Trip

*For any* valid device payload (with non-empty `qrCode` and `installerUserId`), registering the device and then querying `getByUser(installerUserId)` must return a list that contains a device with the same `qrCode`.

**Validates: Requirements 1.1, 3.1**

### Property 2: Default addedDate on Registration

*For any* device registration request that omits `addedDate`, the returned entity must have `addedDate` equal to the current date at the time of the call.

**Validates: Requirements 1.2**

### Property 3: Default Status on Registration

*For any* device registration request that omits `status`, the returned entity must have `status` equal to `"Active"`.

**Validates: Requirements 1.3**

### Property 4: Idempotent Registration

*For any* device payload, registering the same `qrCode` for the same `installerUserId` twice must result in exactly one row in `installer_devices` and must return the same record both times.

**Validates: Requirements 2.1, 2.2**

### Property 5: User Isolation in Device Retrieval

*For any* set of devices registered by multiple distinct installer user IDs, calling `getByUser(userId)` must return only and exactly the devices whose `installerUserId` matches `userId` — no devices from other users may appear.

**Validates: Requirements 3.1**

### Property 6: Unauthenticated Requests Rejected

*For any* request to any `/api/installer-devices/*` endpoint that lacks a valid JWT token, the response status must be 401 Unauthorized.

**Validates: Requirements 4.1, 4.2**

### Property 7: Invalid Required Fields Rejected

*For any* registration request where `qrCode` or `installerUserId` is null or an empty/whitespace-only string, the response status must be 400 Bad Request.

**Validates: Requirements 2.3, 2.4**

### Property 8: Frontend State Grows After Successful Registration

*For any* InstallerDashboard state with N devices, successfully completing `handleAddDevice` must result in the `devices` state having exactly N + 1 entries.

**Validates: Requirements 8.2**
