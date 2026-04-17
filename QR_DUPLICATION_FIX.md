# QR Code Duplication Fix - Critical Bug

## Date: March 7, 2026

## Problem Description
When dispatching QR codes from the same reference to different parties (Franchise, then Shopkeeper), BOTH dispatch rows were showing the SAME QR codes instead of showing only the QR codes selected for each specific dispatch.

**Example from Screenshot:**
- First dispatch to Franchise: Selected 3 specific QR codes
- Second dispatch to Shopkeeper: Selected 4 different QR codes
- **BUG:** Both rows showed ALL 7 QR codes (or the same set of QR codes)

---

## Root Cause Analysis

### The Bug Flow:

1. **First Dispatch (Franchise):**
   ```
   - Load ref-01 → Shows all QR codes (unchecked)
   - User selects 3 QR codes → marked as sold: true
   - Save Batch → Saves these 3 QR codes to franchise dispatch
   - handleToggleQRSold updates inventory.soldQRCodes = [QR1, QR2, QR3]
   ```

2. **Second Dispatch (Shopkeeper):**
   ```
   - Load ref-01 again → handleLoadQRData runs
   - Line 1119: sold: selectedReferenceInventory.soldQRCodes?.includes(qrCode)
   - This PRE-CHECKS the 3 QR codes from first dispatch! ❌
   - User selects 4 different QR codes (now 7 total are checked)
   - Save Batch → Saves ALL 7 checked QR codes ❌
   ```

### The Core Issues:

1. **Pre-checking based on `soldQRCodes`:**
   ```javascript
   // OLD CODE (BUGGY)
   const qrData = printedQRs.map(qrCode => ({
     qrCode: qrCode,
     sold: selectedReferenceInventory.soldQRCodes?.includes(qrCode) || false, // ❌ BUG!
     dispatched: dispatchedQRCodes.includes(qrCode)
   }));
   ```
   This caused QR codes from previous dispatches to be pre-selected.

2. **Persisting `sold` status to backend:**
   The `handleToggleQRSold` function was updating `inventory.soldQRCodes` in the backend, which persisted the selection across different dispatch sessions.

---

## Solution Implemented

### Fix 1: Remove Pre-checking Logic

Changed `handleLoadQRData` to NEVER pre-check QR codes:

```javascript
// NEW CODE (FIXED)
const qrData = printedQRs.map(qrCode => ({
  qrCode: qrCode,
  sold: false, // ✅ Always start unchecked - user must manually select
  dispatched: dispatchedQRCodes.includes(qrCode) // Only mark as dispatched
}));
```

