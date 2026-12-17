# Identidad de Albaida y Markab Studio

Albaida es el producto y Markab Studio es el estudio desarrollador. La versión funcional sigue siendo 0.3.0. Se conserva el mensaje **Conocer antes. Actuar a tiempo. Vivir mejor** y la arquitectura Django/estática existente.

## Recursos originales

Se inspeccionaron visualmente los ocho archivos de Logos/. Los logotipos completos suministrados para el producto dicen «Albaida Med»; se usan íntegros, mientras el nombre de interfaz y metadatos es Albaida. No se eliminó Med, se redibujaron figuras, se recolorearon imágenes ni se sustituyeron degradados.

| Original | Copia local en static/images/branding/ | Uso |
| --- | --- | --- |
| Logo_Markab.webp | markab-logo-normal.webp | Apertura e información del desarrollador, tema claro |
| Logo_Markab_Negativo.webp | markab-logo-negative.webp | Información del desarrollador en negativo |
| Isologo_Markab.webp | markab-symbol-normal.webp | Disponible para identificación compacta |
| Isologo_Markab_Negativo.webp | markab-symbol-negative.webp | Disponible para identificación compacta negativa |
| Logotipo Albaida Med.png | albaida-logo-normal.png | Bienvenida e información, tema claro |
| Logotipo Albaida Med_Negativo.png | albaida-logo-negative.png | Bienvenida e información, negativo |
| Isologo_Albaida.webp | albaida-symbol-normal.webp | Cabecera/navegación compacta |
| Isologo_Albaida_Negativo.webp | albaida-symbol-negative.webp | Cabecera/navegación compacta negativa |

Las copias conservan los bytes de los originales. Los hashes previos están en [originales-sha256.json](identidad-albaida/originales-sha256.json), y las dimensiones/muestras de borde en [inspeccion-recursos.json](identidad-albaida/inspeccion-recursos.json). Los logotipos de Albaida son 1254×1254 y el completo de Markab 1122×1402.

Los dos favicon PNG de 64×64 derivan de cada símbolo de Albaida. Solo se recortó margen exterior con caja x=280, y=50, ancho=700, alto=1140 y se redujo proporcionalmente dentro de 64×64. Esa caja conserva la figura completa. La imagen fuente se mantiene intacta. No se requieren Pillow ni otra biblioteca nueva para utilizar o exportar la app.

## Paleta oficial invariable

| Token de marca | Color |
| --- | --- |
| --brand-eucalyptus-deep | #205C58 |
| --brand-eucalyptus-soft | #82AD9D |
| --brand-honey | #C89B63 |
| --brand-forest | #24423F |
| --brand-ivory | #FBF7EF |
| --brand-sand | #E2D5BD |
| --brand-eucalyptus-light | #B3D0C4 |
| --brand-honey-light | #EDBA80 |

Degradados: marfil #FBF7EF → #E2D5BD; eucalipto #B3D0C4 → #82AD9D; miel #EDBA80 → #C89B63. Se definen como tokens sin modificar los degradados de los archivos gráficos.

## Aplicación semántica

Los colores de marca viven en static/css/branding.css. styles.css conserva medidas, componentes, preferencias y responsive y consume variables semánticas. La ilustración propia conserva su composición, con colores conectados a tokens; las imágenes de marca se usan sin filtros.

| Función | Claro | Negativo |
| --- | --- | --- |
| Fondo general | Marfil #FBF7EF | Bosque #24423F |
| Texto | Bosque #24423F | Marfil #FBF7EF |
| Acción principal y gráficos | Eucalipto profundo #205C58 | Eucalipto luminoso #B3D0C4 |
| Texto sobre acción | Marfil | Bosque |
| Acento | Miel #C89B63 | Miel y miel luminosa |
| Foco | Eucalipto profundo | Miel luminosa |

--surface, --surface-soft, --surface-deep, --text, --muted, --line, --control-border, --primary, --secondary, --on-primary, --accent, --focus, --chart, --info, --warning y --danger separan las funciones de la paleta. Estados de revisión y permisos conservan etiquetas; no dependen solo del color y no representan rangos médicos.

Las tonalidades auxiliares permiten contraste, separación de superficies, bordes y estados. Se documentan para no presentarlas como colores corporativos nuevos:

| Propósito | Claro | Negativo |
| --- | --- | --- |
| Tarjetas / superficies | #FFFDF8, #EDF0E5, #E2EADC | #2D504B, #365A53, #1C3834 |
| Texto secundario | #52645E | #D0DDD3 |
| Líneas y controles | #CDD6C9, #748C7F | #66897B, #A6C1B2 |
| Hover de acción | #174A47 | #CEE3D7 |
| Texto cálido y fondo de acento | #765321, #F2E7D4 | #EDBA80, #514A37 |
| Información / área del gráfico | #E9EFE7, #E2EDE2 | #294F46, #365F53 |
| Advertencia | #765321, #F7E8CD | #F5CD94, #50472E |
| Error | #97372D, #FAEAE4 | #FFC8BB, #603D36 |
| Pista de interruptor | #718C7F | Eucalipto suave oficial |
| Sombras | Bosque con alfa 26/0D | #0B2425 con alfa 80/40 |

