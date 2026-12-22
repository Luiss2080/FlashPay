-- Empresas de ejemplo (nombres inventados) para las categorías de gas y de cable,
-- que el catálogo de servicios de la app muestra con su imagen.
-- INSERT IGNORE: se puede volver a correr sin duplicar (codigo_empresa es único).
INSERT IGNORE INTO Servicios (nombre, categoria, empresa, codigo_empresa) VALUES
('Gas Hogar Lima', 'gas', 'Gas Hogar Lima S.A.C.', 'GHL001'),
('Balón Express', 'gas', 'Balón Express S.A.C.', 'BEX001'),
('TeleCable Andino', 'cable', 'TeleCable Andino S.A.C.', 'TCA001'),
('Señal Plus TV', 'cable', 'Señal Plus TV S.A.C.', 'SPT001');
