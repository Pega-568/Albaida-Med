# Arquitectura de Albaida 0.3.0

Se conserva Django como entorno de desarrollo y motor de exportación. La entrega es un único HTML con CSS, SVG y dos scripts locales, sin APIs ni base de datos.

```text
demo/data/scenarios.json       Única configuración: personas, vínculos, métricas,
                              64 registros iniciales, 12 eventos, permisos,
                              cita, mensajes y nota de revisión
demo/views.py                 Contexto; deriva personal/profesional/vinculados
                              de las personas y relaciones del JSON
templates/base.html           Contenedor, navegación, reloj, diálogo y JSON integrado
templates/personal/           Seguimiento e interacciones de Ana
templates/family/             Personas vinculadas y detalle autorizado
templates/professional/       Selección de Ana, revisión e informe filtrado
static/js/simulation.js       Estado, reloj único, eventos, consultas de permiso,
                              mensajes, cobertura de revisión y reinicio
static/js/app.js              Enrutador hash, acciones y renderizado de ese estado
static/css/styles.css         Tokens/componentes existentes y extensiones acotadas
demo/management/commands/
  export_static.py            HTML relativo, copia static, .nojekyll, ZIP opcional
tests/simulation.cjs          Invariantes del motor con reloj sustituible
tests/connected.cjs           Flujo de 23 pasos, filtros, revisión, foco y axe
tests/browser.cjs             Regresión de 21 URL y seis resoluciones
demo/tests.py                 Render, datos, marca, exportación y archivo ZIP
```

`simulation.js` se carga antes de `app.js` mediante `defer`; también expone su API por CommonJS para probarla con Node sin dependencias de interfaz. No se incorporó un framework ni otro proceso de aplicación.

El controlador es la fuente del estado mutable compartido. Personas/vínculos y registros se clonan para cada documento; `latest` se deriva del historial. Las tres perspectivas usan `visibleRecords()` y `series()`. No existe una copia de salud por perspectiva ni una serie sintética separada del historial.

Las fechas y los valores visibles se obtienen de registros con identidad, hora, unidad, fuente y contexto. Los rangos de 7/30/90 días se calculan respecto al reloj del escenario. Un evento no autorizado no actualiza el último registro autorizado de la destinataria. El JSON completo continúa inspeccionable en el archivo, como ficción.

La revisión es cobertura de IDs autorizados, no un diagnóstico ni un resumen de valores guardado. Su estado se recalcula cuando cambian registros o permisos. Las entradas históricas profesionales se intersectan con la autorización actual para no conservar categorías revocadas en informes visibles.

El editor mantiene un borrador de una persona y protege el cambio de destinataria con opciones explícitas. Confirmar siempre nombra a la persona y requiere casilla. La vinculación permanece con cero categorías. Mensajes seleccionados/confirmados y revisiones generan interacciones con secuencia estable para Ana.

El reloj usa un único vencimiento de `setTimeout`, cancelable al pausar/reiniciar y continuado en el siguiente día simulado. Renderizar/navegar no crea relojes. Los temporizadores de avisos y redimensionamiento son auxiliares, no avanzan el escenario.

El renderizador conserva foco de controles y apertura de historiales durante actualizaciones. Los nuevos registros no cambian ruta ni generan anuncios individuales. Preferencias y recorridos forman parte del estado temporal. No hay cookies, almacenamiento web ni sincronización entre pestañas.

La exportación usa el mismo contexto y recursos `./static/`. `export_static --zip` añade un ZIP con rutas relativas a su raíz; el sitio remoto solo necesita los archivos de dist. El flujo Pages sigue siendo manual y ejecuta las pruebas Django; las suites Node/navegador se ejecutan localmente.

La especificación completa del estado, eventos y revisión está en [motor-y-estado.md](v0.3.0/motor-y-estado.md).

## Identidad y apertura

`static/js/branding.js` controla únicamente tema y apertura. Lee la configuración de marca del JSON, sin importar ni modificar el motor. Se carga antes de los scripts funcionales. `static/css/branding.css` define la paleta, tokens semánticos, imágenes por tema y la apertura; styles.css conserva las disposiciones y componentes. Los ocho archivos de `static/images/branding/` son copias exactas de Logos/. Los favicon PNG son adaptaciones fieles del símbolo con recorte exclusivo de margen vacío.

El tema vive en el documento HTML y permanece al reiniciar internamente el escenario; Restablecer preferencias vuelve al tema claro. No se añade almacenamiento. La apertura bloquea temporalmente las regiones de aplicación con inert, permite omisión y devuelve el foco a main. Sus temporizadores se cancelan al salir; son independientes del reloj de simulación.

El modo actual activa autoplay y repeat en el escenario. La app espera al final de la apertura para arrancar el único reloj. Cada vuelta del guion añade un día y sufijos de ID sin borrar registros, permisos, interacciones o revisiones. El modo finito sigue disponible mediante configuración explícita para pruebas.
