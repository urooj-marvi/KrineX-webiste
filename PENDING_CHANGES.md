# ✅ COMPLETED - Outstanding Batch Form Changes

## Status: ALL CHANGES IMPLEMENTED SUCCESSFULLY

## Requirements (COMPLETED):

1. **Replace "QR Printed" with two fields:**
   - "Total Manufactured QR" (total QR codes generated)
   - "Total Printed QR" (how many have been printed)

2. **Move Outstanding Batch Form:**
   - Currently: Separate modal
   - New location: Inside Dispatch modal, below "Load Data" button
   - Form should appear after clicking "Load Data"

## Changes Needed:

### 1. Update Outstanding Batch Form Fields

**Current fields:**
- Reference (dropdown)
- Date (auto-filled)
- Item Name (auto-filled)
- QR Printed (auto-filled) ← REPLACE THIS
- Item Sold (checkbox)

**New fields:**
- Reference (dropdown)
- Date (auto-filled)
- Item Name (auto-filled)
- Total Manufactured QR (auto-filled from inventory.qrCodes.length)
- Total Printed QR (auto-filled from inventory.printedQRCodes.length)
- Item Sold (checkbox)

### 2. Update Outstanding Batch Table Columns

**Current columns:**
- Franchise, Shopkeeper, Installer, End-Consumer
- Reference, Date, Item
- QR Printed ← REPLACE
- Sold, Edit, Actions

**New columns:**
- Franchise, Shopkeeper, Installer, End-Consumer
- Reference, Date, Item
- Total Manufactured QR
- Total Printed QR
- Sold, Edit, Actions

### 3. Move Form to Dispatch Modal

**Current structure:**
```
Dispatch Modal
  ├── User selection form (Franchise, Shopkeeper, etc.)
  └── Load Data button

Separate Outstanding Batch Modal
  └── Form with Reference, Date, Item, QR Printed, Sold
```

**New structure:**
```
Dispatch Modal
  ├── User selection form (Franchise, Shopkeeper, etc.)
  ├── Load Data button
  └── Outstanding Batch Form (appears after Load Data clicked)
      ├── Reference dropdown
      ├── Date (auto-filled)
      ├── Item Name (auto-filled)
      ├── Total Manufactured QR (auto-filled)
      ├── Total Printed QR (auto-filled)
      ├── Item Sold checkbox
      └── Save to Batch button
```

### 4. Update State Management

**Add new state:**
```javascript
const [showBatchForm, setShowBatchForm] = useState(false);
```

**Update outstandingBatchData:**
```javascript
const [outstandingBatchData, setOutstandingBatchData] = useState({
  reference: '',
  date: new Date().toISOString().split('T')[0],
  itemName: '',
  totalManufacturedQR: 0,  // NEW
  totalPrintedQR: 0,        // NEW
  sold: false
});
```

### 5. Update handleAddToCart Function

**Current behavior:**
- Opens separate Outstanding Batch Modal

**New behavior:**
- Shows batch form below Load Data button in same modal
- Sets showBatchForm = true

### 6. Update handleOutstandingReferenceChange

**Current:**
```javascript
const selectedInventory = inventoryList.find(inv => inv.refNumber === value);
setOutstandingBatchData({
  ...outstandingBatchData,
  reference: value,
  date: selectedInventory?.date || '',
  itemName: selectedInventory?.item || '',
  qrPrinted: selectedInventory?.printedQRCodes?.length || 0
});
```

**New:**
```javascript
const selectedInventory = inventoryList.find(inv => inv.refNumber === value);
setOutstandingBatchData({
  ...outstandingBatchData,
  reference: value,
  date: selectedInventory?.date || '',
  itemName: selectedInventory?.item || '',
  totalManufacturedQR: selectedInventory?.qrCodes?.length || 0,
  totalPrintedQR: selectedInventory?.printedQRCodes?.length || 0
});
```

## Implementation Steps:

1. Update outstandingBatchData state structure
2. Update handleOutstandingReferenceChange to populate new fields
3. Remove separate Outstanding Batch Modal
4. Add batch form inside Dispatch modal (conditionally shown)
5. Update handleAddToCart to show form instead of opening modal
6. Update Outstanding Batch table columns
7. Update dispatchCart items to include new fields
8. Test the complete flow

## Files to Modify:

- `react-landing-site/src/components/FactoryDashboard.jsx`
  - State declarations (lines ~60-90)
  - handleAddToCart function
  - handleOutstandingReferenceChange function
  - Dispatch Modal JSX (lines ~4650-4770)
  - Outstanding Batch table (lines ~2100-2200)
  - Remove Outstanding Batch Modal (lines ~4770-4900)
