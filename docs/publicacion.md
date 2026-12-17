# Publicar mediante GitHub Pages

La carpeta estática de Albaida 0.3.0 está preparada. Este trabajo no publica el sitio ni crea un repositorio remoto. La carpeta local recibida no tenía historial Git.

Antes de publicar, ejecutar `python manage.py check`, `python manage.py test`, las suites Node con `npm test` y `python manage.py export_static --zip`. Esta última orden actualiza también el archivo trasladable `demostrador-estatico.zip`. Mantener `index.html`, `.nojekyll` y `static/` juntos. La entrega carga primero `simulation.js` y luego `app.js`; ambos son necesarios para la experiencia conectada.

## Publicación con el flujo incluido

1. Crear un repositorio en GitHub y subir el proyecto, respetando `.gitignore`. No subir `.venv`, `node_modules`, temporales ni `.env`.
2. En **Settings → Pages → Build and deployment → Source**, seleccionar **GitHub Actions**.
3. Subir `.github/workflows/pages.yml` a la rama predeterminada. El flujo se ejecuta manualmente: **Actions → Publicar demostrador → Run workflow**.
4. El flujo instala Python y Django, ejecuta las pruebas Django, exporta `dist`, sube solo esa carpeta y la publica en el entorno `github-pages`. No publica Python ni requiere Django en producción.
5. La URL aparece en el resultado del despliegue y en Settings → Pages. Abrirla desde el teléfono y probar también `#tendencias`, `#familia/ana` y `#informe`.
6. Generar el QR con la URL pública verificada. Para el concurso se recomienda el enlace a bienvenida. Conservar una copia local de `dist/` y las capturas de respaldo.

El flujo no se dispara por cada edición local ni por un push: la publicación se solicita expresamente desde Actions. Las pruebas completas de navegador se ejecutan localmente con `npm test`; el flujo de publicación ejecuta las pruebas de Django.

## Alternativa con una rama estática

Subir únicamente el contenido de `dist/` a la raíz de una rama destinada al sitio. En Pages, elegir **Deploy from a branch**, esa rama y **/(root)**. `index.html`, `.nojekyll` y `static/` deben quedar juntos en la raíz publicada. No seleccionar la carpeta `docs/` del proyecto, que contiene documentación y capturas.

Los enlaces relativos permiten publicar tanto en `https://USUARIO.github.io/REPOSITORIO/` como en un dominio propio. No modificar las rutas hash por rutas como `/tendencias/`: esas rutas necesitan otro esquema de exportación.

Instrucciones contrastadas con la [configuración oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) y sus [flujos personalizados](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). La cuenta y el repositorio deben permitir GitHub Pages.
