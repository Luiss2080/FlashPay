-- Recargas que esperan confirmación: código de pago en efectivo (lo genera el servidor)
-- o foto del voucher de un depósito bancario. El saldo no se toca hasta confirmarlas.
-- Idempotente.
CREATE TABLE IF NOT EXISTS RecargasPendientes (
    id_recarga INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    metodo ENUM('codigo', 'voucher') NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    codigo CHAR(8) NULL UNIQUE,
    foto MEDIUMTEXT NULL,
    estado ENUM('pendiente', 'acreditada', 'rechazada', 'cancelada') NOT NULL DEFAULT 'pendiente',
    vence DATETIME NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_recargas_usuario (id_usuario, fecha),
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
);
