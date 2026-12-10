# Clean Cook — landing page

Sitio estático (HTML + CSS + JS, sin build). Para verlo localmente:

```
python3 -m http.server 8000
```

y abrir http://localhost:8000.

- `index.html` — estructura y textos
- `css/styles.css` — paleta, tipografías y layout
- `js/main.js` — efecto de la guillotina, comparador, comparativa, modelos y preguntas frecuentes

## Cambiar precios

Al principio de `js/main.js` está el bloque `PRECIOS`. Cambiando ahí se actualizan las cards y el precio de la portada:

- `antes` vacío (`''`) cuando termine el lanzamiento: desaparece el precio tachado y la etiqueta "Lanzamiento".
- `ahora` vacío (`''`): la card muestra "Precio por WhatsApp".
- `assets/` — logo, fotos e imágenes generadas; `assets/videos/` tiene los clips del video de Instagram
