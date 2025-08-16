const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();

// MongoDB connection
const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME;
let db;

// Security setup
const SECRET_KEY = process.env.JWT_SECRET_KEY || 'parking-management-secret-key-2024';
const ALGORITHM = 'HS256';
const ACCESS_TOKEN_EXPIRE_MINUTES = 1440; // 24 hours

// Middleware
app.use(express.json());
app.use(cors({
    origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : '*',
    credentials: true
}));

// Enums
const PaymentStatus = {
    PENDING: "pending",
    PAID: "paid",
    OVERDUE: "overdue",
    FAILED: "failed"
};

const PaymentMode = {
    CASH: "cash",
    CARD: "card",
    UPI: "upi",
    WALLET: "wallet"
};

// Utility functions
const hashPassword = async (password) => {
    return await bcrypt.hash(password, 10);
};

const verifyPassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
};

const createAccessToken = (data, expiresIn = '24h') => {
    return jwt.sign(data, SECRET_KEY, { expiresIn, algorithm: ALGORITHM });
};

const generateResidentId = () => {
    return `R${Math.floor(Math.random() * 900000) + 100000}`;
};

const generateBillNumber = () => {
    return `BILL${Math.floor(Math.random() * 900000) + 100000}`;
};

const generatePaymentId = () => {
    return `PAY${Math.floor(Math.random() * 900000) + 100000}`;
};

const generateReceiptNumber = () => {
    return `RCP${Math.floor(Math.random() * 900000) + 100000}`;
};

const generateTransactionId = () => {
    return `TXN${Math.floor(Math.random() * 9000000000) + 1000000000}`;
};

// Middleware for authentication
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ detail: 'No token provided' });
    }

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(401).json({ detail: 'Invalid authentication credentials' });
        }
        req.user = user;
        next();
    });
};

// Middleware for admin access
const requireAdmin = (req, res, next) => {
    if (req.user.user_type !== 'admin') {
        return res.status(403).json({ detail: 'Admin access required' });
    }
    next();
};

