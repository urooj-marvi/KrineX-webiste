# Bugfix Requirements Document

## Introduction

When a user registers or logs in with the Shopkeeper role, they are incorrectly redirected to the Installer dashboard instead of a dedicated Shopkeeper dashboard. This is caused by the `shopkeeper-dashboard` routing case in `App.jsx` rendering `<InstallerDashboard>` rather than a `<ShopkeeperDashboard>` component. The fix requires creating a `ShopkeeperDashboard` component and correcting the routing.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a user with role `shopkeeper` logs in THEN the system renders the `InstallerDashboard` component instead of a Shopkeeper-specific dashboard

1.2 WHEN a user with role `shopkeeper` is already authenticated and the app loads THEN the system navigates to `shopkeeper-dashboard` page but renders `InstallerDashboard`

### Expected Behavior (Correct)

2.1 WHEN a user with role `shopkeeper` logs in THEN the system SHALL render a `ShopkeeperDashboard` component appropriate for the Shopkeeper role

2.2 WHEN a user with role `shopkeeper` is already authenticated and the app loads THEN the system SHALL render the `ShopkeeperDashboard` component

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a user with role `installer` logs in THEN the system SHALL CONTINUE TO render the `InstallerDashboard` component

3.2 WHEN a user with role `factory-manager` logs in THEN the system SHALL CONTINUE TO render the `FactoryDashboard` component

3.3 WHEN a user with role `end-consumer` logs in THEN the system SHALL CONTINUE TO render the `EndUserDashboard` component

3.4 WHEN any authenticated user logs out THEN the system SHALL CONTINUE TO clear localStorage and navigate to the home page
