-- Notificaciones de ejemplo sin leer para la cuenta de demostración (datos inventados).
-- Idempotente: no se repiten si ya existen.
INSERT INTO Notificaciones (id_usuario, titulo, mensaje, tipo, leido, fecha)
SELECT * FROM (
  SELECT 1 AS u, 'Recibiste dinero' AS t, 'Juan Perez te envió S/ 40.00.' AS m, 'transaccion' AS ti, 0 AS l, NOW() AS f UNION ALL
  SELECT 1, 'Descuento en recargas', 'Recarga tu celular este fin de semana y recibe un 10 % extra.', 'promo', 0, DATE_SUB(NOW(), INTERVAL 1 DAY) UNION ALL
  SELECT 1, 'Nuevo inicio de sesión', 'Ingresaste a tu cuenta desde un navegador nuevo.', 'seguridad', 0, DATE_SUB(NOW(), INTERVAL 3 DAY)
) AS ejemplo
WHERE NOT EXISTS (SELECT 1 FROM Notificaciones WHERE id_usuario = 1 AND titulo = 'Descuento en recargas');
