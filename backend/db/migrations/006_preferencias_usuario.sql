-- Preferencias reales de cada cuenta: avisos por tipo, ocultar el saldo al abrir,
-- límites diarios que el backend hace cumplir y pausa de pagos (bloqueo de la cuenta).
-- Idempotente: se puede correr las veces que haga falta.
CREATE TABLE IF NOT EXISTS PreferenciasUsuario (
    id_usuario INT PRIMARY KEY,
    avisos_movimientos BOOLEAN NOT NULL DEFAULT TRUE,
    avisos_promos BOOLEAN NOT NULL DEFAULT TRUE,
    avisos_seguridad BOOLEAN NOT NULL DEFAULT TRUE,
    ocultar_saldo BOOLEAN NOT NULL DEFAULT FALSE,
    limite_envio_diario DECIMAL(10, 2) NOT NULL DEFAULT 500.00,
    limite_servicios_diario DECIMAL(10, 2) NOT NULL DEFAULT 1000.00,
    pagos_pausados BOOLEAN NOT NULL DEFAULT FALSE,
    actualizado DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
);
