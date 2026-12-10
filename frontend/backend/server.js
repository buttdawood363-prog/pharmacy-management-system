const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const UserModel = require('./models/UserModel');
const MedicineModel = require('./models/MedicineModel');
const OrderModel = require('./models/OrderModel');
const ComplaintModel = require('./models/ComplaintModel');
const dummyMedicines = require('./dummyMedicines');

const JWT_SECRET = process.env.JWT_SECRET || 'pharmasync_dev_secret';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pharmacy_system';
const BOX = 'Box';
const STRIP = 'Strip';
const BOTTLE = 'Bottle';
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const IMAGE_TYPES = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/webp': '.webp',
    'image/gif': '.gif'
};
const ORDER_STATUSES = ['Pending', 'Completed'];

const todayString = () => new Date().toISOString().split('T')[0];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.use(express.json());
app.use(cors());
app.use('/uploads', express.static(UPLOAD_DIR));

const seedDummyMedicines = async () => {
    const operations = dummyMedicines.map((med) => ({
        updateOne: {
            filter: { batchNumber: med.batchNumber },
            update: { $setOnInsert: med },
            upsert: true
        }
    }));
    const result = await MedicineModel.bulkWrite(operations);
    if (result.upsertedCount > 0) {
        console.log(`${result.upsertedCount} dummy medicines added`);
    }
};

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('Database connected');
        await seedDummyMedicines();
    })
    .catch((err) => console.log(err));

const auth = (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
        return res.status(401).send('Please login first');
    }
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch (error) {
        res.status(401).send('Session expired, please login again');
    }
};

const retailerOnly = (req, res, next) => {
    if (req.user.role !== 'retailer') {
        return res.status(403).send('Retailer access only');
    }
    next();
};

