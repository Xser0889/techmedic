const router = require('express').Router();
const c = require('../controllers/reparacionesController');
const { auth, permitir } = require('../middleware/auth');
const { validarReparacion } = require('../middleware/validar');

router.use(auth);
router.get('/tipo-cambio', c.tipoCambio);
router.get('/', c.listar);
router.post('/', validarReparacion, c.crear);
router.put('/:id', validarReparacion, c.actualizar);
router.delete('/:id', permitir('admin'), c.eliminar);

module.exports = router;