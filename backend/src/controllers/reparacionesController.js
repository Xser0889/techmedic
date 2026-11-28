const db = require('../config/db');

const listar = async (req, res) => {
    const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);
    const limite = Math.min(Math.max(parseInt(req.query.limite) || 5, 1), 50);
    const buscar = (req.query.buscar || '').trim();
    const condiciones = [];
    const params = [];

    if (req.query.estado === 'pendiente') condiciones.push('completa = false');
    if (req.query.estado === 'reparada') condiciones.push('completa = true');
    if (buscar) {
        params.push(`%${buscar}%`);
        condiciones.push(`nombre ILIKE $${params.length}`);
    }
    const where = condiciones.length ? 'WHERE ' + condiciones.join(' AND ') : '';

    const conteo = await db.query(`SELECT COUNT(*) AS total FROM reparaciones ${where}`, params);
    const total = Number(conteo.rows[0].total);

    const { rows } = await db.query(
        `SELECT id, nombre, completa, costo_usd FROM reparaciones ${where}
        ORDER BY id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limite, (pagina - 1) * limite]
    );
    res.json({ datos: rows, total, pagina, paginas: Math.max(Math.ceil(total / limite), 1) });
};

const crear = async (req, res) => {
    const { nombre, costo_usd = 0 } = req.body;
    const { rows } = await db.query(
        'INSERT INTO reparaciones (nombre, costo_usd, creado_por) VALUES ($1, $2, $3) RETURNING *',
        [nombre.trim(), costo_usd, req.usuario.id]
    );
    res.status(201).json(rows[0]);
};

const actualizar = async (req, res) => {
    const { nombre, completa = false, costo_usd = 0 } = req.body;
    const { rows } = await db.query(
        'UPDATE reparaciones SET nombre = $1, completa = $2, costo_usd = $3 WHERE id = $4 RETURNING *',
        [nombre.trim(), completa, costo_usd, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ mensaje: 'Reparación no encontrada' });
    res.json(rows[0]);
};

const eliminar = async (req, res) => {
    const { rowCount } = await db.query('DELETE FROM reparaciones WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ mensaje: 'Reparación no encontrada' });
    res.json({ mensaje: 'Reparación eliminada' });
};

// API externa: tipo de cambio USD -> MXN
const tipoCambio = async (req, res) => {
    try {
        const r = await fetch(process.env.TIPO_CAMBIO_URL, { signal: AbortSignal.timeout(5000) });
        if (!r.ok) throw new Error('Respuesta inválida de la API externa');
        const datos = await r.json();
        const tasa = datos.rates && datos.rates.MXN;
        if (typeof tasa !== 'number') throw new Error('Datos inesperados de la API externa');
        res.json({ base: 'USD', moneda: 'MXN', tasa, fecha: datos.date });
    } catch (error) {
        res.status(502).json({ mensaje: 'No se pudo obtener el tipo de cambio' });
    }
};

module.exports = { listar, crear, actualizar, eliminar, tipoCambio };