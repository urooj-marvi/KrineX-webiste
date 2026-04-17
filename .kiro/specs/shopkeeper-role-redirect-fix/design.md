# Shopkeeper Role Redirect Fix - Bugfix Design

## Overview

When a user with the `shopkeeper` role logs in or is restored from localStorage on app load, `App.jsx` navigates to the `shopkeeper-dashboard` page state but renders `<InstallerDashboard>` instead of a dedicated shopkeeper component. The fix has two parts: create a `ShopkeeperDashboard` component modelled after the existing role-specific dashboards, and correct the `renderPage()` switch case in `App.jsx` to import and render it.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the bug — `user.role === 'shopkeeper'` causes `renderPage()` to return `<InstallerDashboard>` instead of `<ShopkeeperDashboard>`
- **Property (P)**: The desired behavior — when `isBugCondition` is true, `renderPage()` SHALL return a `ShopkeeperDashboard` component
- **Preservation**: All other role routing (`installer`, `factory-manager`, `end-consumer`) and the logout flow must remain completely unchanged by this fix
- **renderPage**: The switch statement in `react-landing-site/src/App.jsx` that maps `currentPage` state to a React component
- **handleLogin**: The callback in `App.jsx` that sets `currentPage` based on `user.role` after a successful login
- **ShopkeeperDashboard**: The missing component that must be created at `react-landing-site/src/components/ShopkeeperDashboard.jsx`

## Bug Details

### Bug Condition

The bug manifests when `renderPage()` evaluates the `'shopkeeper-dashboard'` case. The switch statement references `<ShopkeeperDashboard>` (which does not exist as an import) — in the actual running code this would either crash or, based on the bug report, the case falls through to render `<InstallerDashboard>`. The root issue is that no `ShopkeeperDashboard` component exists and the import is absent.

**Formal Specification:**
```
FUNCTION isBugCondition(user)
  INPUT: user object from localStorage or login response
  OUTPUT: boolean

  RETURN user.role === 'shopkeeper'
         AND currentPage === 'shopkeeper-dashboard'
         AND ShopkeeperDashboard component does NOT exist
END FUNCTION
```

### Examples

- **Login path**: Shopkeeper submits credentials → `handleLogin('shopkeeper', userData)` → `setCurrentPage('shopkeeper-dashboard')` → `renderPage()` hits `'shopkeeper-dashboard'` case → renders wrong dashboard (InstallerDashboard) instead of ShopkeeperDashboard
- **App load path**: Token + user with `role: 'shopkeeper'` in localStorage → `useEffect` sets `currentPage('shopkeeper-dashboard')` → same wrong render
- **Other roles (not buggy)**: `role: 'installer'` → `'installer-dashboard'` case → `<InstallerDashboard>` renders correctly
- **Edge case**: Shopkeeper user with valid JWT but missing `ShopkeeperDashboard` import → React throws ReferenceError or renders nothing

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- `role: 'installer'` login and app-load MUST continue to render `<InstallerDashboard>`
- `role: 'factory-manager'` login and app-load MUST continue to render `<FactoryDashboard>`
- `role: 'end-consumer'` login and app-load MUST continue to render `<EndUserDashboard>`
- `handleLogout` MUST continue to clear `token` and `user` from localStorage and set `currentPage` to `'home'`

**Scope:**
All inputs where `user.role !== 'shopkeeper'` must be completely unaffected. This includes:
- All non-shopkeeper role logins
- The logout flow
- The unauthenticated landing page render
- The login and register page renders

## Hypothesized Root Cause

Based on the bug description and code inspection:

1. **Missing Component**: `ShopkeeperDashboard.jsx` does not exist in `react-landing-site/src/components/`. The `renderPage()` switch references it but it was never created.

2. **Missing Import in App.jsx**: Even if the component existed, `App.jsx` does not import `ShopkeeperDashboard` — the import block only includes `FactoryDashboard`, `InstallerDashboard`, and `EndUserDashboard`.

3. **Switch Case Renders Wrong Component**: The `'shopkeeper-dashboard'` case in `renderPage()` currently renders `<InstallerDashboard>` (per the bug report), meaning the case was copy-pasted from the installer case and never updated.

4. **No Runtime Guard**: There is no fallback or error boundary that would surface this misconfiguration to developers during testing.

## Correctness Properties

Property 1: Bug Condition - Shopkeeper Role Renders ShopkeeperDashboard

_For any_ user object where `isBugCondition(user)` returns true (i.e., `user.role === 'shopkeeper'`), the fixed `renderPage()` function SHALL return a `<ShopkeeperDashboard>` component — not `<InstallerDashboard>` or any other dashboard component.

**Validates: Requirements 2.1, 2.2**

Property 2: Preservation - Non-Shopkeeper Role Routing Unchanged

_For any_ user object where `isBugCondition(user)` returns false (i.e., `user.role !== 'shopkeeper'`), the fixed `renderPage()` and `handleLogin()` functions SHALL produce exactly the same component output as the original code, preserving all existing role-to-dashboard mappings and the logout flow.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

## Fix Implementation

### Changes Required

Assuming our root cause analysis is correct:

