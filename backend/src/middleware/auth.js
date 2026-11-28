const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    const encabezado = req.headers.authorization || '';
    const token = encabezado.startsWith('Bearer ') ? encabezado.split(' ')[1] : null;
    if (!token) return res.status(401).json({ mensaje: 'Token requerido' });
    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        res.status(401).json({ mensaje: 'Token inválido o expirado' });
    }
};

const permitir = (...roles) => (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
        return res.status(403).json({ mensaje: 'No tienes permiso para esta operación' });
    }
    next();
};

module.exports = { auth, permitir };