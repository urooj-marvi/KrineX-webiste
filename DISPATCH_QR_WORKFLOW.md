# Dispatch QR Workflow Implementation

## Overview
New workflow for dispatching inventory with QR code tracking and sold status management.

## Workflow Steps

### 1. Open Dispatch Modal
- User clicks "Dispatch" button in Sales Dashboard → Transaction section
- Dispatch modal opens

### 2. Select Users
- Select Franchise (optional)
- Select Shopkeeper (optional)
- Select Installer (optional)
- Select End Consumer (optional)
- At least one user must be selected

### 3. Load Batch (Button stays in modal footer)
- Click "Load Batch" button (stays in its position at bottom of modal)
- Outstanding Production form appears in modal body

### 4. Outstanding Production Form
**Fields:**
- **Reference** (dropdown): Select from inventory list
- **Date** (read-only): Auto-filled from selected inventory
- **Dispatch Date** (editable): Set the dispatch date
- **Item Name** (read-only): Auto-filled from selected inventory
- **Total Manufactured QR** (read-only): Total QR codes generated
- **Total Printed QR** (read-only): Total QR codes printed

**Buttons in form:**
- Cancel: Hides the form
- Load Data: Shows QR table below

### 5. Load QR Data
- After selecting reference and setting dispatch date
- Click "Load Data" button
- QR table appears below the form

### 6. QR Table
**Displays:**
- Column 1: QR Number (14-digit code)
- Column 2: Item Sold (checkbox)

**Features:**
- Shows only PRINTED QR codes from selected reference
- Each QR has a checkbox to mark as sold
- Clicking checkbox immediately updates database
- Sold status persists across sessions

### 7. Save Batch
- "Save Batch" button appears at bottom of QR table
- Click to save the batch to Outstanding Batch table
- Includes dispatch date and sold QR count

## UI Layout

```
┌─────────────────────────────────────────┐
│ Dispatch Modal                          │
├─────────────────────────────────────────┤
│ [User Selection Form]                   │
│   - Franchise                           │
│   - Shopkeeper                          │
│   - Installer                           │
│   - End Consumer                        │
├─────────────────────────────────────────┤
│ [Outstanding Production Form]           │  ← Appears after "Load Batch"
│   - Reference (dropdown)                │
│   - Date (read-only)                    │
│   - Dispatch Date (editable)            │
│   - Item Name (read-only)               │
│   - Total Manufactured QR (read-only)   │
│   - Total Printed QR (read-only)        │
│   [Cancel] [Load Data]                  │
├─────────────────────────────────────────┤
│ [QR Table]                              │  ← Appears after "Load Data"
│   QR Number          | Item Sold        │
│   12345678901234     | [✓]              │
│   98765432109876     | [ ]              │
│   ...                                   │
│                                         │
│                    [Save Batch] ────────┤  ← Appears at bottom of QR table
├─────────────────────────────────────────┤
│ [Cancel]              [Load Batch] ─────┤  ← Stays in footer
└─────────────────────────────────────────┘
```

## Outstanding Batch Table

**New Columns:**
1. Franchise
2. Shopkeeper
3. Installer
4. End-Consumer
5. Reference
6. Date
7. **Dispatch Date** (NEW - highlighted in green)
8. Item
9. Total Manufactured QR
10. Total Printed QR
11. **Sold QR Count** (NEW - highlighted in blue, shows count of checked QRs)
12. Sold
13. Edit
14. Actions

## Technical Implementation

### New State Variables
```javascript
const [showBatchForm, setShowBatchForm] = useState(false);
const [showQRTable, setShowQRTable] = useState(false);
const [qrTableData, setQRTableData] = useState([]);
const [selectedReferenceInventory, setSelectedReferenceInventory] = useState(null);
```

### New Functions

**handleLoadBatch()**
- Validates user selection
- Shows Outstanding Production form
- Resets form data
- "Load Batch" button stays in modal footer

**handleLoadQRData()**
- Validates reference selection
- Loads printed QR codes from selected inventory
- Displays QR table with sold status
- Shows alert if no printed QR codes found

**handleToggleQRSold(qrCode)**
- Toggles sold status for specific QR code
- Updates local state immediately
- Saves to backend via API
- Updates inventory list
- Reverts on error

**handleSaveBatch()**
- Validates reference and dispatch date
- Creates batch item with all data
- Includes soldQRCount (count of checked QRs)
- Adds to dispatchCart
- Resets and hides form and table

### Data Structure

