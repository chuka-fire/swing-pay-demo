const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');

router.get('/admin', isAuthenticated, isAdmin, adminController.getAdminDashboard);
router.get('/admin/logs', isAuthenticated, isAdmin, adminController.getAuditLogs);
router.get('/admin/user/:id', isAuthenticated, isAdmin, adminController.getUserDetail);
router.post('/admin/credit-debit', isAuthenticated, isAdmin, adminController.postCreditDebit);

module.exports = router;
