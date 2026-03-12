const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: 'Acceso denegado. No hay token proporcionado.' });

  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Token inválido.' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Acceso prohibido. Se requiere rol de administrador.' });
  }
};

const isWaiterOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'waiter' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(403).json({ message: 'Acceso prohibido.' });
  }
};

module.exports = { verifyToken, isAdmin, isWaiterOrAdmin };
