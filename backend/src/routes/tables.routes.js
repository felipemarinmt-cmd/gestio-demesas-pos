const express = require('express');
const router = express.Router();
const { getTables, getTableById, createTable, updateTableStatus } = require('../controllers/tables.controller');
const { verifyToken, isAdmin, isWaiterOrAdmin } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, getTables);
router.get('/:id', verifyToken, getTableById);
router.post('/', verifyToken, isAdmin, createTable);
router.put('/:id/status', verifyToken, isWaiterOrAdmin, updateTableStatus);

module.exports = router;
