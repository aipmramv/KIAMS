const express = require('express');
const router = express.Router();
const NotificationRule = require('../models/NotificationRule');
const { auth, admin } = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
    try {
        const notificationRules = await NotificationRule.find().sort({ name: 1 });
        res.json(notificationRules);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', auth, admin, async (req, res) => {
    const notificationRule = new NotificationRule(req.body);
    try {
        const newNotificationRule = await notificationRule.save();
        res.status(201).json(newNotificationRule);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', auth, admin, async (req, res) => {
    try {
        const updatedNotificationRule = await NotificationRule.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedNotificationRule);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', auth, admin, async (req, res) => {
    try {
        await NotificationRule.findByIdAndDelete(req.params.id);
        res.json({ message: 'Notification Rule deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
