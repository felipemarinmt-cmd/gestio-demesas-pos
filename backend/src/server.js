require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Configuración de WebSockets (Socket.io)
const io = new Server(server, {
  cors: {
    origin: '*', // En producción restringir origen
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use((req, res, next) => {
  req.io = io;
  next();
});
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rutas de API
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/categories', require('./routes/categories.routes'));
app.use('/api/products', require('./routes/products.routes'));
app.use('/api/tables', require('./routes/tables.routes'));
app.use('/api/orders', require('./routes/orders.routes'));

// Ruta de health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API GestioDemesas funcionando correctamente.' });
});

// Eventos de WebSockets
io.on('connection', (socket) => {
  console.log(`Nuevo cliente conectado: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`Cliente desconectado: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Servidor de GestioDemesas inicializado en puerto ${PORT}`);
});
