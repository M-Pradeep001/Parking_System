# 🏢 Parking System - Billing Guide

## Overview
This document explains the **real-world billing system** implemented in the ParkMate parking management system.

---

## 📋 Billing Structure

### 1. **Dynamic Pricing Model**

The system calculates bills based on THREE key factors:
- **Parking Type** (Monthly / Daily / Hourly)
- **Vehicle Type** (Two-wheeler / Car / SUV / Commercial)
- **Actual Parking Duration**

### 2. **Pricing Rates**

#### **MONTHLY PASS** (Fixed per month)
```
Two-wheeler:    ₹500/month
Car/SUV:        ₹2,500/month
Commercial:     ₹4,000/month
```

#### **DAILY PASS** (Per day charged)
```
Two-wheeler:    ₹50/day
Car/SUV:        ₹150/day
Commercial:     ₹250/day
```

#### **HOURLY PASS** (Per hour charged)
```
Two-wheeler:    ₹10/hour
Car/SUV:        ₹30/hour
Commercial:     ₹50/hour
```

### 3. **Additional Charges**

| Item | Amount | Notes |
|------|--------|-------|
| **Service Tax** | 5% of base amount | Applied on all bills |
| **Minimum Billing** | ₹100 | Applied only if parking slot is ASSIGNED |
| **Late Fees** | ₹200/day | Charged for overdue bills |

### 4. **Minimum Billing Policy**

**When Assigned:**
- If a resident has an **active parking slot assigned**, a **minimum bill of ₹100** applies
- If the calculated amount is less than ₹100, the minimum ₹100 is charged
- Service tax (5%) is calculated on the minimum amount

**When Removed/Unassigned:**
- Once a parking slot is **removed/unassigned** from a resident, minimum billing **does NOT apply**
- Regular pricing rules apply based on actual parking duration

**Example with Minimum Billing:**
```
Scenario: Hourly pass resident with car for 1 hour
Calculated Base: ₹30 (1 hour × ₹30/hr)
Service Tax:     ₹1.50 (5% of ₹30)
Total Calculated: ₹31.50

⚠️ MINIMUM BILLING APPLIES (slot is assigned)
Minimum Base:    ₹100
Adjusted Tax:    ₹5 (5% of ₹100)
Final Bill:      ₹105
```

---

## 💡 How Billing Works

### **Example 1: Monthly Pass - Car Owner**
```
Parking Type:   Monthly
Vehicle Type:   Car
Base Amount:    ₹2,500
Service Tax:    ₹2,500 × 5% = ₹125
Total Bill:     ₹2,625

Due Date:       30 days from creation
```

### **Example 2: Daily Pass - Two-wheeler**
```
Parking Type:   Daily
Vehicle Type:   Two-wheeler
Days Parked:    5 days
Base Amount:    ₹50 × 5 = ₹250
Service Tax:    ₹250 × 5% = ₹12.50
Total Bill:     ₹262.50
```

### **Example 3: With Late Payment**
```
Original Bill:  ₹2,625
Due Date:       March 15, 2026
Paid Date:      March 20, 2026
Days Overdue:   5 days
Late Fees:      ₹200 × 5 = ₹1,000
Total Due:      ₹3,625
```

---

## 🔄 Billing Workflow

### **Step 1: Parking Assignment**
- Resident gets assigned a parking slot
- Record: Parking Type, Vehicle Type, Assignment Date

### **Step 2: Bill Generation**
Admin triggers monthly bill generation:
1. System fetches all **active residents** with parking assignments
2. For each resident, retrieves:
   - Parking Type (Monthly/Daily/Hourly)
   - Vehicle Type (from assigned vehicle)
   - Assignment/Duration info
3. Calculates amount based on pricing rules
4. Creates bill with:
   - Base Amount (from rates)
   - Service Tax (5%)
   - Due Date (30 days from creation)
   - Status: PENDING

### **Step 3: Bill Display to Resident**
- Shows bill with breakdown
- **QR Code** generated for easy scanning
- Payment options shown if pending

### **Step 4: Payment Processing**
- Resident makes payment
- Bill status updates to PAID
- Payment recorded with transaction ID

---

## 📱 QR Code Bill Features

Each bill generates a QR code containing:
```json
{
  "bill_id": "unique-bill-uuid",
  "bill_number": "BILL123456",
  "amount": 2625,
  "resident_id": "R123456",
  "month": "2026-03",
  "due_date": "2026-04-15"
}
```

**Benefits:**
- ✅ Easy bill verification
- ✅ Quick payment reference
- ✅ Digital receipt tracking
- ✅ Contactless payment options

---

