-- =====================================================
-- Datos iniciales (seed) - ecommerce
-- Ejecutar despues de Shemas.sql
-- =====================================================
USE ecommerce;

-- 1. Usuario administrador inicial
-- Reemplaza nombre, email y password (usa un hash si tu backend valida hashes)
INSERT INTO usuarios (nombre, email, password)
VALUES
  ('Administrador EcoMarket', 'admin@ecomarket.com', 'reemplazar_password_o_hash');

-- 2. Categorias base de Tienda EcoMarket
INSERT INTO categoria_producto (nombre)
VALUES
  ('Hogar'),
  ('Cuidado personal'),
  ('Alimentos');

-- 3. Productos iniciales de Tienda EcoMarket
INSERT INTO producto (categoria_id, nombre, descripcion, precio, cantidad, imagen)
VALUES
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Cepillo de dientes de bambú',
    'Cepillo de dientes ecológico de bambú.',
    4000.00,
    10,
    'https://i.postimg.cc/htWBxbcp/cepillo-de-dientes.jpg'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Hogar'),
    'Contenedores de Acero Inoxidable con Tapa de Corcho',
    'Contenedores reutilizables de acero inoxidable con tapa de corcho.',
    30000.00,
    10,
    'https://i.postimg.cc/QNzsNZzn/contenedor.jpg'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Hogar'),
    'Cubiertos de Madera de Viaje',
    'Set portátil de cubiertos de madera reutilizables.',
    10000.00,
    10,
    'https://i.postimg.cc/j5gTJpS6/cubiertos.jpg'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Alimentos'),
    'Envoltorios de cera de abeja',
    'Envoltorios reutilizables de cera de abeja para conservar alimentos.',
    20000.00,
    10,
    'https://i.postimg.cc/DfS0P6kN/Envoltorios.jpg'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Champú Sólido y Jabón en Caja',
    'Champú sólido y jabón natural presentados en caja.',
    10000.00,
    10,
    'https://i.postimg.cc/50x9z55P/jabon.jpg'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Hogar'),
    'Libreta de Papel Reciclado y Bolígrafo',
    'Libreta ecológica de papel reciclado acompañada de bolígrafo.',
    10000.00,
    10,
    'https://i.postimg.cc/HLbjXsqr/libreta.jpg'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Alimentos'),
    'Juego de Pajitas Reutilizables de Acero',
    'Juego de pajitas reutilizables de acero inoxidable.',
    10000.00,
    10,
    'https://i.postimg.cc/JzGkD87q/pagitas.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Juego de Almohadillas de Algodón',
    'Almohadillas reutilizables de algodón para cuidado personal.',
    8000.00,
    10,
    'https://i.postimg.cc/mg8mRBXQ/toallitas.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Trío de Jabones Botánicos y Jabonera',
    'Trío de jabones botánicos artesanales con jabonera.',
    25000.00,
    10,
    'https://i.postimg.cc/6QxpWxyb/jabones-combo.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Hogar'),
    'Vela Aromática de Cera de Soja en Frasco de Vidrio Ámbar',
    'Vela aromática elaborada con cera de soja en frasco de vidrio ámbar.',
    8000.00,
    10,
    'https://i.postimg.cc/RVw8rrx7/vela.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Barra de Acondicionador Sólido Artesanal',
    'Barra de acondicionador sólido artesanal para el cuidado del cabello.',
    10000.00,
    10,
    'https://i.postimg.cc/bwkqFVmP/desodorante.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Hogar'),
    'Vaso de Viaje Reutilizable',
    'Vaso de viaje reutilizable para uso diario.',
    10000.00,
    10,
    'https://i.postimg.cc/90Zxj9KW/vaso.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Barras de Bálsamo Sólido Caffè Latte',
    'Barras de bálsamo sólido con aroma a caffè latte.',
    12000.00,
    10,
    'https://i.postimg.cc/XYz9QJ19/pastillas.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Hogar'),
    'Juego de Bolsas de Silicona Reutilizables',
    'Bolsas de silicona reutilizables para almacenar alimentos.',
    8000.00,
    10,
    'https://i.postimg.cc/Y9scSQdQ/bolsas.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Manteca Corporal de Cacao y Shea',
    'Manteca corporal hidratante de cacao y karité (shea).',
    12000.00,
    10,
    'https://i.postimg.cc/B6cL9QNZ/manteca.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Alimentos'),
    'Kit de Especias Orgánicas en Frascos',
    'Kit de especias orgánicas envasadas en frascos.',
    18000.00,
    10,
    'https://i.postimg.cc/brrzCzBW/especias.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Hogar'),
    'Set de Limpiadores Concentrados',
    'Set de limpiadores concentrados para el hogar.',
    20000.00,
    10,
    'https://i.postimg.cc/28Xqftdn/limpiador.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Champú Sólido de Avena y Carbón Activo',
    'Champú sólido formulado con avena y carbón activo.',
    6000.00,
    10,
    'https://i.postimg.cc/rs19HkRD/shampoo.jpg'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Cuidado personal'),
    'Polvo Dental Natural de Menta y Carbón Activo',
    'Polvo dental natural con menta y carbón activo.',
    10000.00,
    10,
    'https://i.postimg.cc/VNJW8Mby/polvo-dental.png'
  ),
  (
    (SELECT id FROM categoria_producto WHERE nombre = 'Hogar'),
    'Kit Eco-Amigable para Cocina y Cuidado',
    'Kit eco-amigable para tareas de cocina y cuidado del hogar.',
    10000.00,
    10,
    'https://i.postimg.cc/SQgRWPvv/kit-cocina.png'
  );
/*[cite: 1, 2, 4, 5, 9, 11]

### Checklist rápido antes de subir tu PR en `docs-database-content-script`
* **Administrador:** Confirma el correo y contraseña (o *hash*) que va en `usuarios`[cite: 1].
* **Prueba local:** Ejecuta primero `Shemas.sql` y luego este `seed.sql` en tu MySQL local para verificar que no haya errores de sintaxis, llaves foráneas o longitudes de `varchar`[cite: 1].
* **Rama y PR:** Asegúrate de partir de `main` actualizado (`git pull origin main`), crear `docs-database-content-script`, incluir ambos scripts (creación + datos iniciales) y abrir el PR hacia `main` **sin hacer merge**.

¿Ya tienes los datos definitivos del administrador para cerrar el script?
*/