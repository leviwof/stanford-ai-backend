import { Router } from 'express';
import { insertEntry, getAllEntries } from '../database.js';

const router = Router();

// POST /api/submit-form/
router.post('/submit-form/', (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                error: 'All fields (name, email, message) are required'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        const entry = insertEntry(name, email, message);
        res.status(201).json({
            success: true,
            message: 'Form submitted successfully',
            data: entry
        });
    } catch (error) {
        console.error('Error submitting form:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/form-entries/
router.get('/form-entries/', (req, res) => {
    try {
        const entries = getAllEntries();
        res.json({
            success: true,
            count: entries.length,
            data: entries
        });
    } catch (error) {
        console.error('Error fetching entries:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;