## 🛠️ API Endpoints

### **Get Billing Rates**
```
GET /api/billing/rates
```
Response includes all pricing structure and rates.

### **Create Manual Bill**
```
POST /api/bills
Content-Type: application/json

{
  "resident_id": "R123456",
  "month": "2026-03",
  "parking_type": "monthly",
  "vehicle_type": "car"
}
```

### **Generate Monthly Bills**
```
POST /api/bills/generate-monthly
```
Auto-generates bills for all active residents based on their parking type/vehicle.

### **Get Bills**
```
GET /api/bills/resident/{resident_id}
Authorization: Bearer {token}
```

---

## 🎯 Real-World Scenarios

### **Scenario 1: Monthly Resident (Car Owner)**
```
Resident: Raj Kumar
Vehicle: Hyundai i20 (Car)
Parking Type: Monthly Pass
Assigned: January 1, 2026

Bill Generated: February 1, 2026
- Base: ₹2,500
- Tax: ₹125
- Total: ₹2,625
- Due: March 3, 2026
```

### **Scenario 2: Visiting Guest (Two-wheeler, Daily)**
```
Guest: Priya Singh
Vehicle: Hero Splendor (Two-wheeler)
Parking Type: Daily Pass
Duration: 3 days (March 15-17, 2026)

Bill Generated: March 17, 2026
- Base: ₹50 × 3 = ₹150
- Tax: ₹7.50
- Total: ₹157.50
- Due: April 16, 2026
```

### **Scenario 3: Late Payment (Overdue Bill)**
```
Original Bill: March 15, 2026 - Amount: ₹2,625
Due Date: April 14, 2026
Paid: April 25, 2026 (11 days late)

Additional Late Fees: ₹200 × 11 = ₹2,200
Total Amount Paid: ₹4,825

Note: System calculates and shows late fees in bill detail
```

---

## 📊 Billing Reports

The system tracks:
- **Total Pending**: Sum of all pending bills
- **Total Paid**: Sum of all paid bills
- **Total Overdue**: Sum of all overdue bills with late fees
- **Resident Count**: How many residents billed
- **Collection Rate**: Paid / Total bills

---

## 🔐 Security Features

✅ **Token-Based Access**: Only authenticated residents see their bills
✅ **QR Verification**: Bills can be verified via QR code
✅ **Audit Trail**: All billing actions logged
✅ **Data Encryption**: Sensitive info stored safely

---

## 🚀 Future Enhancements

- [ ] Auto-payment setup (Monthly subscription)
- [ ] SMS/Email bill notifications
- [ ] Online payment gateway integration
- [ ] Invoice PDF generation
- [ ] Billing history analytics
- [ ] Dynamic pricing based on demand
- [ ] Loyalty rewards for timely payments

---

## 📝 Implementation Notes

### **Database Collections Used:**
- `residents` - Resident information
- `parking_slots` - Parking assignments
- `bills` - Bill records
- `payments` - Payment transactions

### **Key Calculations:**
```javascript
// Base Amount Calculation
if (parkingType === 'monthly') {
  baseAmount = BILLING_RATES.monthly[vehicleType];
} else if (parkingType === 'daily') {
  baseAmount = BILLING_RATES.daily[vehicleType] × daysParked;
} else if (parkingType === 'hourly') {
  baseAmount = BILLING_RATES.hourly[vehicleType] × hoursParked;
}

// Tax & Total
serviceTax = baseAmount × 0.05;
totalAmount = baseAmount + serviceTax + lateFees;
```

---

## 💻 Testing the Billing System

### **Test API Endpoint:**
```bash
curl -X GET http://localhost:8000/api/billing/rates
```

### **Test Bill Generation:**
```bash
curl -X POST http://localhost:8000/api/bills/generate-monthly \
  -H "Authorization: Bearer {admin-token}" \
  -H "Content-Type: application/json"
```

---

## ❓ FAQ

**Q: Can residents change their billing plan?**
A: Yes, they can request to switch from Monthly to Daily/Hourly through admin approval.

**Q: What happens to pending bills after 60 days?**
A: Late fees accumulate (₹200/day). Admin can suspend parking access.

**Q: Is the QR code mandatory for payment?**
A: No, it's optional for convenience. Bill number can also be used for manual reference.

**Q: Can bills be generated manually?**
A: Yes, admin can create custom bills using the `/api/bills` endpoint.

---

## 📞 Support

For issues or questions about billing:
- Contact: admin@parkmate.com
- Documentation: /api/billing/rates
- Logs: Check server console for billing errors

---

**Last Updated:** March 16, 2026
**Version:** 1.0
