-- Empresas y operadores de ejemplo con nombres ficticios (sin marcas reales).
-- Idempotente: cada UPDATE solo cambia las filas que todavía tienen el nombre viejo.
UPDATE Servicios SET nombre = 'Luz Andina', empresa = 'Luz Andina' WHERE codigo_empresa = 'LDS001';
UPDATE Servicios SET nombre = 'Energía Costa', empresa = 'Energía Costa' WHERE codigo_empresa = 'ENEL001';
UPDATE Servicios SET nombre = 'Agua Ciudad', empresa = 'Agua Ciudad' WHERE codigo_empresa = 'SED001';
UPDATE Servicios SET nombre = 'Onda Móvil', empresa = 'Onda Móvil' WHERE codigo_empresa = 'MOV001';
UPDATE Servicios SET nombre = 'Conecta', empresa = 'Conecta' WHERE codigo_empresa = 'CLA001';
UPDATE Servicios SET nombre = 'Pulso', empresa = 'Pulso' WHERE codigo_empresa = 'ENT001';
UPDATE Servicios SET nombre = 'Señal Uno', empresa = 'Señal Uno' WHERE codigo_empresa = 'BIT001';
UPDATE Servicios SET nombre = 'Fibra Veloz', empresa = 'Fibra Veloz' WHERE codigo_empresa = 'WIN001';
UPDATE Transacciones SET descripcion = REPLACE(descripcion, 'Recarga Movistar', 'Recarga Onda Móvil') WHERE descripcion LIKE 'Recarga Movistar%';
UPDATE Transacciones SET descripcion = REPLACE(descripcion, 'Recarga Claro', 'Recarga Conecta') WHERE descripcion LIKE 'Recarga Claro%';
UPDATE Transacciones SET descripcion = REPLACE(descripcion, 'Recarga Entel', 'Recarga Pulso') WHERE descripcion LIKE 'Recarga Entel%';
UPDATE Transacciones SET descripcion = REPLACE(descripcion, 'Recarga Bitel', 'Recarga Señal Uno') WHERE descripcion LIKE 'Recarga Bitel%';