**Why this works:**
- Each dispatch session starts fresh with NO pre-selected QR codes
- User must manually select which QR codes to dispatch
- Already dispatched QR codes are marked and disabled (can't be selected again)

### Fix 2: Simplified `handleToggleQRSold`

Removed backend persistence of "sold" status:

```javascript
// OLD CODE (BUGGY)
const handleToggleQRSold = async (qrCode) => {
  // Updates local state
  // Updates backend inventory.soldQRCodes ❌
  // Persists selection across sessions ❌
};

// NEW CODE (FIXED)
const handleToggleQRSold = (qrCode) => {
  // Only updates local state ✅
  // No backend persistence ✅
  // Selection is temporary for this dispatch session only ✅
  setQRTableData(prev => prev.map(item => 
    item.qrCode === qrCode ? { ...item, sold: !item.sold } : item
  ));
};
```

### Fix 3: Added Validation

Added check to prevent saving empty batches:

```javascript
if (soldQRs.length === 0) {
  alert('Please select at least one QR code to dispatch');
  return;
}
```

### Fix 4: Enhanced Logging

Added detailed console logs to track QR code selection:

```javascript
// When loading QR data
console.log('📋 Loaded QR data for reference:', outstandingBatchData.reference);
console.log('Total QR codes:', printedQRs.length);
console.log('Already dispatched:', qrData.filter(q => q.dispatched).length);
console.log('Available for selection:', qrData.filter(q => !q.dispatched).length);

// When saving batch
console.log('💾 Saving batch with QR codes:', soldQRs);
console.log('Total QR codes in this batch:', soldQRs.length);

// When toggling selection
console.log(`🔄 Toggled QR ${qrCode} selection`);
```

---

## How It Works Now

### Correct Flow:

1. **First Dispatch (Franchise):**
   ```
   - Load ref-01 → All QR codes shown, NONE pre-checked ✅
   - User selects 3 QR codes → Only these 3 marked as sold: true
   - Save Batch → Saves ONLY these 3 QR codes to franchise dispatch ✅
   - These 3 QR codes added to dispatchedQRCodes list ✅
   ```

2. **Second Dispatch (Shopkeeper):**
   ```
   - Load ref-01 again → All QR codes shown, NONE pre-checked ✅
   - The 3 previously dispatched QR codes are grayed out and disabled ✅
   - User selects 4 different QR codes → Only these 4 marked as sold: true
   - Save Batch → Saves ONLY these 4 QR codes to shopkeeper dispatch ✅
   - These 4 QR codes added to dispatchedQRCodes list ✅
   ```

3. **Result in Dispatch Dashboard:**
   ```
   Row 1 (Franchise):  QR1, QR2, QR3           ✅
   Row 2 (Shopkeeper): QR4, QR5, QR6, QR7      ✅
   ```

---

## Testing Instructions

### Test Scenario:

1. **Create Inventory with QR Codes:**
   - Create inventory item ref-01
   - Generate 10 QR codes
   - Print all 10 QR codes

2. **First Dispatch (Franchise):**
   - Go to Dispatch section
   - Click "Load Batch"
   - Select reference: ref-01
   - Click "Load Data"
   - ✅ Verify: All 10 QR codes shown, NONE are checked
   - Select 3 QR codes (e.g., QR1, QR2, QR3)
   - Enter Franchise name: "ABC Corp"
   - Click "Save Batch"
   - ✅ Check console: Should show "Saving batch with QR codes: [QR1, QR2, QR3]"
   - ✅ Check alert: "Batch saved successfully! 3 QR code(s) dispatched."

3. **Second Dispatch (Shopkeeper):**
   - Click "Load Batch" again
   - Select reference: ref-01
   - Click "Load Data"
   - ✅ Verify: All 10 QR codes shown
   - ✅ Verify: QR1, QR2, QR3 are grayed out with "DISPATCHED" badge and disabled
   - ✅ Verify: NONE of the available QR codes are pre-checked
   - Select 4 different QR codes (e.g., QR4, QR5, QR6, QR7)
   - Enter Shopkeeper name: "XYZ Store"
   - Click "Save Batch"
   - ✅ Check console: Should show "Saving batch with QR codes: [QR4, QR5, QR6, QR7]"
   - ✅ Check alert: "Batch saved successfully! 4 QR code(s) dispatched."

4. **Verify Dispatch Dashboard:**
   - Click "Dispatch Dashboard"
   - ✅ Check console: "Opening Dispatch Dashboard. Total dispatches: 2"
   - ✅ Verify Row 1: Franchise = "ABC Corp", QR Sold shows ONLY QR1, QR2, QR3
   - ✅ Verify Row 2: Shopkeeper = "XYZ Store", QR Sold shows ONLY QR4, QR5, QR6, QR7
   - ✅ Verify: NO duplicate QR codes between rows

5. **View QR Details:**
   - Click "View" on Franchise row
   - ✅ Left section: Shows QR1, QR2, QR3
   - ✅ Right section: Shows all 7 dispatched QR codes (3 green for franchise, 4 orange for shopkeeper)
   - Close modal
   - Click "View" on Shopkeeper row
   - ✅ Left section: Shows QR4, QR5, QR6, QR7
   - ✅ Right section: Shows all 7 dispatched QR codes (4 green for shopkeeper, 3 orange for franchise)

---

## Key Changes Summary

| Component | Old Behavior | New Behavior |
|-----------|-------------|--------------|
| **handleLoadQRData** | Pre-checked QR codes based on `soldQRCodes` | Always starts with NO pre-checked QR codes |
| **handleToggleQRSold** | Updated backend `inventory.soldQRCodes` | Only updates local state (temporary) |
| **QR Selection** | Persisted across dispatch sessions | Fresh selection for each dispatch |
| **Dispatched QR Codes** | Could be selected again | Grayed out and disabled |
| **Validation** | No check for empty selection | Alerts if no QR codes selected |
| **Logging** | Minimal logging | Detailed logs for debugging |

---

## Files Modified

1. `kr (1)/kr/react-landing-site/src/components/FactoryDashboard.jsx`
   - Modified `handleLoadQRData()` - Removed pre-checking logic
   - Simplified `handleToggleQRSold()` - Removed backend persistence
   - Enhanced `handleSaveBatch()` - Added validation and logging

---

## Impact

### Before Fix:
- ❌ Same QR codes appeared in multiple dispatch rows
- ❌ Impossible to track which QR codes went to which party
- ❌ Data integrity issues
- ❌ Confusion for users

### After Fix:
- ✅ Each dispatch row shows ONLY its own QR codes
- ✅ Clear tracking of QR code distribution
- ✅ Data integrity maintained
- ✅ User-friendly and predictable behavior

---

## Conclusion

This was a critical bug that caused data integrity issues in the dispatch system. The fix ensures that:

1. Each dispatch session starts fresh with no pre-selected QR codes
2. Users must manually select QR codes for each dispatch
3. Already dispatched QR codes cannot be selected again
4. Each dispatch row shows only the QR codes that were actually dispatched in that batch

**Status:** ✅ Fixed and Ready for Testing
