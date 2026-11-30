const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('../lib/db');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/projects — auth required (submit a project intake)
router.post('/', auth, (req, res) => {
    if (req.user.role === 'admin')
        return res.status(403).json({ message: 'Admins cannot submit projects' });

    const { title, description, problemStatement, techStack, teamSize, githubUrl, demoUrl, email, phone } = req.body;
    if (!title || !description || !problemStatement)
        return res.status(400).json({ message: 'Title, description, and problem statement are required' });
    if (!email || !phone)
        return res.status(400).json({ message: 'Email and phone number are required' });

    const projects = readData('projects');
    const newProject = {
        id: uuidv4(),
        title,
        description,
        problemStatement,
        techStack: techStack || '',
        teamSize: teamSize || 1,
        githubUrl: githubUrl || '',
        demoUrl: demoUrl || '',
        status: 'pending', // pending | under_review | approved | rejected
        submittedBy: req.user.id,
        submitterName: req.user.name,
        submitterEmail: email,
        submitterPhone: phone,
        adminNotes: '',
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    projects.push(newProject);
    writeData('projects', projects);
    res.status(201).json(newProject);
});

// GET /api/projects/mine — auth required (participant's own)
router.get('/mine', auth, (req, res) => {
    const projects = readData('projects');
    res.json(projects.filter((p) => p.submittedBy === req.user.id));
});

// GET /api/projects — admin only (all submissions)
router.get('/', auth, adminOnly, (req, res) => {
    const projects = readData('projects');
    res.json(projects);
});

// GET /api/projects/:id — auth required
router.get('/:id', auth, (req, res) => {
    const projects = readData('projects');
    const project = projects.find((p) => p.id === req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Participants can only see their own
    if (req.user.role !== 'admin' && project.submittedBy !== req.user.id)
        return res.status(403).json({ message: 'Access denied' });

    res.json(project);
});

// PUT /api/projects/:id/status — admin only
router.put('/:id/status', auth, adminOnly, (req, res) => {
    const { status, adminNotes } = req.body;
    const validStatuses = ['pending', 'under_review', 'approved', 'rejected'];
    if (!validStatuses.includes(status))
        return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });

    const projects = readData('projects');
    const idx = projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Project not found' });

    projects[idx].status = status;
    projects[idx].adminNotes = adminNotes || projects[idx].adminNotes;
    projects[idx].updatedAt = new Date().toISOString();
    writeData('projects', projects);
    res.json(projects[idx]);
});

// DELETE /api/projects/:id — admin only
router.delete('/:id', auth, adminOnly, (req, res) => {
    let projects = readData('projects');
    const exists = projects.find((p) => p.id === req.params.id);
    if (!exists) return res.status(404).json({ message: 'Project not found' });

    projects = projects.filter((p) => p.id !== req.params.id);
    writeData('projects', projects);
    res.json({ message: 'Project deleted' });
});

module.exports = router;
