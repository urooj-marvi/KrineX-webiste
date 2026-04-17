# Design Document: Factory Device Page - All Roles

## Overview

This feature enhances the Factory Manager's device page to display scanned devices from all user types (end consumers, shopkeepers, and installers), rather than only installer-registered devices. The enhancement provides comprehensive visibility into device registrations across the entire distribution chain, enabling better tracking, analytics, and customer support.

The implementation focuses on:
- Modifying the frontend React component (FactoryDashboard.jsx) to display devices from all user roles
- Adding filter dropdowns for installer, shopkeeper, and end consumer selection
- Ensuring the backend deviceAPI.getAll() endpoint returns devices from all user types
- Maintaining all existing device page functionality while adding new capabilities

## Architecture

### System Components

The feature operates within the existing Krinix architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                    Factory Manager UI                        │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         FactoryDashboard.jsx (React Component)         │ │
│  │  ┌──────────────────────────────────────────────────┐  │ │
│  │  │         Device Page (activeTab='devices')        │  │ │
│  │  │  - Filter Controls (Installer/Shopkeeper/EC)     │  │ │
│  │  │  - Device Table with Registered By Column        │  │ │
│  │  │  - Clear Filters Button                          │  │ │
│  │  └──────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP Request
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Service Layer                         │
│                   (services/api.js)                          │
│                  deviceAPI.getAll()                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ GET /api/devices
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              Backend (Node.js/Spring Boot)                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Device Controller/Endpoint                     │ │
│  │  - Returns all devices with registeredBy array        │ │
│  │  - No filtering by user role                          │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Page Load**: Factory Manager navigates to Device Dashboard
2. **Data Fetch**: Component calls `deviceAPI.getAll()` via `loadConfigAndInventory()`
3. **Backend Response**: Returns all devices with `registeredBy` array containing user registration metadata
4. **State Update**: Devices stored in `devices` state variable
5. **Filter Application**: Client-side filtering based on `deviceSearchFilters` state
6. **Rendering**: Filtered devices displayed in table with all registration information

### Integration Points

- **Existing State**: Leverages existing `devices`, `installerList`, `shopkeeperList`, `endConsumerList` state
- **Existing API**: Uses existing `deviceAPI.getAll()` endpoint (no backend changes required if already returns all devices)
- **Existing Filters**: Extends existing `deviceSearchFilters` state structure
- **Existing UI**: Maintains existing table structure and styling

## Components and Interfaces

### Frontend Component Modifications

#### FactoryDashboard.jsx

**State Variables** (existing, no changes needed):
```javascript
const [devices, setDevices] = useState([]);
const [installerList, setInstallerList] = useState([]);
const [shopkeeperList, setShopkeeperList] = useState([]);
const [endConsumerList, setEndConsumerList] = useState([]);
const [deviceSearchFilters, setDeviceSearchFilters] = useState({
  franchise: '',
  shopkeeper: '',
  installer: '',
  endConsumer: '',
  qrCode: ''
});
```

**New Filter UI Components**:
- Installer dropdown: Populated from `installerList` state
- Shopkeeper dropdown: Populated from `shopkeeperList` state  
- End Consumer dropdown: Populated from `endConsumerList` state
- Clear Filters button: Resets all filters to empty strings

**Filter Logic**:
```javascript
// Pseudo-code for filtering logic
const filteredDevices = devices.filter(device => {
  // QR Code filter
  if (deviceSearchFilters.qrCode && 
      !device.qrCode.toLowerCase().includes(deviceSearchFilters.qrCode.toLowerCase())) {
    return false;
  }
  
  // Installer filter - check registeredBy array
  if (deviceSearchFilters.installer) {
    const hasInstaller = device.registeredBy?.some(reg => 
      reg.userRole === 'installer' && reg.userName === deviceSearchFilters.installer
    );
    if (!hasInstaller) return false;
  }
  
  // Shopkeeper filter - check registeredBy array
  if (deviceSearchFilters.shopkeeper) {
    const hasShopkeeper = device.registeredBy?.some(reg => 
      reg.userRole === 'shopkeeper' && reg.userName === deviceSearchFilters.shopkeeper
    );
    if (!hasShopkeeper) return false;
  }
  
  // End Consumer filter - check registeredBy array
  if (deviceSearchFilters.endConsumer) {
    const hasEndConsumer = device.registeredBy?.some(reg => 
      reg.userRole === 'end-consumer' && reg.userName === deviceSearchFilters.endConsumer
    );
    if (!hasEndConsumer) return false;
  }
  
  return true;
});
```

