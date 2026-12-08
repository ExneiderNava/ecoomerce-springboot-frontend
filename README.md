# EcoMarket

Frontend académico de comercio electrónico con HTML, CSS y JavaScript.

## Páginas

- `index.html` muestra la portada.
- `pages/tienda.html` contiene el catálogo, la búsqueda, los filtros, las fichas y el carrito.
- `pages/historia.html` y `pages/contacto.html` contienen la historia y el contacto.
- `pages/cuenta.html` permite crear una cuenta de cliente, iniciar sesión y cerrarla. Si hay una sesión de cliente, el carrito sugiere su nombre al registrar una compra de prueba.
- `admin/index.html` conserva el panel de productos, ventas y facturas de prueba. Acceso de demostración con `admin@gamil.com` y `123456`.

## Uso local

Sirve la raíz con Live Server u otro servidor estático en localhost, o abre el sitio por HTTPS. Usa el mismo origen para todas las páginas. Los estilos compartidos están en `CSS/estilos.css`. Cada página tiene su propia hoja en `CSS/` y el JavaScript está en `main/`.

El registro y el acceso de clientes son de demostración. Las cuentas se guardan en el navegador con una derivación PBKDF2 de la contraseña y una sal aleatoria. La sesión de cliente se guarda en la pestaña y es independiente de la de administración. Usa credenciales de prueba. El frontend no incluye autenticación de servidor, sincronización de cuentas entre dispositivos ni pagos reales.
