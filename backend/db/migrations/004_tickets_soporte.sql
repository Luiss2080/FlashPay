-- Mensajes a soporte que la app envía desde «Escribir a soporte».
CREATE TABLE IF NOT EXISTS TicketsSoporte (
    id_ticket INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    asunto VARCHAR(120) NOT NULL,
    mensaje TEXT NOT NULL,
    id_transaccion INT NULL,
    estado ENUM('abierto', 'en_revision', 'cerrado') DEFAULT 'abierto',
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
);
