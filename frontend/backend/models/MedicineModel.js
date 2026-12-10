const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    batchNumber: { type: String, default: '' },
    type: { type: String, enum: ['tablet', 'syrup'], default: 'tablet' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0 },
    packagingType: { type: String, default: 'Box' },
    stripsPerBox: { type: Number, default: 10, min: 1 },
    tabletsPerStrip: { type: Number, default: 10, min: 1 },
    bottleSizeMl: { type: Number, default: 0, min: 0 },
    expiryDate: { type: String, required: true },
    image: { type: String, default: '/images/default.svg' }
});

module.exports = mongoose.model('Medicine', medicineSchema);
