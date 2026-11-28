export async function peticion(ruta, opciones = {}) {
    const token = localStorage.getItem('token');
    const res = await fetch('/api' + ruta, {
        ...opciones,
        headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        },
    });
    const datos = await res.json().catch(() => ({}));
    if (!res.ok) {
        const error = new Error(datos.mensaje || 'Error en la petición');
        error.status = res.status;
        throw error;
    }
    return datos;
}