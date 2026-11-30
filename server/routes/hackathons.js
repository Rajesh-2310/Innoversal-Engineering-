const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('../lib/db');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/hackathons — public
router.get('/', (req, res) => {
    const hackathons = readData('hackathons');
    const registrations = readData('registrations');
    const result = hackathons.map((h) => ({
        ...h,
        registrantCount: registrations.filter((r) => r.hackathonId === h.id).length,
    }));
    res.json(result);
});

// GET /api/hackathons/my/registrations — auth required (participant's own)
// NOTE: must come BEFORE /:id to avoid "my" being treated as an id
router.get('/my/registrations', auth, (req, res) => {
    const registrations = readData('registrations');
    const myRegs = registrations.filter((r) => r.userId === req.user.id);
    const hackathons = readData('hackathons');
    const result = myRegs.map((r) => ({
        ...r,
        hackathon: hackathons.find((h) => h.id === r.hackathonId) || null,
    }));
    res.json(result);
});

// GET /api/hackathons/:id — public
router.get('/:id', (req, res) => {
    const hackathons = readData('hackathons');
    const hackathon = hackathons.find((h) => h.id === req.params.id);
    if (!hackathon) return res.status(404).json({ message: 'Hackathon not found' });

    const registrations = readData('registrations');
    res.json({
        ...hackathon,
        registrantCount: registrations.filter((r) => r.hackathonId === hackathon.id).length,
    });
});

// POST /api/hackathons — admin only
router.post('/', auth, adminOnly, (req, res) => {
    const { title, description, theme, startDate, endDate, venue, maxTeams, prizePool } = req.body;
    if (!title || !startDate || !endDate)
        return res.status(400).json({ message: 'Title, start date, and end date are required' });

    const hackathons = readData('hackathons');
    const newHackathon = {
        id: uuidv4(),
        title,
        description: description || '',
        theme: theme || '',
        startDate,
        endDate,
        venue: venue || 'Online',
        maxTeams: maxTeams || null,
        prizePool: prizePool || '',
        status: 'upcoming', // upcoming | ongoing | completed
        createdBy: req.user.id,
        createdAt: new Date().toISOString(),
    };
    hackathons.push(newHackathon);
    writeData('hackathons', hackathons);
    res.status(201).json(newHackathon);
});

// PUT /api/hackathons/:id — admin only
router.put('/:id', auth, adminOnly, (req, res) => {
    const hackathons = readData('hackathons');
    const idx = hackathons.findIndex((h) => h.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Hackathon not found' });

    hackathons[idx] = { ...hackathons[idx], ...req.body, id: hackathons[idx].id };
    writeData('hackathons', hackathons);
    res.json(hackathons[idx]);
});

// DELETE /api/hackathons/:id — admin only
router.delete('/:id', auth, adminOnly, (req, res) => {
    let hackathons = readData('hackathons');
    const exists = hackathons.find((h) => h.id === req.params.id);
    if (!exists) return res.status(404).json({ message: 'Hackathon not found' });

    hackathons = hackathons.filter((h) => h.id !== req.params.id);
    writeData('hackathons', hackathons);

    // Also remove registrations for this hackathon
    let registrations = readData('registrations');
    registrations = registrations.filter((r) => r.hackathonId !== req.params.id);
    writeData('registrations', registrations);

    res.json({ message: 'Hackathon deleted' });
});

// POST /api/hackathons/:id/register — auth required (participants only)
router.post('/:id/register', auth, (req, res) => {
    if (req.user.role === 'admin')
        return res.status(403).json({ message: 'Admins cannot register for hackathons' });

    const hackathons = readData('hackathons');
    const hackathon = hackathons.find((h) => h.id === req.params.id);
    if (!hackathon) return res.status(404).json({ message: 'Hackathon not found' });

    const registrations = readData('registrations');
    const alreadyRegistered = registrations.find(
        (r) => r.hackathonId === req.params.id && r.userId === req.user.id
    );
    if (alreadyRegistered)
        return res.status(400).json({ message: 'Already registered for this hackathon' });

    // Check max teams
    if (hackathon.maxTeams) {
        const count = registrations.filter((r) => r.hackathonId === req.params.id).length;
        if (count >= hackathon.maxTeams)
            return res.status(400).json({ message: 'Registration is full' });
    }

    const { teamName, email, phone, college, branch, year } = req.body;
    if (!email || !phone || !college || !branch || !year)
        return res.status(400).json({ message: 'Email, phone, college, branch, and year of study are required' });

    const newReg = {
        id: uuidv4(),
        hackathonId: req.params.id,
        userId: req.user.id,
        userName: req.user.name,
        userEmail: email,
        phone,
        college,
        branch,
        year,
        teamName: teamName || req.user.name,
        status: 'pending', // pending | approved | rejected
        adminNotes: '',
        registeredAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    registrations.push(newReg);
    writeData('registrations', registrations);
    res.status(201).json(newReg);
});

// GET /api/hackathons/:id/registrations — admin only
router.get('/:id/registrations', auth, adminOnly, (req, res) => {
    const hackathons = readData('hackathons');
    const hackathon = hackathons.find((h) => h.id === req.params.id);
    if (!hackathon) return res.status(404).json({ message: 'Hackathon not found' });

    const registrations = readData('registrations');
    const result = registrations.filter((r) => r.hackathonId === req.params.id);
    res.json(result);
});

// PUT /api/hackathons/:id/registrations/:regId/status — admin only
router.put('/:id/registrations/:regId/status', auth, adminOnly, (req, res) => {
    const { status, adminNotes } = req.body;
    const validStatuses = ['pending', 'approved', 'rejected'];
    if (!validStatuses.includes(status))
        return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });

    const registrations = readData('registrations');
    const idx = registrations.findIndex(
        (r) => r.hackathonId === req.params.id && r.id === req.params.regId
    );
    if (idx === -1) return res.status(404).json({ message: 'Registration not found' });

    registrations[idx].status = status;
    registrations[idx].adminNotes = adminNotes !== undefined ? adminNotes : registrations[idx].adminNotes;
    registrations[idx].updatedAt = new Date().toISOString();
    writeData('registrations', registrations);
    res.json(registrations[idx]);
});

module.exports = router;
