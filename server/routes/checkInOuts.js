const express = require('express');
const router = express.Router();
const CheckInOut = require('../models/CheckInOut');
const { auth } = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
    try {
        const transactions = await CheckInOut.find()
            .populate('asset_id', 'km_number description')
            .populate('user_id', 'name email')
            .populate('condition_at_checkout condition_at_return', 'name grade')
            .sort({ createdAt: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

const Asset = require('../models/Asset');
const Status = require('../models/Status');
const User = require('../models/User');

const { generateTransactionId } = require('../utils/idGenerator');

router.post('/', auth, async (req, res) => {
    const transactionData = {
        ...req.body,
        transaction_number: generateTransactionId('TRX')
    };
    const transaction = new CheckInOut(transactionData);
    try {
        const newTransaction = await transaction.save();

        // If this is a check-out, update the asset's status
        if (transaction.transaction_type === 'Check-Out') {
            const inUseStatus = await Status.findOne({ name: 'In Use' });
            if (inUseStatus) {
                const user = await User.findById(transaction.user_id);
                const userName = user ? user.name : 'Unknown';

                await Asset.findByIdAndUpdate(transaction.asset_id, {
                    current_status: inUseStatus._id,
                    current_user: userName,
                    custodian: userName
                });
            }
        }

        res.status(201).json(newTransaction);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const updatedTransaction = await CheckInOut.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedTransaction);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        await CheckInOut.findByIdAndDelete(req.params.id);
        res.json({ message: 'Check-In/Out transaction deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
