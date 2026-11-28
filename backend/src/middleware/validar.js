const validarCredenciales = (req, res, next) => {
    const { usuario, password } = req.body;
    if (!usuario || !usuario.trim() || !password || password.length < 6) {
    return res.status(400).json({ mensaje: 'Usuario requerido y contraseña de mínimo 6 caracteres' });
    }
    next();
};

const validarReparacion = (req, res, next) => {
    const { nombre, completa, costo_usd } = req.body;
    if (typeof nombre !== 'string' || nombre.trim() === '' || nombre.length > 200) {
        return res.status(400).json({ mensaje: 'El dispositivo y la falla son obligatorios (máx. 200 caracteres)' });
    }
    if (completa !== undefined && typeof completa !== 'boolean') {
        return res.status(400).json({ mensaje: 'El campo completa debe ser booleano' });
    }
    if (costo_usd !== undefined && (typeof costo_usd !== 'number' || costo_usd < 0)) {
        return res.status(400).json({ mensaje: 'El costo debe ser un número mayor o igual a 0' });
    }
    next();
};

module.exports = { validarCredenciales, validarReparacion };