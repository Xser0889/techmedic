CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    usuario VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'usuario' CHECK (rol IN ('admin','usuario'))
);

CREATE TABLE IF NOT EXISTS reparaciones (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    completa BOOLEAN NOT NULL DEFAULT false,
    costo_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
    creado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL
);