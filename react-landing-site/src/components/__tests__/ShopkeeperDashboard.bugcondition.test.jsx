/**
 * Bug Condition Exploration Test — Property 1
 *
 * Validates: Requirements 1.1, 1.2
 *
 * CRITICAL: This test MUST FAIL on unfixed code.
 * Failure confirms the bug exists:
 *   - `renderPage()` throws ReferenceError (ShopkeeperDashboard is not defined)
 *     OR renders <InstallerDashboard> when user.role === 'shopkeeper'
 *   - ShopkeeperDashboard.jsx does not exist yet
 *
 * When the fix is applied (Task 3), this test will PASS, confirming the bug is resolved.
 *
 * Bug Condition (C):
 *   user.role === 'shopkeeper'
 *   AND currentPage === 'shopkeeper-dashboard'
 *   AND ShopkeeperDashboard component does NOT exist
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// ─── Mock all API modules so no real HTTP calls are made ───────────────────
vi.mock('../../services/api', () => ({
  orderAPI: {
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
  shopkeeperAPI: {
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
  authAPI: {
    getProfile: vi.fn().mockResolvedValue({ data: {} }),
    updateProfile: vi.fn().mockResolvedValue({ data: {} }),
    changePassword: vi.fn().mockResolvedValue({ data: {} }),
  },
  batteryAPI: {
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
  dashboardAPI: {
    getStats: vi.fn().mockResolvedValue({ data: {} }),
  },
  inventoryAPI: {
    getAll: vi.fn().mockResolvedValue({ data: { inventoryList: [] } }),
  },
  deviceAPI: {
    getByUser: vi.fn().mockResolvedValue({ data: { devices: [] } }),
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
  dispatchAPI: {
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
  notificationAPI: {
    getByUser: vi.fn().mockResolvedValue({ data: { notifications: [] } }),
    create: vi.fn().mockResolvedValue({ data: {} }),
  },
  commissionAPI: {
    getSetup: vi.fn().mockResolvedValue({ data: [] }),
  },
  default: {},
}));

// ─── Mock html5-qrcode (used by InstallerDashboard) ───────────────────────
vi.mock('html5-qrcode', () => ({
  Html5Qrcode: vi.fn().mockImplementation(() => ({
    start: vi.fn(),
    stop: vi.fn(),
  })),
}));

// ─── Shopkeeper user fixture ───────────────────────────────────────────────
const mockShopkeeperUser = {
  id: 'user-shopkeeper-1',
  fullName: 'Test Shopkeeper',
  email: 'shopkeeper@test.com',
  role: 'shopkeeper',
};

// ─── localStorage helpers ──────────────────────────────────────────────────
function setShopkeeperInLocalStorage() {
  localStorage.setItem('token', 'mock-jwt-token');
  localStorage.setItem('user', JSON.stringify(mockShopkeeperUser));
}

function clearLocalStorage() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// ──────────────────────────────────────────────────────────────────────────
describe('Bug Condition: Shopkeeper role renders wrong dashboard', () => {
  beforeEach(() => {
    clearLocalStorage();
  });

  afterEach(() => {
    clearLocalStorage();
    vi.clearAllMocks();
  });

  /**
   * Property 1 — Bug Condition
   *
   * Validates: Requirements 1.1, 1.2
   *
   * On UNFIXED code this test FAILS because:
   *   - App.jsx has no import for ShopkeeperDashboard
   *   - The 'shopkeeper-dashboard' switch case references the undefined identifier
   *     ShopkeeperDashboard, causing a ReferenceError at render time
   *
   * After the fix this test PASSES because ShopkeeperDashboard is imported and
   * rendered correctly, so InstallerDashboard content is absent.
   */
  it('should NOT render InstallerDashboard content when user.role is shopkeeper (app-load path)', async () => {
    // Arrange: place a shopkeeper user in localStorage so App's useEffect
    // sets currentPage to 'shopkeeper-dashboard' on mount.
    setShopkeeperInLocalStorage();

    // Dynamically import App AFTER localStorage is set so the useEffect
    // reads the correct values on first render.
    const { default: App } = await import('../../App');

    // Act
    render(<App />);

    // Assert: InstallerDashboard renders a sidebar button labelled "Installer Menu"
    // and a user-role span with text "Installer". Neither should be present for a
    // shopkeeper user.
    const installerMenuHeading = screen.queryByText('Installer Menu');
    const installerRoleLabel = screen.queryByText('Installer');

    expect(installerMenuHeading).not.toBeInTheDocument();
    expect(installerRoleLabel).not.toBeInTheDocument();
  });

  /**
   * Assertion: ShopkeeperDashboard component file can be imported without error.
   *
   * Validates: Requirements 1.1, 1.2
   *
   * On UNFIXED code this test FAILS because the file does not exist.
   * After the fix this test PASSES.
   */
  it('should be able to import ShopkeeperDashboard without error', async () => {
    // This dynamic import will throw on unfixed code because the file does not exist.
    await expect(
      import('../../components/ShopkeeperDashboard')
    ).resolves.toBeDefined();
  });
});
