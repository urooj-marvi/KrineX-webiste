# Requirements Document

## Introduction

This document specifies the requirements for enhancing the Factory Manager's device page to display scanned devices from all user types (end consumers, shopkeepers, and installers). Currently, the device page only shows devices registered by installers. The enhancement will provide Factory Managers with comprehensive visibility into all device registrations across the entire distribution chain, enabling better tracking, analytics, and customer support.

## Glossary

- **Factory_Manager**: A user with administrative privileges who manages inventory, dispatch, and views all system data
- **Device**: A battery product with a unique QR code that can be scanned and registered by users
- **Device_Registration**: The act of scanning and recording a device's QR code by a user, creating a record with user information and timestamp
- **Installer**: A user role responsible for installing batteries at customer locations
- **Shopkeeper**: A user role representing retail partners who sell batteries to end consumers
- **End_Consumer**: A user role representing the final customer who purchases and uses the battery
- **Device_Page**: The Factory Manager dashboard section that displays registered device information
- **Registered_By**: An array field on each device record containing information about all users who have scanned that device
- **QR_Code**: A unique identifier assigned to each battery device for tracking purposes
- **Device_Dashboard**: The tab in Factory Manager interface showing the device table with filters
- **Search_Filter**: A UI control that allows filtering the device list by specific criteria

## Requirements

### Requirement 1: Display All User Type Devices

**User Story:** As a Factory Manager, I want to see devices registered by all user types (installers, shopkeepers, and end consumers) on the device page, so that I have complete visibility into the distribution chain.

#### Acceptance Criteria

1. WHEN THE Factory_Manager navigates to the Device_Dashboard, THE Device_Page SHALL display devices registered by installers
2. WHEN THE Factory_Manager navigates to the Device_Dashboard, THE Device_Page SHALL display devices registered by shopkeepers
3. WHEN THE Factory_Manager navigates to the Device_Dashboard, THE Device_Page SHALL display devices registered by end consumers
4. WHEN a Device has multiple registrations from different user types, THE Device_Page SHALL display all Registered_By information for that device
5. THE Device_Page SHALL retrieve device data using the existing deviceAPI.getAll() endpoint

### Requirement 2: Filter Devices by User Type

**User Story:** As a Factory Manager, I want to filter devices by user type (installer, shopkeeper, or end consumer), so that I can analyze registration patterns for specific user segments.

#### Acceptance Criteria

1. THE Device_Dashboard SHALL provide a filter dropdown for installer names
2. THE Device_Dashboard SHALL provide a filter dropdown for shopkeeper names
3. THE Device_Dashboard SHALL provide a filter dropdown for end consumer names
4. WHEN THE Factory_Manager selects an installer filter, THE Device_Page SHALL display only devices where the Registered_By array contains that installer
5. WHEN THE Factory_Manager selects a shopkeeper filter, THE Device_Page SHALL display only devices where the Registered_By array contains that shopkeeper
6. WHEN THE Factory_Manager selects an end consumer filter, THE Device_Page SHALL display only devices where the Registered_By array contains that end consumer
7. WHEN multiple filters are applied, THE Device_Page SHALL display devices matching all selected criteria
8. THE Device_Dashboard SHALL provide a "Clear Filters" button that resets all filter selections

### Requirement 3: Display Registration Metadata

**User Story:** As a Factory Manager, I want to see who registered each device and when, so that I can track the device journey through the distribution chain.

#### Acceptance Criteria

1. THE Device_Page SHALL display a "Registered By" column showing all users who have scanned each device
2. WHEN displaying Registered_By information, THE Device_Page SHALL show the user's name and role for each registration
3. WHEN displaying Registered_By information, THE Device_Page SHALL format role names as "Installer", "Shopkeeper", or "End Consumer"
4. THE Device_Page SHALL display the registration date for the current Factory_Manager's view context
5. WHEN a device has multiple registrations, THE Device_Page SHALL list all registrations in the "Registered By" column

### Requirement 4: Maintain Existing Device Table Functionality

**User Story:** As a Factory Manager, I want all existing device table features to continue working, so that I don't lose any current functionality.

#### Acceptance Criteria

1. THE Device_Page SHALL continue to display all existing columns: Item Name, QR Code, Date Added, Manufacturer, Category, Watt, Cells, BMS, No. of Cells, Volts, Warehouse, Production Date, Dispatch Date, Registered By, Status
2. THE Device_Page SHALL continue to support QR code filtering
3. THE Device_Page SHALL continue to display device status badges
4. THE Device_Page SHALL maintain the existing table styling and responsive design
5. WHEN no devices are registered, THE Device_Page SHALL display the message "No devices registered yet"

### Requirement 5: Populate Filter Dropdowns

**User Story:** As a Factory Manager, I want filter dropdowns to be automatically populated with available users, so that I can easily select from existing installers, shopkeepers, and end consumers.

#### Acceptance Criteria

1. THE Device_Dashboard SHALL populate the installer filter dropdown from the installerList state
2. THE Device_Dashboard SHALL populate the shopkeeper filter dropdown from the shopkeeperList state  
3. THE Device_Dashboard SHALL populate the end consumer filter dropdown from the endConsumerList state
4. WHEN a user list is empty, THE corresponding filter dropdown SHALL display only the "All" option
5. THE filter dropdowns SHALL display user names in alphabetical order
6. THE filter dropdowns SHALL include an "All" option as the default selection

### Requirement 6: Backend Device Retrieval

**User Story:** As a Factory Manager, I want the system to retrieve all registered devices from the backend, so that I see accurate and up-to-date device information.

#### Acceptance Criteria

1. WHEN THE Factory_Manager loads the Device_Dashboard, THE system SHALL call deviceAPI.getAll()
2. THE deviceAPI.getAll() endpoint SHALL return all devices regardless of which user registered them
3. WHEN the backend returns device data, THE system SHALL store it in the devices state variable
4. IF the backend request fails, THE system SHALL set devices to an empty array
5. THE system SHALL load device data when the loadConfigAndInventory function executes

### Requirement 7: Filter Logic Implementation

**User Story:** As a Factory Manager, I want filters to work correctly with the Registered_By array structure, so that I see accurate filtered results.

#### Acceptance Criteria

1. WHEN filtering by installer, THE system SHALL check if any entry in the Registered_By array has userRole equal to "installer" AND userName matching the filter value
2. WHEN filtering by shopkeeper, THE system SHALL check if any entry in the Registered_By array has userRole equal to "shopkeeper" AND userName matching the filter value
3. WHEN filtering by end consumer, THE system SHALL check if any entry in the Registered_By array has userRole equal to "end-consumer" AND userName matching the filter value
4. WHEN filtering by QR code, THE system SHALL check if the device's qrCode field contains the filter text
5. WHEN no filters are applied, THE system SHALL display all devices
6. THE filter logic SHALL be case-sensitive for exact name matching

### Requirement 8: UI State Management

**User Story:** As a Factory Manager, I want filter selections to persist while I'm viewing the device page, so that I don't lose my filter context when the table updates.

#### Acceptance Criteria

1. THE Device_Dashboard SHALL maintain filter state in the deviceSearchFilters state variable
2. THE deviceSearchFilters state SHALL include properties: franchise, shopkeeper, installer, endConsumer, qrCode
3. WHEN THE Factory_Manager changes a filter value, THE system SHALL update the corresponding property in deviceSearchFilters
4. WHEN THE Factory_Manager clicks "Clear Filters", THE system SHALL reset all deviceSearchFilters properties to empty strings
5. THE filter state SHALL persist until the Factory_Manager navigates away from the Device_Dashboard or clears filters

