# Design: Dispatch Date Persistence

## Overview

When a factory manager fills out the dispatch form in the factory dashboard, they select a dispatch date. This date is already captured in the React frontend state (`outstandingBatchData.dispatchDate`) and is sent to the backend via `dispatchAPI.create()`. However, the Spring Boot backend's `Order` entity does not have a `dispatchDate` column, so the value is silently dropped and never persisted to the SQL database.

The fix is minimal: add a `dispatchDate` field to the `Order` JPA entity so Hibernate creates the column and the value is stored when an order/dispatch record is saved.

Note: The Node.js backend (`DispatchRecord` model in `db.js`) already persists `dispatchDate` correctly. This feature targets the Spring Boot backend, which is the production-ready path.

## Architecture

The change follows the existing layered architecture with no new layers needed:

```
React Frontend (FactoryDashboard.jsx)
  └── dispatchAPI.create(batchItem)   [already sends dispatchDate]
        └── POST /api/orders  or  POST /api/dispatch
              └── OrderController.java
                    └── OrderRepository (JPA)
                          └── Order.java  ← ADD dispatchDate field here
                                └── orders table in H2/SQL
```

The frontend already sends `dispatchDate` as an ISO date string (e.g. `"2025-01-15"`). The backend just needs to accept and persist it.

## Components and Interfaces

### Modified: `Order.java` (JPA Entity)

Add a nullable `dispatchDate` field of type `LocalDate`. It is nullable because existing orders created before this feature won't have a dispatch date.

### Unchanged: `OrderController.java`

The controller already accepts the full `Order` object via `@RequestBody Order order`. Since `dispatchDate` will be a field on `Order`, it will be deserialized automatically by Jackson — no controller changes needed.

### Unchanged: Frontend (`FactoryDashboard.jsx`, `api.js`)

The frontend already populates and sends `dispatchDate`. No changes required.

### Unchanged: Node.js backend (`db.js`, `server.js`)

Already handles `dispatchDate` in `DispatchRecord`. No changes needed.

## Data Models

### Current `Order.java`

```java
@Entity
@Table(name = "orders")
@Data
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String orderId;
    private String shopkeeper;
    private Long batteryId;
    private String batteryName;
    private Integer quantity;
    private String status = "Pending";
    private Long amount;
    private LocalDate date = LocalDate.now();
    // dispatchDate is missing
}
```

### Updated `Order.java`

```java
@Entity
@Table(name = "orders")
@Data
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String orderId;
    private String shopkeeper;
    private Long batteryId;
    private String batteryName;
    private Integer quantity;
    private String status = "Pending";
    private Long amount;
    private LocalDate date = LocalDate.now();
    private LocalDate dispatchDate;   // NEW — nullable, persisted to dispatch_date column
}
```

Hibernate will automatically create a `dispatch_date` column (snake_case mapping of `dispatchDate`) in the `orders` table. The column is nullable so existing rows are unaffected.

### SQL column

| Column          | Type | Nullable | Notes                          |
|-----------------|------|----------|--------------------------------|
| `dispatch_date` | DATE | YES      | Set when dispatch form is saved |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Dispatch date round-trip persistence

*For any* valid ISO date string submitted as `dispatchDate` in a dispatch form payload, saving the order and then retrieving it from the database should return an order whose `dispatchDate` equals the originally submitted date.

**Validates: Requirements 1.1, 1.2**

### Property 2: Null dispatch date does not break existing orders

*For any* order created without a `dispatchDate` field in the request body, the order should be saved successfully and its `dispatchDate` should be null (not an error).

**Validates: Requirements 1.3**

## Error Handling

- If `dispatchDate` is omitted from the request, the field defaults to `null` — no error is thrown. This preserves backward compatibility with existing order creation flows (e.g. `AddOrderModal`).
- If an invalid date string is sent (e.g. `"not-a-date"`), Jackson's `LocalDate` deserialization will return a 400 Bad Request automatically — no extra handling needed.
- H2 and MySQL both support `DATE` columns natively; no special dialect configuration is required.

## Testing Strategy

### Unit Tests

- Verify that `Order` with a `dispatchDate` set serializes and deserializes correctly via Jackson.
- Verify that `Order` without a `dispatchDate` (null) saves without error.

### Property-Based Tests

Use a property-based testing library (e.g. **jqwik** for Java) with a minimum of 100 iterations per property.

**Property 1 — Dispatch date round-trip:**
```
// Feature: dispatch-date-persistence, Property 1: dispatch date round-trip persistence
@Property
void dispatchDateRoundTrip(@ForAll @DateRange(min="2020-01-01", max="2030-12-31") LocalDate date) {
    Order order = new Order();
    order.setDispatchDate(date);
    Order saved = orderRepository.save(order);
    Order fetched = orderRepository.findById(saved.getId()).orElseThrow();
    assertThat(fetched.getDispatchDate()).isEqualTo(date);
}
```

**Property 2 — Null dispatch date is safe:**
```
// Feature: dispatch-date-persistence, Property 2: null dispatch date does not break existing orders
@Property
void nullDispatchDateSavesSafely(@ForAll String shopkeeper, @ForAll @Positive int quantity) {
    Order order = buildValidOrder(shopkeeper, quantity); // no dispatchDate set
    Order saved = orderRepository.save(order);
    assertThat(saved.getDispatchDate()).isNull();
}
```
