# EcoMarket

Tienda académica de productos para el hogar, la alimentación y el cuidado personal. Está hecha con HTML, CSS y JavaScript sin dependencias de ejecución.

## Uso

Sirve la raíz del proyecto con un servidor estático para que la tienda y el administrador compartan el almacenamiento. Por ejemplo, abre el proyecto con Live Server o en GitHub Pages.

- `index.html` abre la tienda. Busca, filtra y ordena el catálogo, abre las fichas y añade productos al carrito.
- `admin/index.html` abre el panel. Puedes agregar, editar y borrar productos, consultar el resumen de ventas y descargar facturas de prueba.
- Para generar una factura de prueba, añade productos al carrito, escribe el nombre del cliente y registra la compra. La factura conserva los nombres, cantidades y precios de la compra aunque después se edite o se borre un producto.

La tienda, el carrito y el panel comparten datos mediante `localStorage` en el mismo navegador y origen. El acceso de demostración usa el correo `admin@gamil.com` y la contraseña `123456`. La validación está en JavaScript y la sesión dura mientras la pestaña siga abierta. Las credenciales son públicas y el panel no ofrece autenticación de servidor. Las ventas son simuladas y las facturas descargadas son comprobantes de ejemplo sin validez fiscal.

## Archivos

- `CSS/` contiene los estilos de la tienda y del panel.
- `main/` contiene el catálogo inicial, la persistencia compartida y la interacción de ambas páginas.
- `assets/` y `catalogo/` contienen las imágenes.
