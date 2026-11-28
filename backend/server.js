require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const reparacionesRoutes = require('./src/routes/reparacionesRoutes');
const { noEncontrado, manejarErrores } = require('./src/middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/reparaciones', reparacionesRoutes);
app.use('/api', noEncontrado);

// Frontend compilado (producción)
const dist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(dist));
app.get(/^\/(?!api).*/, (req, res, next) => {
    res.sendFile(path.join(dist, 'index.html'), (err) => err && next());
});

app.use(noEncontrado);
app.use(manejarErrores);

async function iniciar() {
    await db.query(fs.readFileSync(path.join(__dirname, 'database', 'init.sql'), 'utf8'));
    const { ADMIN_USER, ADMIN_PASSWORD } = process.env;
    if (ADMIN_USER && ADMIN_PASSWORD) {
        const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
        await db.query(
        "INSERT INTO usuarios (usuario, password, rol) VALUES ($1, $2, 'admin') ON CONFLICT (usuario) DO NOTHING",
        [ADMIN_USER, hash]
        );
    }
    app.listen(process.env.PORT, () => console.log(`Servidor en http://localhost:${process.env.PORT}`));
}

if (require.main === module) {
    iniciar().catch((e) => { console.error(e); process.exit(1); });
}

module.exports = app;