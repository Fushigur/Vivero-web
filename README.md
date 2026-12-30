# Vivero Elizabeht Flores

## Desarrollo en Docker

Desde Vivero-web ejecuta `docker compose up --build -d --wait`. Abre [la tienda](http://127.0.0.1:8081/) o [el panel de prueba](http://127.0.0.1:8081/admin.html). Guarda y recarga el navegador. Si modificas Nginx, usa `docker compose restart web`. Para detenerlo usa `docker compose down`.

Nginx sustituye `js/backend.js` por `docker/local.js`. El candado abre el formulario de acceso. El navegador inicia sesión en Firebase Authentication. Docker verifica el token del proyecto y el UID configurado en `js/admin-access.js`. El archivo anterior `.local-admin.json` ya no se utiliza. La sesión dura 30 minutos. El panel guarda productos, categorías y fotos comprimidas en localStorage. Los cambios solo aparecen en el mismo navegador y origen al recargar. El espacio es limitado. Para volver a los 14 ejemplos borra las claves `vivero.demo.v1.products` y `vivero.demo.v1.categories` del almacenamiento local.

Para recuperar la contraseña, abre el candado, escribe el correo de la cuenta de Firebase y pulsa «Olvidé mi contraseña». Solicita el enlace solo si quieres cambiar la contraseña real. No hace falta escribir la anterior. El catálogo local no es una copia automática del publicado.

## Reglas de Firestore

La política propuesta en `firestore.rules` permite lectura pública en los documentos de `products` y `categories`. Solo el UID del administrador puede crearlos, editarlos y eliminarlos. Otras colecciones y subcolecciones quedan cerradas para los clientes, incluido el administrador. Si cambias el UID, actualiza también `js/admin-access.js` y reinicia el servicio auth.

Desde PowerShell en la raíz del proyecto, prueba la política sin conectarte a producción.

```powershell
docker build -t vivero-rules-test ./scripts/rules
docker run --rm --network none -v "${PWD}/scripts/rules/test.mjs:/checks/test.mjs:ro" -v "${PWD}/js/admin-access.js:/checks/admin-access.mjs:ro" -v "${PWD}/firestore.rules:/checks/firestore.rules:ro" vivero-rules-test
```

El despliegue de Netlify no publica reglas de Firebase. Para aplicarlas, revisa las colecciones del proyecto y publica el contenido de `firestore.rules` en Firestore Database → Reglas de `vivero-web-3776a`. Conserva una copia de las reglas anteriores. Las pruebas del navegador simulan la identidad y la recuperación sin enviar mensajes.

El aislamiento solo funciona con este Docker. Servir la raíz con otro servidor o abrir una vista previa de Netlify usa Firebase e ImgBB reales. WhatsApp, fuentes de Google, mapas y QR siguen siendo externos. La selección para cotizar se conserva al cambiar filtros hasta que se recarga la página.

## Archivos

- Portada y navegación en `index.html`, `css/styles.css` y `js/app.js`.
- Fotos en `js/gallery.js` y `js/media.js`. El directorio `assets/webp` conserva las rutas relativas de los originales.
- Catálogo, buscador y cuestionario en `js/fetch-catalog.js`. Datos de respaldo en `js/plants.js`. Selección múltiple en `js/quote.js` y `css/catalog.css`.
- Administración en `admin.html`, `css/admin.css` y `js/admin.js`.
- Cotizaciones imprimibles y tarjetas en `cotizacion.html` y `tarjeta.html`.

## Publicación y pruebas

Con Node 22.18 o posterior ejecuta `node scripts/build.mjs` y `node scripts/check.mjs`. Netlify utiliza estos comandos y publica solo `dist`. Si agregas páginas, actualiza la lista de publicación y las rutas de Nginx. El filtro no retira documentos de despliegues anteriores ni del historial de Git.

Para las tareas opcionales instala las herramientas con `npm install --prefix scripts`. Desde la raíz del proyecto usa `node scripts/photos.cjs` para convertir fotos nuevas y `node scripts/browser.cjs` para probar el contenedor con Edge. Las pruebas abren un perfil temporal y bloquean las solicitudes externas en la página.

Las copias de AOS, Font Awesome Free y SweetAlert2 están en `assets/vendor` con sus licencias.

## Fotos en producción
Configura IMGBB_API_KEY en Netlify para Functions y vuelve a desplegar. Usa una clave nueva y revoca la anterior en ImgBB. No guardes claves de subida en Git. La función verifica la sesión con Firebase y acepta JPG y PNG de hasta 4 MB. Ejecuta node scripts/test-upload.mjs para probar con servicios simulados.
