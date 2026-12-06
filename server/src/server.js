const express = require('express');
const whatsappRoutes = require('./routes/whatsapp.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/webhook', whatsappRoutes);

app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}/webhook`));
