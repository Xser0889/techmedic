import { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './components/Login';
import Reparaciones from './components/Reparaciones';

export default function App() {
  const [sesion, setSesion] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sesion')); } catch { return null; }
  });
  const navigate = useNavigate();

  const iniciar = (datos) => {
    const s = { usuario: datos.usuario, rol: datos.rol };
    localStorage.setItem('token', datos.token);
    localStorage.setItem('sesion', JSON.stringify(s));
    setSesion(s);
    navigate('/reparaciones');
  };

  const cerrar = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('sesion');
    setSesion(null);
    navigate('/login');
  };

  return (
    <Routes>
      <Route path="/login" element={sesion ? <Navigate to="/reparaciones" replace /> : <Login modo="login" onLogin={iniciar} />} />
      <Route path="/registro" element={sesion ? <Navigate to="/reparaciones" replace /> : <Login modo="registro" onLogin={iniciar} />} />
      <Route path="/reparaciones" element={sesion ? <Reparaciones sesion={sesion} onLogout={cerrar} /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to={sesion ? '/reparaciones' : '/login'} replace />} />
    </Routes>
  );
}