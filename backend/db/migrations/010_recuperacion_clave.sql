-- Recuperar la contraseña con un código de 6 dígitos: se guarda solo el hash (HMAC),
-- con vencimiento, intentos fallidos y fecha de uso. Idempotente.
CREATE TABLE IF NOT EXISTS RecuperacionesClave (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    codigo_hash CHAR(64) NOT NULL,
    intentos TINYINT NOT NULL DEFAULT 0,
    vence DATETIME NOT NULL,
    usado DATETIME NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_recuperaciones_usuario (id_usuario, fecha),
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
);
