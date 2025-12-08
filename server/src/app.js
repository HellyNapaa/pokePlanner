// Entrada da aplicação Express
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const collectionRoutes = require('./routes/collection.routes');
const teamRoutes = require('./routes/team.routes');
const binderRoutes = require('./routes/binder.routes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use('/auth', authRoutes);
app.use('/collection', collectionRoutes);
app.use('/teams', teamRoutes);
app.use('/binders', binderRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
