const express = require('express');
const mongoose = require('mongoose');
const messengerRoutes = require('./routes/messenger.routes');
const healthRoutes = require('./routes/health.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/webhook', messengerRoutes);
app.use('/api/health', healthRoutes);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cashsync')
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log(`MongoDB connection failed: ${err.message}`));

app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}/webhook`));
