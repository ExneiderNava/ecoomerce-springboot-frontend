# Endpoints que necesita el frontend de EcoMarket

Propuesta para la [tarea #3](https://github.com/ExneiderNava/ecoomerce-springboot-frontend/issues/3). Cubre las pantallas actuales de la tienda, inicio de sesión, registro y Administración, y los datos que necesitan para dejar de usar el catálogo y las cuentas de demostración que hoy se guardan en el navegador. Las rutas bajo `/api/v1` son propuestas para acordar con el equipo de Spring Boot.

## 1. Acceso y sesiones

| Método y ruta | Quién lo usa | Datos que envía | Respuesta |
| --- | --- | --- | --- |
| `POST /api/v1/auth/register` | Visitante desde la página de registro | `name`, `email`, `password` | `201` con el usuario creado. Correo repetido `409`. |
| `POST /api/v1/auth/login` | Cliente o administrador | `email`, `password` | `200` con el usuario y una cookie de sesión. Credenciales incorrectas `401`. |
| `GET /api/v1/auth/me` | Login, carrito y panel | Cookie de sesión | `200` con el usuario actual. Sesión ausente o vencida `401`. |
| `POST /api/v1/auth/logout` | Cliente o administrador | Cookie de sesión | `204`. Invalida la sesión y elimina la cookie. |

El usuario devuelto tiene `id`, `name`, `email` y `role` (`CUSTOMER` o `ADMIN`). El registro público siempre crea clientes. El backend verifica el rol de administrador para cada operación del panel, guarda las contraseñas con hash y nunca devuelve el hash. Si se usa una cookie de sesión, configurarla como `HttpOnly` y `Secure` en producción. Acordar con el backend la protección CSRF para escrituras y la configuración de credenciales y CORS si ambos proyectos se sirven desde orígenes distintos.

## 2. Tienda y administración de productos

| Método y ruta | Quién lo usa | Datos que envía | Respuesta |
| --- | --- | --- | --- |
| `GET /api/v1/categories` | Tienda y formulario del administrador | Ninguno | `200` con categorías que contienen `id`, `name` y `slug`. |
| `GET /api/v1/products` | Tienda, visitante o cliente | Parámetros opcionales `q`, `categoryId`, `sort`, `page`, `size` | `200` con `items`, `page`, `size`, `totalItems` y `totalPages`. |
| `GET /api/v1/products/{id}` | Tienda, para abrir una ficha | ID del producto | `200` con el producto. Si no está disponible, `404`. |
| `GET /api/v1/admin/products` | Administrador | Filtros y paginación opcionales como en el catálogo | `200` con todos los productos administrables, incluidos los inactivos. |
| `POST /api/v1/admin/products` | Administrador, para crear | Cuerpo de escritura del producto | `201` con el producto creado. |
| `PUT /api/v1/admin/products/{id}` | Administrador, para editar | ID y cuerpo completo del producto | `200` con el producto actualizado. Si no existe, `404`. |
| `DELETE /api/v1/admin/products/{id}` | Administrador, para borrar del catálogo | ID del producto | `204`. El producto deja de mostrarse en la tienda y el historial de ventas se conserva. |

El cuerpo de escritura tiene `name`, `description`, `priceCop` (entero positivo en pesos colombianos), `imageUrl` (URL HTTPS opcional), `categoryIds` (lista de una o más categorías existentes, sin duplicados) y `active` (booleano). El producto devuelto incluye `id` y `categories` con los datos de cada categoría. Para escribir, basta con enviar sus IDs.

`q` busca por nombre o descripción, sin distinguir mayúsculas ni tildes. Se puede combinar con la categoría. Usar página inicial `0`, tamaño predeterminado `8` para «Ver más» y un máximo de `50`. Valores de `sort` propuestos: `featured`, `price-asc`, `price-desc` y `name-asc`. Cuando no hay coincidencias, devolver una lista vacía con `200`.

## 3. Carrito, ventas y facturas

El carrito puede mantener en el navegador solo los IDs y las cantidades, como parte de la navegación. El día que se quiera sincronizar entre dispositivos, se puede definir una API de carrito. Para registrar la venta, el frontend envía los artículos al backend y este confirma los precios vigentes.

| Método y ruta | Quién lo usa | Datos que envía | Respuesta |
| --- | --- | --- | --- |
| `POST /api/v1/orders` | Visitante o cliente, desde el carrito de prueba | `items` con `productId` y `quantity` por línea. `customerName` obligatorio para visitante. Header `Idempotency-Key` por intento de compra. | `201` con la venta y su comprobante. Producto inactivo o no disponible `409`. |
| `GET /api/v1/admin/orders` | Administrador, en Ventas y facturas | `page`, `size` y fechas `from`, `to` opcionales | `200` con ventas paginadas, de la más reciente a la más antigua. |
| `GET /api/v1/admin/orders/{id}` | Administrador, al abrir el detalle o descargar la factura | ID de venta | `200` con la venta completa. Si no existe, `404`. |
| `GET /api/v1/admin/dashboard` | Administrador, en Resumen | Ninguno | `200` con `productCount`, `orderCount`, `unitsSold`, `revenueCop` y `categories` con `categoryId`, `name` y `productCount`. |

La venta incluye `id`, `invoiceNumber`, `createdAt` (ISO 8601), `customerName`, `currency` (`COP`), `totalCop` e `items`. Cada línea guarda `productId`, `productName`, `quantity`, `unitPriceCop` y `lineTotalCop` del momento de compra. Así, editar o borrar un producto después no cambia la factura. El listado administrativo puede omitir las líneas y devolverlas solo al pedir el detalle.

Si hay sesión de cliente, el backend obtiene el nombre de la cuenta. El cliente no envía precios, totales ni roles. El backend valida cantidades (1 a 99 por producto), calcula los importes y repite la respuesta original si se reintenta con la misma clave y el mismo cuerpo. El frontend puede generar el archivo de factura de prueba a partir de esos datos, como hace hoy. La tienda puede mostrar el comprobante al terminar ese registro. Este flujo conserva la compra simulada actual.

## 4. Respuestas y permisos comunes

- Usar JSON en solicitudes y respuestas con cuerpo. Si la respuesta es `204`, devolverla sin cuerpo.
- Usar `400` para campos o filtros inválidos, `401` cuando hace falta iniciar sesión, `403` cuando el rol no tiene permiso, `404` para recursos inexistentes y `409` cuando los datos entran en conflicto.
- En errores devolver `code`, `message` y, si aplica, `fieldErrors` con campo y mensaje. Así el frontend puede marcar el campo inválido o mostrar un aviso general.
- Tienda y categorías tienen lectura pública. El administrador puede modificar productos y consultar ventas y métricas. Las páginas de portada, historia y contacto son estáticas.
- Las pruebas de integración deben cubrir registro, inicio y cierre de sesión, filtros combinados, edición de productos con rol administrador y una venta cuyo comprobante conserve sus importes después de editar el catálogo.
