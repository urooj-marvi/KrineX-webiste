# Implementation Plan

- [-] 1. Write bug condition exploration test
  - **Property 1: Bug Condition** - Shopkeeper Role Renders InstallerDashboard (Bug)
  - **CRITICAL**: This test MUST FAIL on unfixed code — failure confirms the bug exists
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior — it will validate the fix when it passes after implementation
  - **GOAL**: Surface counterexamples demonstrating that `renderPage()` returns `<InstallerDashboard>` for a shopkeeper user
  - **Scoped PBT Approach**: Scope the property to the concrete failing case — `user.role === 'shopkeeper'` with `currentPage === 'shopkeeper-dashboard'`
  - Test that `renderPage()` does NOT return `<InstallerDashboard>` when `user.role === 'shopkeeper'` (from Bug Condition in design: `isBugCondition(user)` where `user.role === 'shopkeeper'`)
  - Also assert `ShopkeeperDashboard` can be imported without error (file does not exist yet — import will fail)
  - Mount `App` with a mocked shopkeeper user in localStorage and assert the rendered component is not `InstallerDashboard`
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test FAILS (this is correct — it proves the bug exists)
  - Document counterexamples found (e.g., "`renderPage()` returns `<InstallerDashboard>` when `currentPage === 'shopkeeper-dashboard'`")
  - Mark task complete when test is written, run, and failure is documented
  - _Requirements: 1.1, 1.2_

- [~] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Non-Shopkeeper Role Routing Unchanged
  - **IMPORTANT**: Follow observation-first methodology
  - Observe: `renderPage()` with `role: 'installer'` returns `<InstallerDashboard>` on unfixed code
  - Observe: `renderPage()` with `role: 'factory-manager'` returns `<FactoryDashboard>` on unfixed code
  - Observe: `renderPage()` with `role: 'end-consumer'` returns `<EndUserDashboard>` on unfixed code
  - Observe: `handleLogout()` clears `token` and `user` from localStorage and sets `currentPage` to `'home'` on unfixed code
  - Write property-based tests: for all users where `user.role` is in `['installer', 'factory-manager', 'end-consumer']`, `renderPage()` returns the same component as before the fix (from Preservation Requirements in design)
  - Verify tests PASS on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [~] 3. Fix shopkeeper role redirect

  - [~] 3.1 Create ShopkeeperDashboard.jsx component
    - Create `react-landing-site/src/components/ShopkeeperDashboard.jsx` modelled after `InstallerDashboard.jsx`
    - Use the same structural pattern: nav bar, sidebar, main content area, all using shared `Dashboard.css` classes
    - Accept `user` and `onLogout` props identical to other dashboards
    - Display `user.fullName` and role label "Shopkeeper" in the nav bar (matching the pattern of other dashboards)
    - Wire `onLogout` prop to the logout button
    - Include shopkeeper-relevant sidebar tabs: Orders, Inventory View, My Settings
    - Use `orderAPI` and `shopkeeperAPI` from `services/api.js` for data fetching
    - _Bug_Condition: `isBugCondition(user)` where `user.role === 'shopkeeper'` AND `ShopkeeperDashboard` component does NOT exist_
    - _Expected_Behavior: `renderPage()` returns `<ShopkeeperDashboard user={user} onLogout={handleLogout} />` for all shopkeeper users_
    - _Preservation: Creating this file must not alter any existing component files_
    - _Requirements: 2.1, 2.2_

  - [~] 3.2 Fix App.jsx import and switch case
    - Add `import ShopkeeperDashboard from './components/ShopkeeperDashboard'` alongside the other dashboard imports in `react-landing-site/src/App.jsx`
    - Verify the `'shopkeeper-dashboard'` case in `renderPage()` renders `<ShopkeeperDashboard user={user} onLogout={handleLogout} />` and does NOT reference `InstallerDashboard`
    - No other cases in the switch statement should be modified
    - _Bug_Condition: `isBugCondition(user)` where `user.role === 'shopkeeper'` AND import is absent_
    - _Expected_Behavior: `renderPage()` returns `<ShopkeeperDashboard>` for `currentPage === 'shopkeeper-dashboard'`_
    - _Preservation: `installer-dashboard`, `factory-dashboard`, `end-consumer-dashboard` cases must remain exactly as they were_
    - _Requirements: 2.1, 2.2, 3.1, 3.2, 3.3_

  - [ ] 3.3 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - Shopkeeper Role Renders ShopkeeperDashboard
    - **IMPORTANT**: Re-run the SAME test from task 1 — do NOT write a new test
    - The test from task 1 encodes the expected behavior
    - When this test passes, it confirms `renderPage()` returns `<ShopkeeperDashboard>` for shopkeeper users
    - Run bug condition exploration test from step 1
    - **EXPECTED OUTCOME**: Test PASSES (confirms bug is fixed)
    - _Requirements: 2.1, 2.2_

  - [ ] 3.4 Verify preservation tests still pass
    - **Property 2: Preservation** - Non-Shopkeeper Role Routing Unchanged
    - **IMPORTANT**: Re-run the SAME tests from task 2 — do NOT write new tests
    - Run preservation property tests from step 2
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions in installer, factory-manager, end-consumer routing and logout flow)
    - Confirm all tests still pass after fix (no regressions)

- [ ] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
