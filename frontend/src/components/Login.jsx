import { useState } from 'react';
import { Link } from 'react-router-dom';
import { peticion } from '../api';

export default function Login({ modo, onLogin }) {
    const esRegistro = modo === 'registro';
    const [usuario, setUsuario] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const enviar = async (e) => {
        e.preventDefault();
        setError('');
        try {
        const cuerpo = JSON.stringify({ usuario, password });
        if (esRegistro) await peticion('/auth/registro', { method: 'POST', body: cuerpo });
        const datos = await peticion('/auth/login', { method: 'POST', body: cuerpo });
        onLogin(datos);
        } catch (err) {
        setError(err.message);
        }
    };

    return (
        <div className="login-fondo">
        <form className="login-caja" onSubmit={enviar}>
            <h1><span className="marca-tech">Tech</span><span className="marca-medic">Medic</span></h1>
            <h2>{esRegistro ? 'Crear cuenta' : 'Iniciar sesión'}</h2>

            <label htmlFor="usuario">Usuario</label>
            <input id="usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" required />

            <label htmlFor="password">Contraseña</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={esRegistro ? 'new-password' : 'current-password'} minLength={6} required />

            <p className="mensaje-error" role="alert">{error}</p>
            <button type="submit">{esRegistro ? 'Registrarme' : 'Entrar'}</button>
            <p className="enlace-cambio">
            {esRegistro ? <Link to="/login">Ya tengo cuenta</Link> : <Link to="/registro">Crear una cuenta</Link>}
            </p>
        </form>
        </div>
    );
}