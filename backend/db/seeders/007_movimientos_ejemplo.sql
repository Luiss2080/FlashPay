-- Movimientos de ejemplo de los últimos 6 meses para ver las estadísticas con datos.
-- Datos inventados. Idempotente: si ya existen (descripción «Ejemplo:»), no se repiten.
-- No cambia los saldos: solo deja historial.
INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion, fecha)
SELECT * FROM (
  SELECT 1 AS e, 2 AS r, 80.00 AS m, 'transferencia' AS t, 'Ejemplo: almuerzo compartido' AS d, DATE_SUB(NOW(), INTERVAL 5 MONTH) AS f UNION ALL
  SELECT 1, 1, 45.00, 'servicio', 'Ejemplo: recibo de luz', DATE_SUB(NOW(), INTERVAL 5 MONTH) UNION ALL
  SELECT 1, 1, 300.00, 'ingreso', 'Ejemplo: depósito con tarjeta', DATE_SUB(NOW(), INTERVAL 5 MONTH) UNION ALL
  SELECT 1, 1, 20.00, 'recarga', 'Ejemplo: recarga de celular', DATE_SUB(NOW(), INTERVAL 4 MONTH) UNION ALL
  SELECT 1, 1, 52.30, 'servicio', 'Ejemplo: recibo de agua', DATE_SUB(NOW(), INTERVAL 4 MONTH) UNION ALL
  SELECT 2, 1, 60.00, 'transferencia', 'Ejemplo: devolución', DATE_SUB(NOW(), INTERVAL 4 MONTH) UNION ALL
  SELECT 1, 2, 120.00, 'transferencia', 'Ejemplo: regalo', DATE_SUB(NOW(), INTERVAL 3 MONTH) UNION ALL
  SELECT 1, 1, 89.90, 'servicio', 'Ejemplo: internet del hogar', DATE_SUB(NOW(), INTERVAL 3 MONTH) UNION ALL
  SELECT 1, 1, 250.00, 'ingreso', 'Ejemplo: depósito con tarjeta', DATE_SUB(NOW(), INTERVAL 3 MONTH) UNION ALL
  SELECT 1, 2, 35.00, 'pago', 'Ejemplo: pago con QR', DATE_SUB(NOW(), INTERVAL 2 MONTH) UNION ALL
  SELECT 1, 1, 30.00, 'recarga', 'Ejemplo: recarga de celular', DATE_SUB(NOW(), INTERVAL 2 MONTH) UNION ALL
  SELECT 1, 1, 61.40, 'servicio', 'Ejemplo: recibo de gas', DATE_SUB(NOW(), INTERVAL 2 MONTH) UNION ALL
  SELECT 1, 2, 70.00, 'transferencia', 'Ejemplo: cuota del grupo', DATE_SUB(NOW(), INTERVAL 1 MONTH) UNION ALL
  SELECT 1, 1, 48.00, 'servicio', 'Ejemplo: recibo de luz', DATE_SUB(NOW(), INTERVAL 1 MONTH) UNION ALL
  SELECT 2, 1, 40.00, 'transferencia', 'Ejemplo: pago de entradas', DATE_SUB(NOW(), INTERVAL 1 MONTH) UNION ALL
  SELECT 1, 1, 400.00, 'ingreso', 'Ejemplo: depósito con tarjeta', DATE_SUB(NOW(), INTERVAL 1 MONTH) UNION ALL
  SELECT 1, 2, 25.00, 'pago', 'Ejemplo: pago con QR', DATE_SUB(NOW(), INTERVAL 6 DAY) UNION ALL
  SELECT 1, 1, 15.00, 'recarga', 'Ejemplo: recarga de celular', DATE_SUB(NOW(), INTERVAL 3 DAY)
) AS ejemplo
WHERE NOT EXISTS (SELECT 1 FROM Transacciones WHERE descripcion LIKE 'Ejemplo:%');
