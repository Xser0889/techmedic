const noEncontrado = (req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' });
};

const manejarErrores = (err, req, res, next) => {
    console.error(err);
    if (err.code === '23505') return res.status(409).json({ mensaje: 'El usuario ya existe' });
    if (err.code === '22P02') return res.status(400).json({ mensaje: 'Identificador inválido' });
    res.status(err.status || 500).json({ mensaje: err.message || 'Error del servidor' });
};

module.exports = { noEncontrado, manejarErrores };