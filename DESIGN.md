# DESIGN.md — Estilo Apple, empresarial

Dirección fijada por el usuario: *"más al estilo de Apple, más empresarial"*. Sustituye al mundo anterior, el cuaderno de cuadrícula.

La página tiene superficies blancas y gris claro, tipografía del sistema grande y con tracking negativo, un solo azul de acción y un cierre oscuro.

## Tokens (styles.css `:root`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--text` | #1d1d1f | Texto principal y mosaico oscuro |
| `--text-2` | #6e6e73 | Subtítulos y descripciones |
| `--text-3` | #86868b | Datos terciarios (fechas secundarias, "45%") |
| `--bg` / `--bg-2` | #ffffff / #f5f5f7 | Secciones alternas; los mosaicos blancos van sobre gris |
| `--line` | #d2d2d7 | Separadores de tabla |
| `--blue-btn` | #0071e3 | Botón primario y acento |
| `--blue` | #0066cc | Enlaces de texto |
| `--dark` / `--dark-tile` | #000 / #1d1d1f | Sección de contacto y sus tarjetas |
| `--on-dark-2` | #a1a1a6 | Texto secundario sobre negro |

## Tipografía

- **Fuente:** pila del sistema: SF Pro en Apple, Segoe UI Variable en Windows.
- **Tracking por tamaño:**

| Tamaño | Tracking |
| --- | --- |
| Display | −0.035 a −0.045em |
| Títulos | −0.03em |
| Cuerpo | −0.01em |

- **Interlineado:** 1.0–1.07 en títulos grandes y 1.47 en el cuerpo.
- **Jerarquía:** se construye con peso, tamaño e interlineado juntos.

## Composición

1. **Hero centrado:** foto, nombre a 5.5rem, subtítulo gris, botón "Hablemos" y enlace "Descargar CV ›".
2. **Bento de resultados** sobre gris: 15+ años en el mosaico oscuro, 90%, 45%→80% y certificaciones. Todo sale del CV.
3. **Servicios** en tres columnas con icono de trazo y línea superior.
4. **Experiencia** como tabla con fecha a la izquierda y separadores finos.
5. **Formación** en dos bloques:
   - **Educación:** bento de 12 columnas. La ingeniería del IPN va en un mosaico oscuro grande con la línea 1990—1995; la licenciatura y los idiomas van a un lado y los cuatro cursos en fila.
   - **Certificaciones:** seis tarjetas con el logotipo oficial del emisor (Google, Microsoft, Adobe) sobre un mosaico blanco tipo app, y un contador de credenciales. IC3 usa el logotipo oficial descargado de certiport.pearsonvue.com (img/ic3-logo.png).
6. **Contacto** en negro:
   - Escritorio: cinco tarjetas.
   - Móvil: lista de filas.

## Ritmo claro / oscuro

Pedido del usuario: secciones negras como en Apple, para dar contraste.

Orden: portada (blanco) → manifiesto (negro) → resultados (gris) → servicios (negro) → experiencia (gris) → testimonios (negro) → formación (blanco) → contacto (negro).

- `.section--dark`: fondo #000, texto #f5f5f7, secundario #a1a1a6, enlaces y acentos #2997ff (el azul de Apple sobre negro).
- El manifiesto pasa de #424245 a blanco; la firma va de azul apagado a #2997ff.
- Tarjetas de testimonio en #1d1d1f; botones del carrusel en #333336.
- La barra se vuelve oscura (`rgba(22,22,23,.8)`, texto claro) cuando una sección negra toca su borde inferior.

## Materiales

- **Barra de navegación translúcida:** `blur(20px) saturate(180%)`. El borde aparece sólo al desplazar, como efecto de borde de scroll.
- **Toast translúcido:** se materializa con escala y desenfoque.
- **`prefers-reduced-transparency`:** las dos superficies pasan a ser sólidas.

## Movimiento

**Hero, al cargar.** Retrasos no uniformes, ease-out (0.23,1,0.32,1):

| Elemento | Retraso | Duración | Subida |
| --- | --- | --- | --- |
| Foto | 0 ms | 700 ms | 10px |
| Título | 60 ms | 800 ms | 22px |
| Subtítulo | 150 ms | 700 ms | 14px |
| CTAs | 220 ms | 600 ms | 8px |

**Mosaicos y servicios.** Aparecen una vez al entrar en pantalla: subida de 24px en 700 ms, con escalonado de 0 / 70 / 120 / 160 ms. Sin JavaScript todo es visible.

**Interacción y accesibilidad:**
- Al presionar: `scale(0.97)` en 100 ms (feedback al pointer-down).
- Los hover sólo se activan con `(hover: hover) and (pointer: fine)`.
- Con `prefers-reduced-motion`: sólo fundidos de opacidad, sin desplazamiento.

## Superficies del navegador

- `::selection` en azul #b3d7ff.
- Anillo de foco azul de 2px.
- Cifras tabulares en los números.

## Animaciones añadidas (v6)

| Elemento | Animación | Detalle |
| --- | --- | --- |
| Hero, "Soy ___" | La palabra rota (consultor, coach, capacitador, autor, orador) | Cada 2.2 s; entra con subida y desenfoque, sale hacia arriba. Se pausa con la pestaña oculta. |
| Manifiesto | Las palabras se encienden de gris a tinta según el scroll | Estilo página de producto Apple. |
| Portada | Se aleja al hacer scroll | `animation-timeline: scroll()`. |
| Resultados | Las cifras cuentan hacia arriba (easeOutExpo, 1.4 s) | La flecha 45→80 se dibuja; los chips entran en cascada. |
| Títulos | Pasan de desenfocados a nítidos | — |
| Servicios | Los iconos se dibujan con `stroke-dashoffset` | — |
| Experiencia | Una línea azul se llena con el scroll y enciende los puntos | — |
| Testimonios | Carrusel con scroll nativo y snap | Arrastre 1:1 con inercia; la tarjeta activa se aclara y escala; puntos tipo píldora. |
| Formación | Los mosaicos suben al entrar; la línea de años se dibuja y los iconos de certificación aparecen con un rebote de escala | Se elevan al pasar el ratón. |
| Formación continua | Banda infinita lineal (45 s) | Se pausa al pasar el ratón. |
| Barra | Indicador de la sección activa | — |
| Contacto | Las tarjetas se elevan al pasar el ratón | — |

Con `prefers-reduced-motion`, todo se queda en fundidos: sin desplazamientos, sin bucles y con la banda estática.

## Fuentes de contenido

- **CV 2026:** fechas principales.
- **LinkedIn** (leído el 7 dic 2026 con la sesión del usuario):
  - Extracto, puestos adicionales, Certiport 2018, LinkedIn Learning e idiomas.

  - Las 5 recomendaciones recibidas: Lorena Edith Ortega Esquivel (2022 y 2014), Edith Huerta Trejo (2014), Luis Alvaro (2014) y Fernando Fernández (2011). Sólo se corrigieron acentos y erratas.
