const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cashsync')
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log(`MongoDB connection failed: ${err.message}`));

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}/webhook`);
  console.log(`API documentation on http://localhost:${PORT}/api-docs`);
});
