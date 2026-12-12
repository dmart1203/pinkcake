# Rosa Pastel: propuesta de sitio web

Maqueta de una sola página para [Rosa Pastel](https://www.instagram.com/rosapastel_peru/), cafetería saludable al paso en Pueblo Libre (Lima). Está pensada para el celular, que es de donde llega su público (Instagram, TikTok y Facebook), y cada producto termina en un pedido por WhatsApp con el mensaje ya escrito.

Sitio estático: HTML, CSS y JS sin dependencias ni paso de compilación.

## Contenido

| Sección | Qué muestra |
| --- | --- |
| Portada | Lema "Hechas con amor y ciencia", horario con aviso de abierto o cerrado (hora de Lima) y pedido por WhatsApp |
| Brownie con hierro | El producto estrella, precios y la máquina expendedora del Jockey Plaza |
| La carta | Galletas y brownies, y bebidas, con los precios de su carta en Instagram |
| Panetones | Ficha de cada sabor como la publican en redes: ingredientes, peso, precio y color de caja |
| Cómo lo hacemos | Masa madre, ingredientes, labrado a mano y horneado de madrugada |
| Rosa | La historia detrás de la marca |
| Reseñas | 4,7 en Google con 835 reseñas y los temas que más se repiten |
| Visítanos | Mapa, horario, máquina del Jockey Plaza y envíos |

## Fuentes del contenido

Todo sale de sus redes oficiales, revisadas el 12 de diciembre de 2026: [Instagram](https://www.instagram.com/rosapastel_peru/), [TikTok](https://www.tiktok.com/@rosapastelperu), [Facebook](https://www.facebook.com/rosapastelperu/) y su ficha de Google Maps. Las fotos son portadas de sus videos de TikTok, recortadas y convertidas a WebP.

## Pendiente antes de publicarlo como sitio oficial

- Reemplazar el logotipo tipográfico por el logo oficial (diseñado por Omar de La Hoz) en SVG.
- Confirmar con Rosa los precios de la carta (la imagen de su destacado tiene unas 15 semanas).
- Permiso para usar las fotos, o fotos en alta resolución entregadas por ella.
- Quitar `noindex` en `index.html` y `.htaccess` cuando el sitio pase a ser oficial y tenga dominio propio.

## Ver en local

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicar en Hostinger

Subir el contenido del repositorio (sin `README.md`) a `public_html` del sitio. El `.htaccess` incluido fuerza HTTPS y define caché para imágenes y fuentes.
