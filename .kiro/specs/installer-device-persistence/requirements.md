# Requirements Document

## Introduction

This document defines the requirements for the Installer Device Persistence feature. When an installer adds a device via QR code scan or manual entry in the Installer Dashboard, the device record must be persisted to a dedicated `installer_devices` SQL table. The feature covers the Spring Boot JPA entity, repository, service, and REST controller, a mirrored Node.js/Sequelize model, and the React frontend API service layer.

## Glossary

- **InstallerDashboard**: The React component (`InstallerDashboard.jsx`) used by installers to scan, register, and view devices.
- **InstallerDeviceController**: The Spring Boot REST controller that handles HTTP requests for installer device operations.
- **InstallerDeviceService**: The Spring Boot service layer containing business logic for device registration and retrieval.
- **InstallerDeviceRepository**: The Spring Boot JPA repository providing database access for the `installer_devices` table.
- **InstallerDevice**: The JPA entity (Spring Boot) and Sequelize model (Node.js) representing a device registered by an installer.
- **installerDeviceAPI**: The Axios-based API service object in `api.js` that the frontend uses to communicate with the backend.
- **QR Code**: A unique string identifier printed on a physical battery device, used to look up device details from inventory.
- **installer_devices**: The dedicated SQL table that stores all devices registered by installers.
- **JWT**: JSON Web Token used for authenticating requests to protected endpoints.

---

## Requirements

### Requirement 1: Device Registration Persistence

**User Story:** As an installer, I want devices I add via QR scan or manual entry to be saved to the database, so that my registered devices are not lost when I close the dashboard.

#### Acceptance Criteria

1. WHEN an installer submits a device registration via QR scan or manual entry, THE InstallerDeviceController SHALL persist the device record to the `installer_devices` table.
2. WHEN a device is registered, THE InstallerDeviceService SHALL set `addedDate` to the current date if the request does not include one.
3. WHEN a device is registered, THE InstallerDeviceService SHALL set `status` to `"Active"` if no status is provided in the request.
4. WHEN a device is registered successfully, THE InstallerDeviceController SHALL return HTTP 201 Created with the saved device record.

---

### Requirement 2: Duplicate QR Code Handling

**User Story:** As an installer, I want re-registering a device I already added to be safe and idempotent, so that I do not accidentally create duplicate records.

#### Acceptance Criteria

1. WHEN a POST request to `/api/installer-devices/register` is received with a `qrCode` that already exists for the same `installerUserId`, THE InstallerDeviceService SHALL return the existing record without inserting a new row.
2. WHEN a duplicate registration is detected, THE InstallerDeviceController SHALL return HTTP 200 OK with the existing device record.
3. IF `qrCode` is null or empty in the request body, THEN THE InstallerDeviceController SHALL return HTTP 400 Bad Request with a descriptive error message.
4. IF `installerUserId` is null or empty in the request body, THEN THE InstallerDeviceController SHALL return HTTP 400 Bad Request with a descriptive error message.

---

### Requirement 3: Device Retrieval by Installer

**User Story:** As an installer, I want to load my previously registered devices when I open the dashboard, so that I can see all devices I have added.

#### Acceptance Criteria

1. WHEN GET `/api/installer-devices/user/:userId` is called, THE InstallerDeviceController SHALL return only the devices whose `installerUserId` matches the requested `userId`.
2. WHEN GET `/api/installer-devices/user/:userId` is called for a user who has no registered devices, THE InstallerDeviceController SHALL return HTTP 200 OK with an empty list.
3. WHEN GET `/api/installer-devices/qr/:qrCode` is called with a code that exists, THE InstallerDeviceController SHALL return HTTP 200 OK with the matching device record.
4. IF GET `/api/installer-devices/qr/:qrCode` is called with a code that does not exist, THEN THE InstallerDeviceController SHALL return HTTP 404 Not Found.

---

### Requirement 4: Authentication Enforcement

**User Story:** As a system administrator, I want all installer device endpoints to require a valid JWT token, so that only authenticated users can register or retrieve device records.

#### Acceptance Criteria

1. WHEN a request is made to any `/api/installer-devices/*` endpoint without a valid JWT token, THE InstallerDeviceController SHALL return HTTP 401 Unauthorized.
2. WHEN a request is made with an expired or malformed JWT token, THE InstallerDeviceController SHALL return HTTP 401 Unauthorized.

---

### Requirement 5: Spring Boot Repository Contract

**User Story:** As a developer, I want a typed JPA repository for installer devices, so that the service layer can query the database without writing raw SQL.

#### Acceptance Criteria

1. THE InstallerDeviceRepository SHALL extend `JpaRepository<InstallerDevice, Long>` and provide a `findByQrCode(String qrCode)` method returning `Optional<InstallerDevice>`.
2. THE InstallerDeviceRepository SHALL provide a `findByInstallerUserId(String installerUserId)` method returning `List<InstallerDevice>`.

---

### Requirement 6: Node.js Backend Parity

**User Story:** As a developer, I want the Node.js backend to support the same installer device endpoints as the Spring Boot backend, so that the frontend works regardless of which backend is running.

#### Acceptance Criteria

1. THE Node.js `InstallerDevice` Sequelize model SHALL define the same fields as the Spring Boot `InstallerDevice` entity: `qrCode` (unique), `itemName`, `manufacturer`, `category`, `watt`, `cells`, `bms`, `numberOfCells`, `volts`, `warehouse`, `dispatchDate`, `productionDate`, `refNumber`, `manufacturingType`, `installerUserId`, `installerUserName`, `addedDate`, and `status`.
2. WHEN POST `/api/installer-devices/register` is called on the Node.js backend, THE Node.js server SHALL persist the device to the `installer_devices` MySQL table using the Sequelize model.
3. WHEN GET `/api/installer-devices/user/:userId` is called on the Node.js backend, THE Node.js server SHALL return only devices whose `installerUserId` matches the requested `userId`.

---

### Requirement 7: Frontend API Service Layer

**User Story:** As a developer, I want a dedicated API service object in `api.js` for installer device operations, so that the InstallerDashboard component does not contain raw Axios calls.

#### Acceptance Criteria

1. THE `installerDeviceAPI` object in `api.js` SHALL expose the following methods: `register(data)`, `getByUser(userId)`, `getByQRCode(qrCode)`, and `getAll()`.
2. WHEN `installerDeviceAPI.register(data)` is called, THE `api.js` SHALL send a POST request to `/installer-devices/register` with the device data as the request body.
3. WHEN `installerDeviceAPI.getByUser(userId)` is called, THE `api.js` SHALL send a GET request to `/installer-devices/user/:userId`.

---

### Requirement 8: InstallerDashboard Integration

**User Story:** As an installer, I want the dashboard to automatically load my devices on startup and update the list immediately after I add a device, so that the UI always reflects the current state of the database.

#### Acceptance Criteria

1. WHEN the InstallerDashboard component mounts and a user is authenticated, THE InstallerDashboard SHALL call `installerDeviceAPI.getByUser` with the current user's `id` or `email` to populate the devices list.
2. WHEN a device is successfully registered via `handleAddDevice`, THE InstallerDashboard SHALL append the new device to the local `devices` state without requiring a full page reload.
3. WHEN the backend registration call fails, THE InstallerDashboard SHALL display an error notification to the user and SHALL NOT add the device to the local state as a confirmed persisted record.
