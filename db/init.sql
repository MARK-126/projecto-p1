SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(45) NOT NULL,
  last_name VARCHAR(45) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  dni VARCHAR(8) NOT NULL UNIQUE
);

INSERT INTO usuarios (first_name, last_name, email, dni) VALUES
  ('Ana', 'Gómez', 'ana.gomez@example.com', '30111222'),
  ('Juan', 'Pérez', 'juan.perez@example.com', '28999888'),
  ('Lucía', 'Fernández', 'lucia.fernandez@example.com', '40123456');
