const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const registrar = async (req, res) => {
    const { usuario, password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    await db.query(
        "INSERT INTO usuarios (usuario, password, rol) VALUES ($1, $2, 'usuario')",
        [usuario.trim(), hash]
    );
    res.status(201).json({ mensaje: 'Usuario registrado' });
};

const login = async (req, res) => {
    const { usuario, password } = req.body;
    const { rows } = await db.query('SELECT * FROM usuarios WHERE usuario = $1', [usuario.trim()]);
    const encontrado = rows[0];
    if (!encontrado || !(await bcrypt.compare(password, encontrado.password))) {
        return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
    }
    const token = jwt.sign(
        { id: encontrado.id, usuario: encontrado.usuario, rol: encontrado.rol },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES }
    );
    res.json({ token, usuario: encontrado.usuario, rol: encontrado.rol });
};

module.exports = { registrar, login };