app.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || password.length < 8) {
            return res.status(400).send('Name, email and a password of at least 8 characters are required');
        }
        if (!['customer', 'retailer'].includes(role)) {
            return res.status(400).send('Invalid role');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await new UserModel({ name, email, password: hashedPassword, role }).save();
        res.status(201).send('User registered successfully');
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).send('This email is already registered');
        }
        res.status(400).send('Error while registering user: ' + error.message);
    }
});

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const finduser = await UserModel.findOne({ email: String(email || '').trim().toLowerCase() });

        if (!finduser) {
            return res.status(404).send('User not found');
        }

        const isMatch = await bcrypt.compare(String(password || ''), finduser.password);
        if (!isMatch) {
            return res.status(401).send('Invalid password');
        }

        const token = jwt.sign(
            { id: finduser._id, role: finduser.role, email: finduser.email },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.send({ message: 'User Login', token: token, role: finduser.role, email: finduser.email });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.get('/dummy_medicines', (req, res) => {
    res.send(dummyMedicines);
});

app.post('/upload_image', auth, retailerOnly, express.raw({ type: Object.keys(IMAGE_TYPES), limit: '2mb' }), async (req, res) => {
    const extension = IMAGE_TYPES[req.headers['content-type']];
    if (!extension || !Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res.status(400).send('Please choose a PNG, JPG, WEBP or GIF image');
    }

    const fileName = `${Date.now()}-${Math.round(Math.random() * 1000000)}${extension}`;
    try {
        await fs.promises.writeFile(path.join(UPLOAD_DIR, fileName), req.body);
        res.send({ path: `/uploads/${fileName}` });
    } catch (error) {
        res.status(500).send('Could not save the image');
    }
});

app.post('/add_medicine', auth, retailerOnly, async (req, res) => {
    const { name, batchNumber, type, price, quantity, expiryDate, stripsPerBox, tabletsPerStrip, bottleSizeMl, image } = req.body;
    try {
        const isSyrup = type === 'syrup';
        if (isSyrup && !(Number(bottleSizeMl) > 0)) {
            return res.status(400).send('Bottle size in ml is required for syrups');
        }

        const details = isSyrup
            ? { type: 'syrup', packagingType: BOTTLE, bottleSizeMl }
            : { type: 'tablet', packagingType: BOX, stripsPerBox, tabletsPerStrip };

        const newMed = new MedicineModel({
            name, batchNumber, price, quantity, expiryDate,
            ...details,
            image: image || undefined
        });
        await newMed.save();
        res.send('Medicine Added Successfully');
    } catch (error) {
        res.status(400).send('Error adding medicine: ' + error.message);
    }
});

app.get('/view_medicines', async (req, res) => {
    try {
        const data = await MedicineModel.find();
        res.send(data);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.post('/delete_medicine', auth, retailerOnly, async (req, res) => {
    try {
        const { id } = req.body;
        await MedicineModel.findByIdAndDelete(id);
        res.send('Medicine Removed');
    } catch (error) {
        res.status(400).send(error.message);
    }
});

app.post('/update_stock', auth, retailerOnly, async (req, res) => {
    try {
        const { id, quantityChange } = req.body;
        const change = Number(quantityChange);
        if (Number.isNaN(change)) {
            return res.status(400).send('Invalid stock change');
        }

        const medicine = await MedicineModel.findById(id);
        if (!medicine) {
            return res.status(404).send('Medicine not found');
        }

        medicine.quantity = Math.max(0, Number(medicine.quantity) + change);
        await medicine.save();
        res.send('Stock Updated Successfully');
    } catch (error) {
        res.status(400).send(error.message);
    }
});

app.post('/add_order', auth, async (req, res) => {
    try {
        const { medicineId, unit, quantity, phone, address, paymentMethod } = req.body;

        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty <= 0) {
            return res.status(400).send('Invalid quantity');
        }

        const medicine = await MedicineModel.findById(medicineId);
        if (!medicine) {
            return res.status(404).send('Medicine not found');
        }
        if (medicine.expiryDate < todayString()) {
            return res.status(400).send('This batch has expired');
        }

        const isSyrup = medicine.type === 'syrup';
        const allowedUnits = isSyrup ? [BOTTLE] : [BOX, STRIP];
        if (!allowedUnits.includes(unit)) {
            return res.status(400).send(isSyrup ? 'Syrups are sold per bottle' : 'Tablets are sold per box or strip');
        }

        const strips = medicine.stripsPerBox || 10;
        const isStrip = unit === STRIP;
        const boxesNeeded = isStrip ? qty / strips : qty;

        const updated = await MedicineModel.findOneAndUpdate(
            { _id: medicineId, quantity: { $gte: boxesNeeded - 0.0001 } },
            { $inc: { quantity: -boxesNeeded } }
        );
        if (!updated) {
            return res.status(400).send('Not enough stock available');
        }

        const unitPrice = isStrip ? Math.round((medicine.price / strips) * 100) / 100 : medicine.price;

        await new OrderModel({
            customerEmail: req.user.email,
            medicineName: medicine.name,
            batchNumber: medicine.batchNumber,
            unit: unit,
            quantity: qty,
            totalPrice: Math.round(unitPrice * qty * 100) / 100,
            phone: phone,
            address: address,
            paymentMethod: paymentMethod,
            status: 'Pending'
        }).save();

        res.send('Order Placed Successfully');
    } catch (error) {
        res.status(400).send(error.message);
    }
});

app.get('/view_orders', auth, async (req, res) => {
    try {
        const filter = req.user.role === 'retailer' ? {} : { customerEmail: req.user.email };
        const data = await OrderModel.find(filter).sort({ createdAt: -1 });
        res.send(data);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.post('/update_order_status', auth, retailerOnly, async (req, res) => {
    try {
        const { id, status } = req.body;
        if (!ORDER_STATUSES.includes(status)) {
            return res.status(400).send('Invalid status');
        }
        await OrderModel.findByIdAndUpdate(id, { status: status });
        res.send('Order Status Updated');
    } catch (error) {
        res.status(400).send(error.message);
    }
});

app.post('/add_complaint', auth, async (req, res) => {
    try {
        const { complaintText } = req.body;
        if (!complaintText || !complaintText.trim()) {
            return res.status(400).send('Complaint text is required');
        }
        await new ComplaintModel({ customerEmail: req.user.email, complaintText: complaintText.trim() }).save();
        res.send('Complaint Submitted');
    } catch (error) {
        res.status(400).send(error.message);
    }
});

app.get('/view_complaints', auth, async (req, res) => {
    try {
        const filter = req.user.role === 'retailer' ? {} : { customerEmail: req.user.email };
        const data = await ComplaintModel.find(filter).sort({ createdAt: -1 });
        res.send(data);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.post('/answer_complaint', auth, retailerOnly, async (req, res) => {
    try {
        const { id, answer } = req.body;
        await ComplaintModel.findByIdAndUpdate(id, { answer: answer });
        res.send('Answer Submitted');
    } catch (error) {
        res.status(400).send(error.message);
    }
});

app.use((err, req, res, next) => {
    if (err.status === 413) {
        return res.status(413).send('Image is too large, please keep it under 2MB');
    }
    res.status(err.status || 500).send(err.expose ? err.message : 'Something went wrong');
});

app.listen(5000, () => {
    console.log('Server is running on port 5000');
});