// Initialize database
const initializeDatabase = async () => {
    try {
        const client = new MongoClient(MONGO_URL);
        await client.connect();
        db = client.db(DB_NAME);
        console.log('Connected to MongoDB');
        
        await initializeParkingSlots();
        await initializeDefaultAdmin();
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};

// Initialize parking slots
const initializeParkingSlots = async () => {
    const existingSlots = await db.collection('parking_slots').countDocuments({});
    if (existingSlots === 0) {
        const slots = [];
        for (let i = 1; i <= 100; i++) {
            slots.push({
                id: uuidv4(),
                slot_number: i,
                status: 'available',
                vehicle_id: null,
                resident_id: null,
                assigned_at: null,
                parking_type: 'monthly'
            });
        }
        await db.collection('parking_slots').insertMany(slots);
        console.log('Initialized 100 parking slots');
    }
};

// Initialize default admin
const initializeDefaultAdmin = async () => {
    const existingAdmin = await db.collection('admins').findOne({ username: 'admin' });
    if (!existingAdmin) {
        const hashedPassword = await hashPassword('admin123');
        const admin = {
            id: uuidv4(),
            username: 'admin',
            password_hash: hashedPassword,
            created_at: new Date()
        };
        await db.collection('admins').insertOne(admin);
        console.log('Default admin created: username=admin, password=admin123');
    }
};

// Authentication Routes
app.post('/api/auth/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const admin = await db.collection('admins').findOne({ username });
        if (!admin || !(await verifyPassword(password, admin.password_hash))) {
            return res.status(401).json({ detail: 'Invalid credentials' });
        }

        const accessToken = createAccessToken({
            sub: admin.id,
            user_type: 'admin'
        });

        res.json({
            access_token: accessToken,
            token_type: 'bearer',
            user_type: 'admin',
            user_id: admin.id
        });
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.post('/api/auth/resident/login', async (req, res) => {
    try {
        const { resident_id, pin } = req.body;
        
        const resident = await db.collection('residents').findOne({ resident_id });
        if (!resident || resident.pin !== pin) {
            return res.status(401).json({ detail: 'Invalid resident ID or PIN' });
        }

        if (resident.approval_status !== 'approved') {
            return res.status(403).json({ detail: 'Account pending approval' });
        }

        const accessToken = createAccessToken({
            sub: resident.id,
            user_type: 'resident'
        });

        res.json({
            access_token: accessToken,
            token_type: 'bearer',
            user_type: 'resident',
            user_id: resident.id
        });
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.post('/api/auth/resident/signup', async (req, res) => {
    try {
        const { name, floor_no, door_no, contact, email, aadhar, pin } = req.body;

        // Generate unique resident ID
        let resident_id = generateResidentId();
        while (await db.collection('residents').findOne({ resident_id })) {
            resident_id = generateResidentId();
        }

        // Check if email or aadhar already exists
        const existingEmail = await db.collection('residents').findOne({ email });
        if (existingEmail) {
            return res.status(400).json({ detail: 'Email already registered' });
        }

        const existingAadhar = await db.collection('residents').findOne({ aadhar });
        if (existingAadhar) {
            return res.status(400).json({ detail: 'Aadhar already registered' });
        }

        const resident = {
            id: uuidv4(),
            resident_id,
            name,
            floor_no,
            door_no,
            contact,
            email,
            aadhar,
            pin,
            status: 'Current',
            approval_status: 'approved',
            created_at: new Date()
        };

        await db.collection('residents').insertOne(resident);

        res.json({
            message: 'Registration successful!',
            resident_id,
            status: 'approved'
        });
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

// Resident Management Routes
app.post('/api/residents', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { resident_id, name, floor_no, door_no, contact, email, aadhar, pin } = req.body;

        // Check if resident_id already exists
        const existing = await db.collection('residents').findOne({ resident_id });
        if (existing) {
            return res.status(400).json({ detail: 'Resident ID already exists' });
        }

        const resident = {
            id: uuidv4(),
            resident_id,
            name,
            floor_no,
            door_no,
            contact,
            email,
            aadhar,
            pin,
            status: 'Current',
            approval_status: 'approved',
            created_at: new Date()
        };

        await db.collection('residents').insertOne(resident);
        res.json(resident);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.get('/api/residents', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const residents = await db.collection('residents').find().toArray();
        res.json(residents);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.get('/api/residents/:resident_id', authenticateToken, async (req, res) => {
    try {
        const resident = await db.collection('residents').findOne({ 
            resident_id: req.params.resident_id 
        });
        if (!resident) {
            return res.status(404).json({ detail: 'Resident not found' });
        }
        res.json(resident);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

// Vehicle Management Routes
app.post('/api/vehicles', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { vehicle_number, vehicle_name, model, resident_id, vehicle_type, license_plate } = req.body; 

        // Verify resident exists
        const resident = await db.collection('residents').findOne({ resident_id });
        if (!resident) {
            return res.status(404).json({ detail: 'Resident not found' });
        }

        const vehicle = {
            id: uuidv4(),
            vehicle_number,
            vehicle_name,
            model,
            resident_id,
            vehicle_type: vehicle_type || 'car',
            license_plate: license_plate || vehicle_number,
            created_at: new Date()
        };

        await db.collection('vehicles').insertOne(vehicle);
        res.json(vehicle);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.get('/api/vehicles', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const vehicles = await db.collection('vehicles').find().toArray();
        res.json(vehicles);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.get('/api/vehicles/resident/:resident_id', authenticateToken, async (req, res) => {
    try {
        const vehicles = await db.collection('vehicles')
            .find({ resident_id: req.params.resident_id })
            .toArray();
        res.json(vehicles);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

// Parking Slot Management Routes
app.get('/api/parking-slots', authenticateToken, async (req, res) => {
    try {
        const slots = await db.collection('parking_slots')
            .find()
            .sort({ slot_number: 1 })
            .toArray();
        res.json(slots);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.post('/api/parking-slots/assign', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { slot_number, vehicle_id, parking_type = 'monthly' } = req.body;

        // Check if slot exists and is available
        const slot = await db.collection('parking_slots').findOne({ slot_number });
        if (!slot) {
            return res.status(404).json({ detail: 'Parking slot not found' });
        }
        if (slot.status === 'occupied') {
            return res.status(400).json({ detail: 'Parking slot is already occupied' });
        }

        // Check if vehicle exists
        const vehicle = await db.collection('vehicles').findOne({ id: vehicle_id });
        if (!vehicle) {
            return res.status(404).json({ detail: 'Vehicle not found' });
        }

        // Update slot with vehicle details
        await db.collection('parking_slots').updateOne(
            { slot_number },
            {
                $set: {
                    status: 'occupied',
                    vehicle_id,
                    resident_id: vehicle.resident_id,
                    vehicle_type: vehicle.vehicle_type,
                    license_plate: vehicle.license_plate,
                    vehicle_name: vehicle.vehicle_name,
                    assigned_at: new Date(),
                    parking_type
                }
            }
        );

        res.json({ message: `Slot ${slot_number} assigned successfully` });
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.post('/api/parking-slots/:slot_number/unassign', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const slot_number = parseInt(req.params.slot_number);

        const slot = await db.collection('parking_slots').findOne({ slot_number });
        if (!slot) {
            return res.status(404).json({ detail: 'Parking slot not found' });
        }

        await db.collection('parking_slots').updateOne(
            { slot_number },
            {
                $set: {
                    status: 'available',
                    vehicle_id: null,
                    resident_id: null,
                    assigned_at: null,
                    parking_type: 'monthly'
                }
            }
        );

        res.json({ message: `Slot ${slot_number} unassigned successfully` });
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

// Billing and Payment Routes
app.post('/api/bills', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { resident_id, month, amount, service_tax = 0 } = req.body;

        // Check if resident exists
        const resident = await db.collection('residents').findOne({ resident_id });
        if (!resident) {
            return res.status(404).json({ detail: 'Resident not found' });
        }

        // Check if bill already exists for this month
        const existingBill = await db.collection('bills').findOne({
            resident_id,
            month
        });
        if (existingBill) {
            return res.status(400).json({ detail: 'Bill already exists for this month' });
        }

        const totalAmount = amount + service_tax;
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);

        const bill = {
            id: uuidv4(),
            bill_number: generateBillNumber(),
            resident_id,
            month,
            amount,
            service_tax,
            total_amount: totalAmount,
            due_date: dueDate,
            status: PaymentStatus.PENDING,
            created_at: new Date()
        };

        await db.collection('bills').insertOne(bill);
        res.json(bill);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.get('/api/bills', authenticateToken, async (req, res) => {
    try {
        let bills;
        if (req.user.user_type === 'admin') {
            bills = await db.collection('bills').find().toArray();
        } else {
            // Resident can only see their own bills
            const resident = await db.collection('residents').findOne({ id: req.user.sub });
            if (!resident) {
                return res.status(404).json({ detail: 'Resident not found' });
            }
            bills = await db.collection('bills')
                .find({ resident_id: resident.resident_id })
                .toArray();
        }
        res.json(bills);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.get('/api/bills/resident/:resident_id', authenticateToken, async (req, res) => {
    try {
        const bills = await db.collection('bills')
            .find({ resident_id: req.params.resident_id })
            .toArray();
        res.json(bills);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.post('/api/payments/process', authenticateToken, async (req, res) => {
    // Only residents can make payments
    if (req.user.user_type !== 'resident') {
        return res.status(403).json({ detail: 'Only residents can make payments' });
    }
    
    try {
        const { bill_id, payment_mode } = req.body;

        // Get bill details
        const bill = await db.collection('bills').findOne({ id: bill_id });
        if (!bill) {
            return res.status(404).json({ detail: 'Bill not found' });
        }

        // Check if bill is already paid
        if (bill.status === PaymentStatus.PAID) {
            return res.status(400).json({ detail: 'Bill is already paid' });
        }

        // Simulate payment processing (Mock)
        const mockSuccess = Math.random() < 0.75; // 75% success rate

        const payment_id = generatePaymentId();
        const transaction_id = generateTransactionId();

        if (mockSuccess) {
            // Create payment record
            const payment = {
                id: uuidv4(),
                payment_id,
                bill_id,
                resident_id: bill.resident_id,
                amount: bill.total_amount,
                payment_mode,
                transaction_id,
                status: 'success',
                payment_date: new Date()
            };

            await db.collection('payments').insertOne(payment);

            // Update bill status
            await db.collection('bills').updateOne(
                { id: bill_id },
                { $set: { status: PaymentStatus.PAID } }
            );

            // Generate receipt
            const receipt = {
                id: uuidv4(),
                receipt_number: generateReceiptNumber(),
                payment_id,
                bill_id,
                resident_id: bill.resident_id,
                amount: bill.total_amount,
                payment_mode,
                generated_at: new Date()
            };

            await db.collection('receipts').insertOne(receipt);

            res.json({
                status: 'success',
                message: 'Payment processed successfully',
                payment_id,
                transaction_id,
                receipt_number: receipt.receipt_number,
                amount: bill.total_amount
            });
        } else {
            // Create failed payment record
            const payment = {
                id: uuidv4(),
                payment_id,
                bill_id,
                resident_id: bill.resident_id,
                amount: bill.total_amount,
                payment_mode,
                transaction_id,
                status: 'failed',
                payment_date: new Date()
            };

            await db.collection('payments').insertOne(payment);

            res.json({
                status: 'failed',
                message: 'Payment failed. Please try again.',
                payment_id,
                transaction_id
            });
        }
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.get('/api/payments', authenticateToken, async (req, res) => {
    try {
        let payments;
        if (req.user.user_type === 'admin') {
            payments = await db.collection('payments').find().toArray();
        } else {
            // Resident can only see their own payments
            const resident = await db.collection('residents').findOne({ id: req.user.sub });
            if (!resident) {
                return res.status(404).json({ detail: 'Resident not found' });
            }
            payments = await db.collection('payments')
                .find({ resident_id: resident.resident_id })
                .toArray();
        }
        res.json(payments);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.get('/api/receipts', authenticateToken, async (req, res) => {
    try {
        let receipts;
        if (req.user.user_type === 'admin') {
            receipts = await db.collection('receipts').find().toArray();
        } else {
            // Resident can only see their own receipts
            const resident = await db.collection('residents').findOne({ id: req.user.sub });
            if (!resident) {
                return res.status(404).json({ detail: 'Resident not found' });
            }
            receipts = await db.collection('receipts')
                .find({ resident_id: resident.resident_id })
                .toArray();
        }
        res.json(receipts);
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

app.post('/api/bills/generate-monthly', authenticateToken, requireAdmin, async (req, res) => {
    try {
        // Get current month
        const currentDate = new Date();
        const current_month = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

        // Get all current residents
        const residents = await db.collection('residents')
            .find({ status: 'Current' })
            .toArray();

        let bills_created = 0;
        for (const resident of residents) {
            // Check if bill already exists for this month
            const existingBill = await db.collection('bills').findOne({
                resident_id: resident.resident_id,
                month: current_month
            });

            if (!existingBill) {
                // Create bill (basic amount: 2000, service tax: 200)
                const base_amount = 2000.0;
                const service_tax = 200.0;
                const total_amount = base_amount + service_tax;

                const dueDate = new Date();
                dueDate.setDate(dueDate.getDate() + 30);

                const bill = {
                    id: uuidv4(),
                    bill_number: generateBillNumber(),
                    resident_id: resident.resident_id,
                    month: current_month,
                    amount: base_amount,
                    service_tax,
                    total_amount,
                    due_date: dueDate,
                    status: PaymentStatus.PENDING,
                    created_at: new Date()
                };

                await db.collection('bills').insertOne(bill);
                bills_created++;
            }
        }

        res.json({
            message: `Generated ${bills_created} monthly bills for ${current_month}`,
            month: current_month,
            bills_created
        });
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

// Dashboard Stats
app.get('/api/dashboard/stats', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const totalResidents = await db.collection('residents')
            .countDocuments({ status: 'Current' });
        
        const totalVehicles = await db.collection('vehicles').countDocuments({});
        
        const occupiedSlots = await db.collection('parking_slots')
            .countDocuments({ status: 'occupied' });
        
        const availableSlots = await db.collection('parking_slots')
            .countDocuments({ status: 'available' });

        // Payment stats
        const totalBills = await db.collection('bills').countDocuments({});
        const paidBills = await db.collection('bills')
            .countDocuments({ status: PaymentStatus.PAID });
        const pendingBills = await db.collection('bills')
            .countDocuments({ status: PaymentStatus.PENDING });

        // Revenue calculation
        const revenueResult = await db.collection('bills').aggregate([
            { $match: { status: PaymentStatus.PAID } },
            { $group: { _id: null, total_revenue: { $sum: '$total_amount' } } }
        ]).toArray();

        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total_revenue : 0;

        // Vehicle type breakdown
        const vehicleTypeStats = await db.collection('vehicles').aggregate([
            { $group: { _id: '$vehicle_type', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]).toArray();

        // Occupied slots by vehicle type
        const occupiedByType = await db.collection('parking_slots').aggregate([
            { $match: { status: 'occupied' } },
            { $group: { _id: '$vehicle_type', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]).toArray();

        // Most common vehicle type
        const mostCommonType = vehicleTypeStats.length > 0 ? vehicleTypeStats[0] : { _id: 'car', count: 0 };

        res.json({
            total_residents: totalResidents,
            total_vehicles: totalVehicles,
            occupied_slots: occupiedSlots,
            available_slots: availableSlots,
            occupancy_rate: parseFloat(((occupiedSlots / 100) * 100).toFixed(1)),
            total_bills: totalBills,
            paid_bills: paidBills,
            pending_bills: pendingBills,
            total_revenue: totalRevenue,
            vehicle_type_breakdown: vehicleTypeStats,
            occupied_by_type: occupiedByType,
            most_common_vehicle_type: mostCommonType._id,
            most_common_vehicle_count: mostCommonType.count
        });
    } catch (error) {
        res.status(500).json({ detail: 'Internal server error' });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ detail: 'Something went wrong!' });
});

// 404 handler (Express 5 compatible catch-all)
app.use((req, res) => {
    res.status(404).json({ detail: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 8000;

const startServer = async () => {
    await initializeDatabase();
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer().catch(console.error);

module.exports = app;