La ilustración usa auxiliares #BCD0BD, #487C68, #547F68 y #436E5B en claro; #315A50, #527A65, #365F4D y #183C35 en negativo, además de los colores oficiales. Son tonos de paisaje, sin significado clínico.

No se usa miel/eucalipto suave como texto pequeño sobre marfil. Las acciones y sus textos tienen combinaciones semánticas con contraste; contraste reforzado vuelve el texto secundario principal y refuerza bordes.

## Fondos incorporados en imágenes

Los originales son opacos y presentan pequeñas variaciones de compresión/textura. Se muestreó una banda de diez píxeles del perímetro sin transformar colores:

- Logo Markab negativo: color más frecuente RGB(6,36,68), **#062444**. Se conserva para el área de ese logo negativo en información. La apertura usa ahora el normal sobre #FEFEFE, más próximo a las superficies claras de Albaida. El valor procede del recurso, no de una estimación de un color corporativo definitivo.
- Logo Albaida claro: #FCF6EF; negativo: #163F3C.
- Símbolo Albaida claro: #FDF6EE; negativo: #153D3A.
- Markab normal: #FEFEFE. El borde de control de omisión #94B4C9 es auxiliar de interfaz sobre el fondo marino.

Las áreas de marca integran estos fondos muestreados para evitar un borde artificial de imagen; no sustituyen el marfil o bosque del fondo general. Se conservan proporciones con object-fit: contain. El completo de Albaida mantiene su formato cuadrado también en móvil; no hereda el alto recortado de la ilustración anterior.

## Apertura independiente

Los tiempos efectivos están centralizados en brand.intro de scenarios.json: aparición 450 ms, permanencia 1250 ms, salida 500 ms; omisión 120 ms. Con prefers-reduced-motion: reduce no hay transiciones y la permanencia es 250 ms. No hay sonidos u otros efectos.

La capa aparece una vez por carga del documento, antes de usar la interfaz. Acepta clic o toque en cualquier zona, Escape, Enter y Espacio; La propia capa conserva el foco de teclado; no hay botón visible de omisión. Al salir cancela esperas/frames pendientes, retira la capa, restaura inert y enfoca main sin activar el control que hubiera detrás. Conserva el hash solicitado. La falta de imagen permite continuar. Hay una salvaguarda CSS finita de seis segundos para una capa que no llegara a ser controlada por JavaScript.

No se importa el motor, cambia el escenario ni repite la apertura al navegar, aplicar temas, cambiar de perspectiva, modificar preferencias o reiniciar el escenario. La bienvenida de Albaida sigue siendo una pantalla normal, sin una segunda introducción obligatoria.

## Temas y estado

Claro es el inicial, independientemente de la preferencia oscura del sistema. El radio Claro/Negativo está en Tu experiencia, accesible desde las tres perspectivas. Cambia data-theme en html, imágenes visibles, favicon, color-scheme y theme-color, sin recargar ni reconstruir registros/gráficos. Los SVG y tablas consumen tokens automáticamente.

El tema dura hasta recargar/cerrar el documento y no se almacena. Reiniciar el escenario conserva el tema. Restablecer preferencias vuelve a Claro junto a las cuatro opciones existentes. Las pestañas no se sincronizan.

## Verificación y distribución

`npm run test:branding` comprueba tiempos, omisión, fallo de imagen, conservación de estado, temas y matrices visuales/axe. `npm test` incluye esta suite además de motor, flujo conectado y regresión anterior. La evidencia queda en docs/identidad-albaida/ y las capturas en su subcarpeta capturas.

`python manage.py export_static --zip` copia todos los recursos a dist y reconstruye el ZIP. No se publicó remotamente ni se añadieron fuentes, servicios o bibliotecas obligatorias. La evaluación automática no equivale a conformidad WCAG integral; no se probaron dispositivos físicos ni lectores de pantalla en esta intervención.

Comprobación adicional de ciclo de vida: al salir del documento durante la apertura se finaliza la capa, además de cancelar sus esperas. Se despacharon pagehide/pageshow con persisted=true y se verificó que la UI queda operativa sin cierres duplicados (intro-lifecycle-results.json). Esto comprueba el manejador, sin afirmar cobertura nativa de la caché de navegación en otros navegadores.

## Ajuste de funcionamiento automático

La apertura utiliza el logo normal intacto y su fondo claro #FEFEFE. Al finalizar se inicia automáticamente el seguimiento, sin pulsar un botón. El guion de 12 eventos continúa en los siguientes días con nuevos IDs/fechas y conserva permisos e interacciones. El documento docs/actualizacion-automatica.txt describe el cambio posterior a la integración original de identidad.
