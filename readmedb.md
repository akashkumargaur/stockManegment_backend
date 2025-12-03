# Vehicle Assembly Factory System Documentation

## System Overview

This document explains the complete flow of our vehicle assembly factory management system, from user creation to final vehicle dispatch. The system is designed to track the entire lifecycle of vehicle assembly, inventory management, and quality control.

## 1. User Management

### User Creation
Users are the foundation of our system. Each user has specific roles that determine their access and responsibilities:

```typescript
enum UserRole {
  ADMIN            // System administrator
  WAREHOUSE_ADMIN  // Manages warehouse operations
  INWARDING       // Handles incoming materials
  STORE           // Manages storage and inventory
  PRODUCTION      // Oversees assembly
  PDI_LINE        // Pre-delivery inspection
  QUALITY_CONTROL // Quality assurance
}
```

### Key User Fields:
- `userId`: Unique identifier (auto-incrementing)
- `email`: For notifications and login
- `role`: Access level and responsibilities
- `contactNumber`: For emergency contact

## 2. Warehouse Setup

### Warehouse Creation
After users, warehouses are created to store materials and manage assembly:



### Zone Organization
Each warehouse is divided into zones for specific purposes:

```typescript
enum ZoneType {
  RECEIVING  // Incoming materials
  STORAGE    // Parts storage
  ASSEMBLY   // Vehicle assembly
  QC         // Quality control
  DISPATCH   // Ready vehicles
}
```

### Storage Structure:
Warehouse → Zones → Racks → Products

## 3. Inventory Management

### Product Types
First, define types of products/parts needed:
```typescript
model ProductType {
  name: String          // e.g., "Engine Block"
  category: String      // e.g., "Engine Components"
  minStockLevel: Int    // Minimum stock to maintain
  reorderPoint: Int     // When to reorder
}
```

### Inventory Process:
1. **Receiving**
   - Parts arrive at RECEIVING zone
   - Create Inventory record with:
     - `vendorName`
     - `lotNumber`
     - `billNumber`

2. **Storage**
   - Move parts to appropriate racks
   - Update Product status to STORE
   - Track rack locations

## 4. Vehicle Type Setup

### Define Vehicle Types
Before assembly can begin, define vehicle types:
```typescript
model VehicleType {
  name: String           // e.g., "SUV Model X"
  specifications: Json   // Technical specs
  requiredParts: VehicleTypePart[]
}
```

### Parts Requirements
For each vehicle type, specify required parts:
```typescript
model VehicleTypePart {
  quantityNeeded: Int    // Parts per vehicle
  assemblyOrder: Int     // Assembly sequence
  isOptional: Boolean    // Required vs optional
}
```

## 5. Vehicle Assembly Process

### 1. Assembly Initiation
```typescript
model Vehicle {
  chassisNumber: String     // Unique identifier
  status: VehicleStatus     // Track progress
  assemblyStarted: DateTime // Start timestamp
}
```

### 2. Assembly Stages
Track progress through stages:
```typescript
enum AssemblyStageStatus {
  NOT_STARTED
  IN_PROGRESS
  COMPLETED
  SKIPPED
  FAILED
  PENDING_QC
}
```

### 3. Parts Consumption
Record parts used in assembly:
```typescript
model ConsumedPart {
  vehicleId: String
  productId: String
  quantity: Int
  qualityStatus: QualityStatus
}
```

## 6. Quality Control

### Quality Checkpoints:
1. **Parts Reception**: Check incoming parts
2. **Assembly Quality**: Check each assembly stage
3. **Final Inspection**: Complete vehicle check

### Quality Statuses:
```typescript
enum QualityStatus {
  PENDING
  PASSED
  FAILED
  CONDITIONAL_PASS
}
```

## 7. System Flow Example

### Complete Process Flow:
1. **Initial Setup**
   ```text
   Create Admin User → Create Warehouse → Define Zones → Set Up Racks
   ```

2. **Inventory Setup**
   ```text
   Define Product Types → Receive Inventory → Store in Racks
   ```

3. **Vehicle Definition**
   ```text
   Create Vehicle Type → Define Required Parts → Set Assembly Sequence
   ```

4. **Assembly Process**
   ```text
   Start Vehicle → Move Through Stages → Consume Parts → Quality Checks
   ```

5. **Completion**
   ```text
   Final QC → Update Status → Move to Dispatch
   ```

## 8. Database Relationships

### Key Relationships:
- User → Warehouse (1:1)
- Warehouse → Zones (1:many)
- Zone → Racks (1:many)
- Product → ConsumedPart (1:many)
- Vehicle → AssemblyStages (1:many)

## 9. Status Tracking

### Vehicle Status Flow:
```text
NOT_STARTED → IN_PROGRESS → AWAITING_PARTS → PDI_PENDING → PDI_COMPLETED → COMPLETED
```

### Product Status Flow:
```text
INWARDING → STORE → PRODUCTION → PDI_LINE → COMPLETED
```

## 10. Best Practices

### Database Operations:
1. Always use transactions for related operations
2. Maintain proper indexes for frequent queries
3. Use status enums consistently

### Inventory Management:
1. Regular stock reconciliation
2. Maintain minimum stock levels
3. Track part consumption accurately

### Assembly Tracking:
1. Regular progress updates
2. Document quality issues
3. Track assembly time metrics

## 11. Common Queries

### Track Vehicle Progress:
```sql
SELECT v.chassisNumber, v.status, COUNT(vas.id) as completedStages
FROM Vehicle v
LEFT JOIN VehicleAssemblyStage vas ON v.id = vas.vehicleId
WHERE vas.status = 'COMPLETED'
GROUP BY v.id;
```

### Check Parts Inventory:
```sql
SELECT pt.name, SUM(p.quantity) as available
FROM Product p
JOIN ProductType pt ON p.productTypeId = pt.id
WHERE p.status = 'STORE'
GROUP BY pt.id;
```

## 12. Error Handling

### Common Scenarios:
1. Insufficient parts for assembly
2. Quality check failures
3. Assembly stage delays

### Resolution Process:
1. Document issue
2. Update status
3. Notify relevant personnel
4. Track resolution

## Conclusion

This system provides end-to-end tracking of vehicle assembly, from parts management to final vehicle completion. Regular monitoring of statuses and proper documentation ensures efficient factory operations.