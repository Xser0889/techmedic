import { useCallback, useEffect, useState } from 'react';
import { peticion } from '../api';

export default function Reparaciones({ sesion, onLogout }) {
    const [datos, setDatos] = useState([]);
    const [pagina, setPagina] = useState(1);
    const [paginas, setPaginas] = useState(1);
    const [estado, setEstado] = useState('');
    const [buscar, setBuscar] = useState('');
    const [nombre, setNombre] = useState('');
    const [costo, setCosto] = useState('');
    const [tasa, setTasa] = useState(null);
    const [errorTasa, setErrorTasa] = useState('');
    const [error, setError] = useState('');

    const manejar = useCallback((e) => {
        if (e.status === 401) return onLogout();
        setError(e.message);
    }, [onLogout]);

    const cargar = useCallback(async () => {
        try {
        const params = new URLSearchParams({ pagina, limite: 5 });
        if (estado) params.set('estado', estado);
        if (buscar.trim()) params.set('buscar', buscar.trim());
        const r = await peticion('/reparaciones?' + params);
        setDatos(r.datos);
        setPaginas(r.paginas);
        if (pagina > r.paginas) setPagina(r.paginas);
        } catch (e) { manejar(e); }
    }, [pagina, estado, buscar, manejar]);

    useEffect(() => { cargar(); }, [cargar]);

    useEffect(() => {
        peticion('/reparaciones/tipo-cambio').then(setTasa).catch((e) => setErrorTasa(e.message));
    }, []);

    const agregar = async (e) => {
        e.preventDefault();
        if (nombre.trim() === '') return setError('Escribe el dispositivo y la falla a reparar.');
        try {
        await peticion('/reparaciones', {
            method: 'POST',
            body: JSON.stringify({ nombre, costo_usd: Number(costo) || 0 }),
        });
        setNombre(''); setCosto(''); setError('');
        await cargar();
        } catch (e) { manejar(e); }
    };

    const actualizar = async (r, cambios) => {
        try {
        await peticion(`/reparaciones/${r.id}`, {
            method: 'PUT',
            body: JSON.stringify({ nombre: r.nombre, completa: r.completa, costo_usd: Number(r.costo_usd), ...cambios }),
        });
        setError('');
        await cargar();
        } catch (e) { manejar(e); }
    };

    const editar = (r) => {
        const nuevo = prompt('Edita el dispositivo o la falla:', r.nombre);
        if (nuevo === null) return;
        if (nuevo.trim() === '') return setError('La reparación no puede quedar vacía.');
        actualizar(r, { nombre: nuevo.trim() });
    };

    const eliminar = async (r) => {
        try {
        await peticion(`/reparaciones/${r.id}`, { method: 'DELETE' });
        await cargar();
        } catch (e) { manejar(e); }
    };

    return (
        <>
        <header id="inicio">
            <h1><span className="marca-tech">Tech</span><span className="marca-medic">Medic</span> Reparaciones S.A. de C.V.</h1>
            <p>Sesión: <strong>{sesion.usuario}</strong> ({sesion.rol})</p>
            <button type="button" className="btn-sesion" onClick={onLogout}>Cerrar sesión</button>
        </header>

        <main>
            <section id="tareas">
            <h2>Gestor de Reparaciones</h2>
            <div className="container">
                <form onSubmit={agregar} className="form-reparacion">
                <label htmlFor="nueva-tarea">Dispositivo y falla a reparar</label>
                <input id="nueva-tarea" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. iPhone 12 - pantalla rota" autoComplete="off" />
                <label htmlFor="costo">Costo de refacción (USD)</label>
                <input id="costo" type="number" min="0" step="0.01" value={costo} onChange={(e) => setCosto(e.target.value)} />
                <button type="submit">Agregar Reparación</button>
                </form>
                <p className="mensaje-error" role="alert">{error}</p>

                <p className="tipo-cambio">
                {tasa ? `Tipo de cambio: 1 USD = ${tasa.tasa.toFixed(2)} MXN (${tasa.fecha})` : errorTasa}
                </p>

                <div className="filtros">
                <label htmlFor="buscar">Buscar</label>
                <input id="buscar" value={buscar} onChange={(e) => { setBuscar(e.target.value); setPagina(1); }} />
                <label htmlFor="estado">Estado</label>
                <select id="estado" value={estado} onChange={(e) => { setEstado(e.target.value); setPagina(1); }}>
                    <option value="">Todas</option>
                    <option value="pendiente">Pendientes</option>
                    <option value="reparada">Reparadas</option>
                </select>
                </div>

                <ul id="lista-tareas">
                {datos.map((r) => (
                    <li key={r.id} className={r.completa ? 'completa' : ''}>
                    <input type="checkbox" aria-label="Marcar como reparado" checked={r.completa} onChange={() => actualizar(r, { completa: !r.completa })} />
                    <span className="nombre-tarea">
                        {r.nombre}
                        {Number(r.costo_usd) > 0 && (
                        <small className="costo">
                            {' '}US${Number(r.costo_usd).toFixed(2)}
                            {tasa && ` ≈ MXN$${(Number(r.costo_usd) * tasa.tasa).toFixed(2)}`}
                        </small>
                        )}
                    </span>
                    <button type="button" onClick={() => editar(r)}>Editar</button>
                    {sesion.rol === 'admin' && (
                        <button type="button" className="btn-eliminar" onClick={() => eliminar(r)}>Eliminar</button>
                    )}
                    </li>
                ))}
                </ul>
                {datos.length === 0 && <p>No hay reparaciones para mostrar.</p>}

                <div className="paginacion">
                <button type="button" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
                <span>Página {pagina} de {paginas}</span>
                <button type="button" disabled={pagina >= paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
                </div>
            </div>
            </section>
        </main>
        </>
    );
}