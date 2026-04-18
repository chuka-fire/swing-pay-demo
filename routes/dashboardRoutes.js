const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/authMiddleware');
const dashboardController = require('../controllers/dashboardController');

router.get('/dashboard', isAuthenticated, dashboardController.getDashboard);
router.post('/transfer', isAuthenticated, dashboardController.postTransfer);

module.exports = router;
