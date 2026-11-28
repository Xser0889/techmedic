const router = require('express').Router();
const { registrar, login } = require('../controllers/authController');
const { validarCredenciales } = require('../middleware/validar');

router.post('/registro', validarCredenciales, registrar);
router.post('/login', validarCredenciales, login);

module.exports = router;