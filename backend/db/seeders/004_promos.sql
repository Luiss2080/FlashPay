CREATE TABLE IF NOT EXISTS Promociones (
    id_promo INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(100) NOT NULL,
    descripcion TEXT,
    imagen_url VARCHAR(255),
    descuento VARCHAR(50),
    fecha_fin DATE
);

INSERT INTO Promociones (titulo, descripcion, imagen_url, descuento, fecha_fin) VALUES 
('Pizzería 2x1', 'Disfruta de 2 pizzas medianas por el precio de una pagando con FlashPay.', NULL, '2x1', DATE_ADD(NOW(), INTERVAL 30 DAY)),
('Cine al 50%', 'Entradas a mitad de precio de lunes a jueves.', NULL, '50%', DATE_ADD(NOW(), INTERVAL 15 DAY)),
('Café gratis', 'Un café frío gratis en la cafetería por recargas mayores a S/ 20.', NULL, 'Gratis', DATE_ADD(NOW(), INTERVAL 7 DAY));
