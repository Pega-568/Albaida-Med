# Albaida 0.3.0 — una historia de cuidado conectada

Demostrador con datos ficticios, desarrollado por Markab Studio. Un dispositivo simulado genera registros de Ana Mendoza; ella decide qué comparte; Elena acompaña mediante mensajes predefinidos e Isabel registra revisiones de la información autorizada. Las consecuencias aparecen en el inicio de Ana dentro de la misma pestaña.

La identidad oficial utiliza los recursos originales de Albaida y Markab Studio y la paleta Eucalipto y miel. Al cargar aparece la apertura clara de Markab, sin botón visible (unos 2,2 segundos, omisible por clic, toque, Escape, Enter o Espacio). No vuelve al navegar ni reiniciar el escenario. En Perfil → Tu experiencia se elige **Claro** o **Negativo** sin perder el estado funcional. El tema vuelve a Claro al cargar otro documento.

## Abrir la entrega

Abrir [dist/index.html](dist/index.html) junto a `dist/static/`, o extraer [demostrador-estatico.zip](demostrador-estatico.zip) y abrir su `index.html`. Funciona sin Django, base de datos, autenticación, servicios externos ni conexión a dispositivos. No separar el HTML de sus recursos.

El seguimiento empieza **automáticamente al finalizar la apertura**, desde las 06:45 del 14 de diciembre de 2026. Actualiza un evento cada cuatro segundos y, después de los 12 eventos del día, continúa en el siguiente día simulado. Conserva permisos, mensajes y revisiones; cada registro nuevo tiene fecha e identificador únicos. Hay 64 registros históricos iniciales. Pausar permite leer con calma y Reanudar solo aparece tras pausar; Siguiente evento es opcional. El descanso, el ritmo, la presión y la actividad mantienen frecuencias/contextos distintos.

Para comprobar HTTP y rutas bajo un subdirectorio:

```powershell
.\.venv\Scripts\python.exe -m http.server 4173 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:4173/dist/#bienvenida`. No se publicó una URL remota en esta entrega; el QR final depende de publicar y verificar el sitio.

## Desarrollar y reconstruir

Python 3.12 o compatible con Django fijado en requirements:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Abrir `http://127.0.0.1:8000/`. No se ejecutan migraciones: no existe base de datos. Después de modificar fuentes:

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py test
.\.venv\Scripts\python.exe manage.py export_static --zip
```

`--zip` reconstruye también `demostrador-estatico.zip` con los archivos de `dist/`. Sin esa opción se exporta solo la carpeta. `dist/` es generado: editar JSON, plantillas y static, no la copia. Usar una carpeta dedicada si se cambia `--output`; el exportador no elimina archivos obsoletos de un destino existente.

## Ejecutar pruebas

Con los servidores Django (8000) y estático (4173) en terminales separadas:

```powershell
npm ci
npx playwright install chromium
npm test
```

`npm test` ejecuta el motor sin navegador, el flujo conectado de 23 pasos, la regresión responsive/axe existente y las pruebas de apertura y ambos temas. Para separarlas:

```powershell
npm run test:model
npm run test:connected
npm run test:browser
npm run test:branding
```

Node es una herramienta de verificación, no una dependencia para usar la entrega. Las pruebas nuevas guardan resultados en `docs/v0.3.0/`; la regresión conserva `docs/browser-results.json` y `docs/screenshots/`. `DEMO_URL` cambia la base estática y `BROWSER_CHANNEL` el navegador disponible. El chequeo Django de la suite usa el puerto 8000 local.

## Recorrido de comprobación

1. En Ana, avanzar eventos y explorar las tendencias/tablas.
2. En Círculo, autorizar ritmo cardíaco a Elena y confirmar para ella.
3. Cambiar a familiar, seleccionar Ana y avanzar otro registro de ritmo.
4. Elegir una frase y confirmar acompañamiento.
5. Cambiar a profesional, seleccionar Ana y registrar una revisión.
6. Volver a Ana: se ven mensaje, revisión y estado de seguimiento.
7. Generar un registro autorizado nuevo: el seguimiento queda pendiente.
8. Revocar a Elena: sus valores, historia y tendencias desaparecen; Isabel conserva permisos propios.
9. Reiniciar desde Perfil: reloj pausado y escenario original completo.

## Documentación actual

- [Identidad de Albaida y Markab Studio](docs/identidad.md), [guía de integración](docs/identidad-albaida/LEEME.txt) y resultados en `docs/identidad-albaida/branding-results.json`.

- [Arquitectura](docs/arquitectura.md) y [motor/estado](docs/v0.3.0/motor-y-estado.md).
- [Navegación](docs/navegacion.md), [diagramas TXT](docs/v0.3.0/flujos.txt) y [Mermaid](docs/v0.3.0/flujo-conectado.mmd).
- [Matrices de permisos e interacciones](docs/v0.3.0/matrices.txt).
- [Pruebas](docs/pruebas.md), [cambios y límites](docs/v0.3.0/cambios-y-limitaciones.md).
- [Exposición y respaldo](docs/exposicion.md), [identidad adaptable](docs/identidad.md) y [publicación](docs/publicacion.md).

La revisión integral anterior en `docs/revision-flujos/` describe **0.2.0** y se conserva como histórico. Las fuentes anteriores y los dos intentos de línea base quedan en `docs/v0.3.0/baseline/`.

Los permisos son reglas de visualización ficticias: el archivo contiene el escenario completo y permite cambiar de papel libremente. No son seguridad para datos reales. El estado vive en memoria, es independiente por pestaña y se pierde al recargar. No hay servicios médicos, envío real, sensores conectados ni almacenamiento persistente.