**File 1**: `react-landing-site/src/components/ShopkeeperDashboard.jsx` *(create new)*

**Specific Changes**:
1. **Create ShopkeeperDashboard component**: Build a role-appropriate dashboard using the same structural pattern as `InstallerDashboard.jsx` and `EndUserDashboard.jsx` — nav bar, sidebar, main content area — all using shared `Dashboard.css` classes
2. **Shopkeeper-relevant tabs**: Include tabs appropriate for the shopkeeper role per the product domain (e.g., Orders, Inventory view, My Settings) using `orderAPI` and `shopkeeperAPI` from `services/api.js`
3. **User display**: Show `user.fullName` and role label "Shopkeeper" in the nav, matching the pattern of other dashboards
4. **Logout wiring**: Accept and call `onLogout` prop, identical to other dashboards

**File 2**: `react-landing-site/src/App.jsx` *(modify)*

**Specific Changes**:
1. **Add import**: Add `import ShopkeeperDashboard from './components/ShopkeeperDashboard'` alongside the other dashboard imports
2. **Fix switch case**: The `'shopkeeper-dashboard'` case in `renderPage()` already references `<ShopkeeperDashboard user={user} onLogout={handleLogout} />` — once the import exists and the component is created, this will resolve correctly. Verify the case does not still reference `InstallerDashboard`.

## Testing Strategy

### Validation Approach

Two-phase approach: first run exploratory tests against the unfixed code to confirm the root cause, then verify the fix satisfies Property 1 and Property 2.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples demonstrating the bug on unfixed code. Confirm that `renderPage()` returns `<InstallerDashboard>` (not `<ShopkeeperDashboard>`) for a shopkeeper user.

**Test Plan**: Mount `App` with a mocked shopkeeper user in localStorage and assert the rendered output. Run on unfixed code to observe the failure.

**Test Cases**:
1. **Login path test**: Call `handleLogin('shopkeeper', mockShopkeeperUser)` and assert `renderPage()` does NOT return `<InstallerDashboard>` (will fail on unfixed code)
2. **App load path test**: Set localStorage with `role: 'shopkeeper'`, mount `App`, assert rendered component is not `InstallerDashboard` (will fail on unfixed code)
3. **Component existence test**: Assert `ShopkeeperDashboard` can be imported without error (will fail on unfixed code — file does not exist)
4. **Edge case — no buttons/tabs**: Assert that a shopkeeper user sees shopkeeper-specific navigation items, not installer-specific ones (will fail on unfixed code)

**Expected Counterexamples**:
- `renderPage()` returns `<InstallerDashboard>` when `currentPage === 'shopkeeper-dashboard'`
- Possible causes: missing component file, missing import, copy-paste error in switch case

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed function produces the expected behavior.

**Pseudocode:**
```
FOR ALL user WHERE isBugCondition(user) DO
  result := renderPage_fixed(user)
  ASSERT result.type === ShopkeeperDashboard
  ASSERT result.props.user === user
  ASSERT result.props.onLogout === handleLogout
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed `renderPage()` produces the same result as the original.

**Pseudocode:**
```
FOR ALL user WHERE NOT isBugCondition(user) DO
  ASSERT renderPage_original(user) === renderPage_fixed(user)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many role/user combinations automatically
- It catches regressions across all non-shopkeeper roles in one sweep
- It provides strong guarantees that the switch statement changes didn't disturb other cases

**Test Plan**: Observe that installer/factory-manager/end-consumer routing works on unfixed code, then write property-based tests to verify the same after the fix.

**Test Cases**:
1. **Installer preservation**: For any user with `role: 'installer'`, assert `renderPage()` returns `<InstallerDashboard>`
2. **Factory-manager preservation**: For any user with `role: 'factory-manager'`, assert `renderPage()` returns `<FactoryDashboard>`
3. **End-consumer preservation**: For any user with `role: 'end-consumer'`, assert `renderPage()` returns `<EndUserDashboard>`
4. **Logout preservation**: Assert `handleLogout` clears localStorage and sets `currentPage` to `'home'` regardless of prior role

### Unit Tests

- Test that `ShopkeeperDashboard` renders without crashing given a valid `user` prop and `onLogout` callback
- Test that the nav bar displays "Shopkeeper" as the role label
- Test that `renderPage()` returns `<ShopkeeperDashboard>` when `currentPage === 'shopkeeper-dashboard'`
- Test edge case: `user` prop is null/undefined — component should not crash

### Property-Based Tests

- Generate random user objects with `role: 'shopkeeper'` and verify `renderPage()` always returns `ShopkeeperDashboard` (Property 1)
- Generate random user objects with roles in `['installer', 'factory-manager', 'end-consumer']` and verify `renderPage()` always returns the correct original dashboard (Property 2)
- Generate random user objects with any role and verify `handleLogin` always sets `currentPage` to the correct page key

### Integration Tests

- Full login flow: POST to `/api/auth/login` with shopkeeper credentials → assert `ShopkeeperDashboard` is rendered in the UI
- App reload flow: Set shopkeeper token in localStorage, reload app, assert `ShopkeeperDashboard` is rendered
- Role switching: Log in as installer, log out, log in as shopkeeper — assert correct dashboards render in sequence
