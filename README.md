# Rosa Pastel: propuesta de sitio web

Página única para [Rosa Pastel](https://www.instagram.com/rosapastel_peru/), la cafetería saludable al paso de Pueblo Libre (Lima) enfocada en nutrición femenina. Cada producto termina en un pedido por WhatsApp con el mensaje ya escrito.

## La idea

- **Portada:** la fachada ilustrada de su bolsa de papel, con su logo, el número 301 y la pizarra "Combinamos amor & ciencia". Al bajar, la fachada se queda fija y entramos por la puerta de vidrio hasta la pared pintada del local, donde aparece Rosa.
- **Tu ciclo:** una rueda de 28 días a medio asomar en el borde derecho (arriba en celular) que gira mientras bajas. Cada fase (menstruación, folicular, ovulación, lútea) explica qué pasa, qué nutrientes ayudan y qué productos de Rosa Pastel encajan, con su botón de pedido. Arriba hay un formulario: la clienta pone la fecha de su última regla y cuánto suele durar su ciclo, y la página le dice en qué día y fase está, qué le conviene y lleva la rueda hasta su día. El cálculo se hace en el navegador; la fecha no se guarda ni se envía.
- **La carta:** un mundo de color por familia (galletas, matchas, panetones) con pastillas para cambiar de sabor, ingredientes flotando y un mundo aparte para el brownie con hierro.
- **Pizarra, reseñas y visítanos:** lo que sí lleva y lo que no lleva, los temas que más repiten sus 835 reseñas de Google y el mapa con horario.

Funciona en modo claro y oscuro, y respeta "reducir movimiento" del sistema (sin desplazamiento suave ni animaciones; la rueda salta de fase en fase).

## Cómo está hecho

Sitio estático: HTML, CSS y JavaScript. Las animaciones usan GSAP con ScrollTrigger y Lenis, incluidos en `assets/js/vendor/` (sin CDN). Fuentes propias en `assets/fonts/`: Gloock, Parisienne y Figtree.

`index.html` se arma con `build.py` a partir de `index.src.html`: ahí están los datos de las fases del ciclo, la carta con precios y la rueda en SVG. Para cambiar un precio o un producto, edita `build.py` y vuelve a correr:

```bash
python3 build.py
python3 -m http.server 8000   # y abre http://localhost:8000
```

## De dónde sale el contenido

Todo sale de sus redes oficiales, revisadas el 19 de diciembre de 2026 ([Instagram](https://www.instagram.com/rosapastel_peru/), [TikTok](https://www.tiktok.com/@rosapastelperu), [Facebook](https://www.facebook.com/rosapastelperu/)) y de su ficha de Google Maps: textos de Rosa, ingredientes, precios de su carta y destacados, y temas de las reseñas.

- El logo está vectorizado a partir de la foto de su bolsa. Para la versión oficial conviene pedir el archivo original (diseñado por Omar de La Hoz).
- La fachada, el interior y las fotos de producto con fondo recortado se generaron con IA (Higgsfield) usando sus fotos de Instagram como referencia. La foto de Rosa es un fotograma de su TikTok.

## Pendiente antes de que sea el sitio oficial

- Confirmar precios con Rosa (salen de su carta y destacados de Instagram).
- Permiso para usar sus fotos, o fotos en alta resolución y el logo original.
- Que una nutricionista revise los textos del ciclo (la página ya aclara que es una guía general y no reemplaza la consulta médica).
- Quitar `noindex` en `index.src.html` y `.htaccess` cuando tenga dominio propio.

## Publicar en Hostinger

Subir `index.html`, `.htaccess` y la carpeta `assets` a `public_html`. `build.py`, `index.src.html` y este README no hacen falta en el servidor.
