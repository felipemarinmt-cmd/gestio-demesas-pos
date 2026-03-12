const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/auth.controller');
const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');

// Iniciar sesión
router.post('/login', login);

// Registrar nuevos empleados (solo admins pueden agregar nuevos usuarios)
router.post('/register', verifyToken, isAdmin, register);

module.exports = router;
