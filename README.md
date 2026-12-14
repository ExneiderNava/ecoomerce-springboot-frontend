# EcoMarket

Frontend académico de comercio electrónico con HTML, CSS y JavaScript.

## Páginas

- `index.html` conserva la portada con el banner principal y acceso directo a la tienda.
- `pages/tienda.html` contiene el catálogo, los filtros, las fichas y el carrito.
- `pages/historia.html` presenta la historia, misión, visión y valores de EcoMarket.
- `pages/contacto.html` contiene el formulario de contacto.
- `pages/login.html` permite iniciar sesión y ofrece un enlace directo a `pages/registro.html`.
- `pages/registro.html` permite crear una cuenta de cliente.
- `admin/index.html` conserva el panel de productos, ventas y facturas de prueba.

El carrito puede usar el nombre del cliente cuando hay una sesión activa. El registro y el acceso se guardan localmente en el navegador. Las contraseñas se derivan con PBKDF2 y una sal aleatoria. La sesión de cliente dura durante la pestaña abierta. Esta demostración no tiene autenticación de servidor, sincronización entre dispositivos ni pagos reales.

Sirve la raíz del proyecto con Live Server u otro servidor estático en localhost, o ábrelo desde HTTPS. Todas las páginas deben compartir el mismo origen.

La tienda pública consulta el backend Spring Boot en `http://localhost:8080/api/v1`. Para desarrollo local, sirve el frontend en `http://localhost:5500` (Live Server) o `http://localhost:3000`, orígenes permitidos por la configuración CORS del backend.