**Inventory Object (with new field):**
```javascript
{
  uid: "01",
  refNumber: "REF-001",
  manufacturingType: "Type A",
  item: "Battery 12V",
  warehouse: "Warehouse 1",
  quantity: 100,
  date: "2024-02-27",
  qrCodes: ["12345678901234", ...],           // All generated QR codes
  printedQRCodes: ["12345678901234", ...],    // Printed QR codes
  soldQRCodes: ["12345678901234", ...],       // NEW: Sold QR codes
  qrGenerated: true
}
```

**Batch Item:**
```javascript
{
  franchise: "Franchise Name",
  shopkeeper: "Shopkeeper Name",
  installer: "Installer Name",
  endConsumer: "Consumer Name",
  reference: "REF-001",
  date: "2024-02-27",
  dispatchDate: "2024-02-28",                 // NEW: Dispatch date
  itemName: "Battery 12V",
  totalManufacturedQR: 100,
  totalPrintedQR: 50,
  soldQRCount: 10,                            // NEW: Count of sold QRs
  sold: false,
  id: 1234567890
}
```

## Backend Changes

### Updated Endpoint: PUT /api/inventory/:uid
**New field accepted:**
- `soldQRCodes`: Array of QR codes that have been sold

**Example Request:**
```json
{
  "uid": "01",
  "refNumber": "REF-001",
  "soldQRCodes": ["12345678901234", "98765432109876"]
}
```

## User Experience

### Visual Feedback
- "Load Batch" button stays in modal footer (doesn't move)
- Form appears smoothly in modal body
- QR table has scrollable area (max-height: 400px)
- "Save Batch" button appears at bottom of QR table
- Checkboxes are large (20x20px) for easy clicking
- Monospace font for QR codes for better readability
- Clean table layout with proper spacing

### Error Handling
- Alert if no user selected when clicking "Load Batch"
- Alert if no reference selected when clicking "Load Data"
- Alert if no dispatch date set when clicking "Save Batch"
- Alert if no printed QR codes found
- Alert on backend save failure
- Automatic state revert on error

### Data Persistence
- Sold status saved immediately to backend when checkbox clicked
- Status persists across page refreshes
- Batch data saved to Outstanding Batch table

## Testing Checklist

- [ ] Add inventory with quantity 100
- [ ] Generate 100 QR codes
- [ ] Print 50 QR codes (Generate PDF)
- [ ] Go to Sales Dashboard → Transaction
- [ ] Click Dispatch
- [ ] Verify "Load Batch" button is in modal footer
- [ ] Select at least one user (Franchise/Shopkeeper/Installer/End-Consumer)
- [ ] Click "Load Batch"
- [ ] Verify "Load Batch" button stays in footer
- [ ] Verify Outstanding Production form appears in modal body
- [ ] Select reference from dropdown
- [ ] Verify Date, Item Name, Total Manufactured QR (100), Total Printed QR (50) auto-fill
- [ ] Set Dispatch Date
- [ ] Click "Load Data"
- [ ] Verify QR table appears with 50 printed QR codes
- [ ] Click checkbox on 10 QR codes
- [ ] Verify checkboxes are checked
- [ ] Verify "Save Batch" button appears at bottom of QR table
- [ ] Click "Save Batch"
- [ ] Verify batch appears in Outstanding Batch table
- [ ] Verify Dispatch Date column shows correct date
- [ ] Verify Sold QR Count shows 10
- [ ] Refresh page and reopen dispatch modal
- [ ] Verify sold status persists

## Files Modified

1. **react-landing-site/src/components/FactoryDashboard.jsx**
   - Added new state variables
   - Added handleLoadBatch(), handleLoadQRData(), handleToggleQRSold(), handleSaveBatch()
   - Updated handleCloseDispatchModal()
   - Updated handleOutstandingReferenceChange()
   - "Load Batch" button stays in modal footer
   - Added Dispatch Date field
   - Added QR table UI with "Save Batch" button at bottom
   - Updated Outstanding Batch table columns

2. **react-landing-site/server/server.js**
   - Updated PUT /api/inventory/:uid endpoint
   - Added soldQRCodes field support

## Benefits

1. **Better UX**: "Load Batch" button stays in place, no jumping
2. **Clear workflow**: Form → Load Data → QR Table → Save Batch
3. **Real-time tracking**: Know exactly which QR codes have been sold
4. **Better inventory management**: Track sold vs unsold printed QR codes
5. **Audit trail**: Sold status and dispatch date persist in database
6. **User-friendly**: Simple checkbox interface
7. **Immediate feedback**: Updates save instantly

---

**Implementation Date:** February 27, 2026  
**Status:** ✅ Complete  
**Version:** 2.0