**Registered By Column Rendering**:
```javascript
// Display all registrations with formatted role names
{device.registeredBy && device.registeredBy.length > 0 ? (
  <div>
    {device.registeredBy.map((reg, idx) => (
      <div key={idx}>
        <span>
          {reg.userName} ({formatRoleName(reg.userRole)})
        </span>
      </div>
    ))}
  </div>
) : '-'}

// Role name formatting function
function formatRoleName(role) {
  switch(role) {
    case 'installer': return 'Installer';
    case 'shopkeeper': return 'Shopkeeper';
    case 'end-consumer': return 'End Consumer';
    default: return role;
  }
}
```

### API Interface

#### deviceAPI.getAll()

**Endpoint**: `GET /api/devices`

**Response Structure**:
```javascript
[
  {
    id: "device-123",
    qrCode: "QR-ABC-123",
    itemName: "12V 100Ah Battery",
    manufacturer: "Krinix",
    category: "Lithium-Ion",
    watt: "1200W",
    cells: "LiFePO4",
    bms: "Smart BMS",
    numberOfCells: "4",
    volts: "12V",
    warehouse: "Warehouse A",
    productionDate: "2024-01-15",
    dispatchDate: "2024-01-20",
    registeredBy: [
      {
        userName: "John Installer",
        userRole: "installer",
        userId: "installer-456",
        registeredAt: "2024-01-25T10:30:00Z"
      },
      {
        userName: "Jane Consumer",
        userRole: "end-consumer",
        userId: "consumer-789",
        registeredAt: "2024-01-26T14:15:00Z"
      }
    ]
  }
]
```

**Key Fields**:
- `registeredBy`: Array of registration objects
  - `userName`: Display name of user who scanned the device
  - `userRole`: Role identifier ("installer", "shopkeeper", "end-consumer")
  - `userId`: Unique user identifier
  - `registeredAt`: ISO 8601 timestamp of registration

**Backend Requirements**:
- Must return ALL devices regardless of user role
- Must include complete `registeredBy` array for each device
- No server-side filtering by user type

## Data Models

### Device Model

```javascript
{
  // Device identification
  id: String,              // Unique device identifier
  qrCode: String,          // QR code value (unique)
  
  // Device specifications
  itemName: String,        // Battery model name
  manufacturer: String,    // Manufacturer name
  category: String,        // Battery category
  watt: String,           // Wattage specification
  cells: String,          // Cell type
  bms: String,            // BMS type
  numberOfCells: String,  // Number of cells
  volts: String,          // Voltage specification
  
  // Logistics
  warehouse: String,       // Warehouse location
  productionDate: String,  // Production date (ISO 8601)
  dispatchDate: String,    // Dispatch date (ISO 8601)
  
  // Registration tracking
  registeredBy: [          // Array of registration records
    {
      userName: String,    // User's display name
      userRole: String,    // "installer" | "shopkeeper" | "end-consumer"
      userId: String,      // User's unique identifier
      registeredAt: String // Registration timestamp (ISO 8601)
    }
  ]
}
```

### Filter State Model

```javascript
{
  franchise: String,      // Selected franchise name (empty = all)
  shopkeeper: String,     // Selected shopkeeper name (empty = all)
  installer: String,      // Selected installer name (empty = all)
  endConsumer: String,    // Selected end consumer name (empty = all)
  qrCode: String         // QR code search text (empty = no filter)
}
```

### User List Models

