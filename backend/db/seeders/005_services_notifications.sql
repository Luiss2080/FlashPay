INSERT INTO Servicios (nombre, categoria, empresa, codigo_empresa) VALUES
('Luz Andina', 'luz', 'Luz Andina', 'LDS001'),
('Energía Costa', 'luz', 'Energía Costa', 'ENEL001'),
('Agua Ciudad', 'agua', 'Agua Ciudad', 'SED001'),
('Onda Móvil', 'telefonia', 'Onda Móvil', 'MOV001'),
('Conecta', 'telefonia', 'Conecta', 'CLA001'),
('Pulso', 'telefonia', 'Pulso', 'ENT001'),
('Señal Uno', 'telefonia', 'Señal Uno', 'BIT001'),
('Fibra Veloz', 'internet', 'Fibra Veloz', 'WIN001'),
('Nubyx', 'internet', 'Nubyx', 'NUB001');

-- Mock Notifications for User 1
INSERT INTO Notificaciones (id_usuario, titulo, mensaje, tipo) VALUES
(1, '¡Bienvenido a FlashPay!', 'Gracias por unirte a la billetera digital más rápida.', 'info'),
(1, 'Promo de Bienvenida', 'Tienes un descuento del 50% en tu primera recarga.', 'promo'),
(1, 'Seguridad', 'Recuerda no compartir tu contraseña con nadie.', 'seguridad');
