const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    customerEmail: { type: String, required: true },
    medicineName: { type: String, required: true },
    batchNumber: { type: String, default: '' },
    unit: { type: String, default: 'Box' },
    quantity: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    phone: { type: String },
    address: { type: String },
    paymentMethod: { type: String, default: 'Cash on Delivery' },
    status: { type: String, default: 'Pending' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
