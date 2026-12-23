-- Metas y Promociones vivían solo en scripts sueltos (db/002 y db/003): con esto una base
-- nueva queda completa solo con las migraciones. Idempotente: no toca las tablas que ya existen.
CREATE TABLE IF NOT EXISTS Metas (
    id_meta INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    titulo VARCHAR(100) NOT NULL,
    monto_objetivo DECIMAL(10, 2) NOT NULL,
    monto_actual DECIMAL(10, 2) DEFAULT 0.00,
    icono VARCHAR(50) DEFAULT 'wallet',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Promociones (
    id_promo INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    descuento VARCHAR(100),
    imagen_url VARCHAR(500),
    fecha_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_fin DATETIME,
    activo BOOLEAN DEFAULT TRUE
);
