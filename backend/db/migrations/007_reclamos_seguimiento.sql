-- Seguimiento de reclamos: tipo de mensaje, respuesta de soporte y fecha del último cambio.
-- Idempotente: cada columna se agrega solo si falta.
SET @falta := (SELECT COUNT(*) = 0 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'TicketsSoporte' AND COLUMN_NAME = 'categoria');
SET @sql := IF(@falta, "ALTER TABLE TicketsSoporte ADD COLUMN categoria VARCHAR(30) NOT NULL DEFAULT 'consulta' AFTER id_usuario", 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @falta := (SELECT COUNT(*) = 0 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'TicketsSoporte' AND COLUMN_NAME = 'respuesta');
SET @sql := IF(@falta, 'ALTER TABLE TicketsSoporte ADD COLUMN respuesta TEXT NULL', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @falta := (SELECT COUNT(*) = 0 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'TicketsSoporte' AND COLUMN_NAME = 'actualizado');
SET @sql := IF(@falta, 'ALTER TABLE TicketsSoporte ADD COLUMN actualizado DATETIME NULL', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