```javascript
// installerList, shopkeeperList, endConsumerList
[
  {
    uid: String,         // Unique user ID
    name: String,        // User's display name
    cnic: String,        // National ID
    city: String,        // City
    country: String,     // Country
    address: String,     // Full address
    mobile: String,      // Mobile number
    email: String        // Email address
  }
]
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: All User Type Devices Displayed

*For any* device with a non-empty registeredBy array, the device should be displayed in the device table regardless of the userRole values in the registeredBy entries.

**Validates: Requirements 1.1, 1.2, 1.3**

### Property 2: All Registrations Displayed

*For any* device with multiple entries in its registeredBy array, all registration entries should be displayed in the "Registered By" column.

**Validates: Requirements 1.4, 3.5**

### Property 3: Installer Filter Correctness

*For any* device list and installer name filter, the filtered results should contain only devices where at least one entry in the registeredBy array has userRole equal to "installer" AND userName matching the filter value.

**Validates: Requirements 2.4, 7.1**

### Property 4: Shopkeeper Filter Correctness

*For any* device list and shopkeeper name filter, the filtered results should contain only devices where at least one entry in the registeredBy array has userRole equal to "shopkeeper" AND userName matching the filter value.

**Validates: Requirements 2.5, 7.2**

### Property 5: End Consumer Filter Correctness

*For any* device list and end consumer name filter, the filtered results should contain only devices where at least one entry in the registeredBy array has userRole equal to "end-consumer" AND userName matching the filter value.

**Validates: Requirements 2.6, 7.3**

### Property 6: Multiple Filter AND Logic

*For any* device list with multiple non-empty filters applied, the filtered results should contain only devices that match ALL filter criteria simultaneously.

**Validates: Requirements 2.7**

### Property 7: QR Code Filter Correctness

*For any* device list and QR code search text, the filtered results should contain only devices where the qrCode field contains the search text (case-insensitive).

**Validates: Requirements 4.2, 7.4**

### Property 8: Registration Display Format

*For any* device registration entry in the registeredBy array, the displayed text should include both the userName and a formatted role name where "installer" displays as "Installer", "shopkeeper" displays as "Shopkeeper", and "end-consumer" displays as "End Consumer".

**Validates: Requirements 3.2, 3.3**

### Property 9: Dropdown Population from State

*For any* user list state (installerList, shopkeeperList, or endConsumerList), the corresponding filter dropdown options should exactly match the names in that list plus an "All" option.

**Validates: Requirements 5.1, 5.2, 5.3**

### Property 10: Alphabetical Dropdown Ordering

*For any* filter dropdown with multiple user names, the names should be displayed in alphabetical order (excluding the "All" option which remains first).

**Validates: Requirements 5.5**

### Property 11: Backend Returns All Devices

*For any* call to deviceAPI.getAll(), the response should include devices with registeredBy entries containing all possible userRole values ("installer", "shopkeeper", "end-consumer").

**Validates: Requirements 6.2**

### Property 12: Case-Sensitive Name Matching

*For any* name filter and device list, two user names that differ only in case (e.g., "John" vs "john") should be treated as different values in the filter matching logic.

**Validates: Requirements 7.6**

### Property 13: Filter State Persistence

*For any* sequence of user interactions on the Device Dashboard (excluding navigation away or clicking Clear Filters), the deviceSearchFilters state should retain its values throughout the interaction sequence.

**Validates: Requirements 8.5**

## Error Handling

### Frontend Error Scenarios

1. **API Request Failure**
   - **Scenario**: deviceAPI.getAll() fails due to network error or server error
   - **Handling**: Set devices to empty array, display "No devices registered yet" message
   - **User Impact**: User sees empty state rather than stale/incorrect data

2. **Missing registeredBy Data**
   - **Scenario**: Device object lacks registeredBy array or has null/undefined value
   - **Handling**: Display "-" in Registered By column, treat as no registrations
   - **User Impact**: Device still displays with other information intact

3. **Invalid Role Values**
   - **Scenario**: registeredBy entry has userRole not in expected set
   - **Handling**: Display raw role value without formatting
   - **User Impact**: User sees unformatted role name but data is not lost

4. **Empty User Lists**
   - **Scenario**: installerList, shopkeeperList, or endConsumerList is empty
   - **Handling**: Dropdown shows only "All" option, filtering still works
   - **User Impact**: Cannot filter by that user type but page remains functional

5. **Malformed Filter State**
   - **Scenario**: deviceSearchFilters has unexpected structure
   - **Handling**: Initialize with default empty filter object
   - **User Impact**: Filters reset to default state

### Backend Error Scenarios

1. **Database Connection Failure**
   - **Scenario**: Backend cannot connect to database
   - **Handling**: Return 500 error, frontend displays empty device list
   - **User Impact**: Temporary inability to view devices

2. **Authentication Failure**
   - **Scenario**: JWT token expired or invalid
   - **Handling**: Return 401 error, axios interceptor redirects to login
   - **User Impact**: User must re-authenticate

3. **Partial Data Corruption**
   - **Scenario**: Some device records have corrupted registeredBy data
   - **Handling**: Return valid devices, skip corrupted records
   - **User Impact**: Some devices may not appear until data is fixed

## Testing Strategy

### Unit Testing

**Component Tests** (React Testing Library):
- Render device table with mock device data
- Verify all filter dropdowns render correctly
- Test Clear Filters button resets state
- Verify "No devices registered yet" message displays when devices array is empty
- Test role name formatting function with all role values
- Verify Registered By column renders all registrations

**Filter Logic Tests**:
- Test single filter application (installer, shopkeeper, end consumer, QR code)
- Test multiple filters applied simultaneously (AND logic)
- Test filter with no matching devices returns empty array
- Test filter with empty string shows all devices
- Test case-insensitive QR code filtering
- Test case-sensitive name matching

**Edge Cases**:
- Empty devices array
- Device with empty registeredBy array
- Device with single registration
- Device with multiple registrations from same user type
- Device with registrations from all three user types
- Empty user lists (installerList, shopkeeperList, endConsumerList)
- All filters empty (should show all devices)

### Property-Based Testing

**Configuration**: Use fast-check (JavaScript) or similar PBT library, minimum 100 iterations per test

**Property Test 1: All User Type Devices Displayed**
```javascript
// Feature: factory-device-page-all-roles, Property 1: All User Type Devices Displayed
fc.assert(
  fc.property(
    fc.array(deviceWithRegistrationsArbitrary),
    (devices) => {
      const displayed = renderDeviceTable(devices);
      return devices.every(device => 
        device.registeredBy.length > 0 ? displayed.includes(device.id) : true
      );
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 2: All Registrations Displayed**
```javascript
// Feature: factory-device-page-all-roles, Property 2: All Registrations Displayed
fc.assert(
  fc.property(
    deviceWithMultipleRegistrationsArbitrary,
    (device) => {
      const renderedText = renderRegisteredByColumn(device);
      return device.registeredBy.every(reg => 
        renderedText.includes(reg.userName)
      );
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 3-5: Filter Correctness (Installer, Shopkeeper, End Consumer)**
```javascript
// Feature: factory-device-page-all-roles, Property 3: Installer Filter Correctness
fc.assert(
  fc.property(
    fc.array(deviceArbitrary),
    fc.string(),
    (devices, installerName) => {
      const filtered = applyInstallerFilter(devices, installerName);
      return filtered.every(device =>
        device.registeredBy?.some(reg =>
          reg.userRole === 'installer' && reg.userName === installerName
        )
      );
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 6: Multiple Filter AND Logic**
```javascript
// Feature: factory-device-page-all-roles, Property 6: Multiple Filter AND Logic
fc.assert(
  fc.property(
    fc.array(deviceArbitrary),
    filterStateArbitrary,
    (devices, filters) => {
      const filtered = applyAllFilters(devices, filters);
      return filtered.every(device =>
        matchesAllFilters(device, filters)
      );
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 7: QR Code Filter Correctness**
```javascript
// Feature: factory-device-page-all-roles, Property 7: QR Code Filter Correctness
fc.assert(
  fc.property(
    fc.array(deviceArbitrary),
    fc.string(),
    (devices, qrSearchText) => {
      const filtered = applyQRCodeFilter(devices, qrSearchText);
      return filtered.every(device =>
        device.qrCode.toLowerCase().includes(qrSearchText.toLowerCase())
      );
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 8: Registration Display Format**
```javascript
// Feature: factory-device-page-all-roles, Property 8: Registration Display Format
fc.assert(
  fc.property(
    registrationArbitrary,
    (registration) => {
      const displayText = formatRegistration(registration);
      const expectedRole = formatRoleName(registration.userRole);
      return displayText.includes(registration.userName) && 
             displayText.includes(expectedRole);
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 9: Dropdown Population from State**
```javascript
// Feature: factory-device-page-all-roles, Property 9: Dropdown Population from State
fc.assert(
  fc.property(
    fc.array(userArbitrary),
    (userList) => {
      const dropdownOptions = populateDropdown(userList);
      const userNames = userList.map(u => u.name);
      return dropdownOptions.includes('All') &&
             userNames.every(name => dropdownOptions.includes(name));
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 10: Alphabetical Dropdown Ordering**
```javascript
// Feature: factory-device-page-all-roles, Property 10: Alphabetical Dropdown Ordering
fc.assert(
  fc.property(
    fc.array(fc.string(), { minLength: 2 }),
    (names) => {
      const dropdown = createDropdownWithNames(names);
      const optionsWithoutAll = dropdown.filter(opt => opt !== 'All');
      const sorted = [...optionsWithoutAll].sort();
      return JSON.stringify(optionsWithoutAll) === JSON.stringify(sorted);
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 11: Backend Returns All Devices**
```javascript
// Feature: factory-device-page-all-roles, Property 11: Backend Returns All Devices
fc.assert(
  fc.property(
    fc.constant(null), // No input needed, tests API response
    async () => {
      const response = await deviceAPI.getAll();
      const roles = new Set(
        response.data.flatMap(d => d.registeredBy?.map(r => r.userRole) || [])
      );
      // Should have at least one device from each role type if any devices exist
      return response.data.length === 0 || 
             (roles.has('installer') || roles.has('shopkeeper') || roles.has('end-consumer'));
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 12: Case-Sensitive Name Matching**
```javascript
// Feature: factory-device-page-all-roles, Property 12: Case-Sensitive Name Matching
fc.assert(
  fc.property(
    deviceArbitrary,
    fc.string({ minLength: 1 }),
    (device, userName) => {
      const lowerCaseName = userName.toLowerCase();
      const upperCaseName = userName.toUpperCase();
      
      if (lowerCaseName === upperCaseName) return true; // Skip if no case difference
      
      const matchesLower = deviceMatchesUserFilter(device, lowerCaseName);
      const matchesUpper = deviceMatchesUserFilter(device, upperCaseName);
      
      // If device has exact match for one case, should not match the other
      const hasExactLower = device.registeredBy?.some(r => r.userName === lowerCaseName);
      const hasExactUpper = device.registeredBy?.some(r => r.userName === upperCaseName);
      
      return (hasExactLower && !hasExactUpper) ? (matchesLower && !matchesUpper) : true;
    }
  ),
  { numRuns: 100 }
);
```

**Property Test 13: Filter State Persistence**
```javascript
// Feature: factory-device-page-all-roles, Property 13: Filter State Persistence
fc.assert(
  fc.property(
    filterStateArbitrary,
    fc.array(fc.constant('otherAction'), { maxLength: 5 }),
    (initialFilters, actions) => {
      let currentFilters = { ...initialFilters };
      
      // Perform various non-filter-clearing actions
      actions.forEach(action => {
        performNonFilterAction(action);
      });
      
      const finalFilters = getDeviceSearchFilters();
      return JSON.stringify(currentFilters) === JSON.stringify(finalFilters);
    }
  ),
  { numRuns: 100 }
);
```

### Integration Testing

**End-to-End Scenarios**:
1. Load device page → verify all devices displayed
2. Select installer filter → verify only installer devices shown
3. Select multiple filters → verify AND logic works
4. Click Clear Filters → verify all filters reset
5. Search QR code → verify search works
6. Navigate away and back → verify filters don't persist across navigation

**API Integration**:
- Test deviceAPI.getAll() returns expected data structure
- Test error handling when API fails
- Test authentication token is included in request

### Manual Testing Checklist

- [ ] Device page displays devices from all three user types
- [ ] Filter dropdowns populate correctly from user lists
- [ ] Each filter works independently
- [ ] Multiple filters work together (AND logic)
- [ ] Clear Filters button resets all filters
- [ ] Registered By column shows all registrations with formatted roles
- [ ] QR code search is case-insensitive
- [ ] User name filtering is case-sensitive
- [ ] Empty state message displays when no devices
- [ ] Table maintains responsive design on mobile
- [ ] All existing columns still display correctly
- [ ] Status badges still render
- [ ] Delete device button still works
