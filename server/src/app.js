// The Express app: which address goes to which routes.
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const apiDoc = require('../openapi.json');
const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const healthRoutes = require('./routes/health.routes');
const messengerRoutes = require('./routes/messenger.routes');
const orderRoutes = require('./routes/order.routes');

const app = express();

app.use(express.json());
app.use('/webhook', messengerRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(apiDoc));

// Sends errors as JSON without showing server details
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  if (status >= 500) console.log(`${req.method} ${req.path} failed: ${err.message}`);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong. Try again' : 'The request is not valid' });
});

module.exports = app;
