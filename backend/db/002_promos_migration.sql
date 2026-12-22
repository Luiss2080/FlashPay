-- Create Promociones table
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

-- Seed initial data
INSERT INTO Promociones (titulo, descripcion, descuento, imagen_url) VALUES 
('Descuento en Cine', '2x1 en entradas todos los martes y jueves en cadenas seleccionadas.', '2x1', NULL),
('Comida Rápida', '20% de descuento en combos familiares fin de semana.', '20%', NULL),
('Tienda de Ropa', 'Envío gratis en compras mayores a S/ 100 en temporada.', 'Envío Gratis', NULL),
('Tecnología', 'Hasta 15% off en accesorios para celular pagando con QR.', '15% OFF', NULL);
