const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    customerEmail: { type: String, required: true },
    complaintText: { type: String, required: true },
    answer: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Complaint', complaintSchema);
