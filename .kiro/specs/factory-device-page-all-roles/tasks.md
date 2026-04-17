# Implementation Plan: Factory Device Page - All Roles

## Overview

This implementation enhances the Factory Manager's device page to display scanned devices from all user types (end consumers, shopkeepers, and installers). The work focuses on frontend modifications to FactoryDashboard.jsx, adding filter dropdowns, updating the filtering logic, and ensuring the "Registered By" column displays all registrations with formatted role names.

## Tasks

- [x] 1. Add filter UI components to Device Dashboard
  - Add three filter dropdowns (Installer, Shopkeeper, End Consumer) to the device page section
  - Populate dropdowns from existing state: installerList, shopkeeperList, endConsumerList
  - Include "All" option as default in each dropdown
  - Sort dropdown options alphabetically (excluding "All" which stays first)
  - Add "Clear Filters" button to reset all filters
  - _Requirements: 2.1, 2.2, 2.3, 2.8, 5.1, 5.2, 5.3, 5.5, 5.6_

- [ ] 2. Implement filter logic for device display
  - [x] 2.1 Create filtering function for devices array
    - Implement QR code filter (case-insensitive substring match)
    - Implement installer filter (check registeredBy array for userRole='installer')
    - Implement shopkeeper filter (check registeredBy array for userRole='shopkeeper')
    - Implement end consumer filter (check registeredBy array for userRole='end-consumer')
    - Apply AND logic when multiple filters are active
    - _Requirements: 2.4, 2.5, 2.6, 2.7, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

  - [ ] 2.2 Write property test for filter correctness
    - **Property 3: Installer Filter Correctness**
    - **Property 4: Shopkeeper Filter Correctness**
    - **Property 5: End Consumer Filter Correctness**
    - **Validates: Requirements 2.4, 2.5, 2.6, 7.1, 7.2, 7.3**

  - [ ] 2.3 Write property test for multiple filter AND logic
    - **Property 6: Multiple Filter AND Logic**
    - **Validates: Requirements 2.7**

  - [ ] 2.4 Write property test for QR code filter
    - **Property 7: QR Code Filter Correctness**
    - **Validates: Requirements 4.2, 7.4**

- [ ] 3. Update "Registered By" column rendering
  - [x] 3.1 Modify column to display all registrations from registeredBy array
    - Map through registeredBy array and display each registration
    - Show userName and formatted role name for each entry
    - Handle empty or missing registeredBy array (display "-")
    - _Requirements: 1.4, 3.1, 3.2, 3.5_

  - [x] 3.2 Create role name formatting function
    - Map "installer" → "Installer"
    - Map "shopkeeper" → "Shopkeeper"
    - Map "end-consumer" → "End Consumer"
    - Return raw value for unknown roles
    - _Requirements: 3.3_

  - [ ] 3.3 Write property test for registration display
    - **Property 2: All Registrations Displayed**
    - **Property 8: Registration Display Format**
    - **Validates: Requirements 1.4, 3.2, 3.3, 3.5**

- [ ] 4. Implement filter state management
  - [x] 4.1 Wire filter dropdowns to deviceSearchFilters state
    - Connect installer dropdown to deviceSearchFilters.installer
    - Connect shopkeeper dropdown to deviceSearchFilters.shopkeeper
    - Connect end consumer dropdown to deviceSearchFilters.endConsumer
    - Implement Clear Filters button to reset all filters to empty strings
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [ ] 4.2 Write property test for filter state persistence
    - **Property 13: Filter State Persistence**
    - **Validates: Requirements 8.5**

- [ ] 5. Verify backend returns all device types
  - [ ] 5.1 Test deviceAPI.getAll() endpoint
    - Verify endpoint returns devices with registeredBy arrays
    - Verify devices from all user roles are included
    - Check response structure matches design specification
    - If backend filtering exists, remove it to return all devices
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ] 5.2 Write property test for backend response
    - **Property 11: Backend Returns All Devices**
    - **Validates: Requirements 6.2**

- [ ] 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Verify existing functionality preserved
  - [ ] 7.1 Test all existing device table features
    - Verify all columns display correctly (Item Name, QR Code, Date Added, etc.)
    - Verify status badges render properly
    - Verify responsive design on mobile
    - Verify "No devices registered yet" message displays when devices array is empty
    - _Requirements: 4.1, 4.3, 4.4, 4.5_

  - [ ] 7.2 Write property test for device display
    - **Property 1: All User Type Devices Displayed**
    - **Validates: Requirements 1.1, 1.2, 1.3**

  - [ ] 7.3 Write property test for dropdown population
    - **Property 9: Dropdown Population from State**
    - **Property 10: Alphabetical Dropdown Ordering**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.5**

- [ ] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- The backend deviceAPI.getAll() may already return devices from all user types - verify before making changes
- All filtering is client-side in the React component
- Existing state variables (devices, installerList, shopkeeperList, endConsumerList, deviceSearchFilters) are already in place
- Property tests validate universal correctness properties from the design document
- Each task references specific requirements for traceability
