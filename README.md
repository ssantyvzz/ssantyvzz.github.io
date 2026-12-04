# Portafolio · Santiago Velazquez Cano

Sitio personal con mi perfil, experiencia, habilidades y proyectos: [ssantyvzz.github.io](https://ssantyvzz.github.io)

## Características

- Diseño con tarjetas redondeadas y efecto de cristal líquido
- Modo claro y oscuro (respeta el tema del sistema y recuerda tu elección)
- Responsive, con menú móvil y animaciones que respetan `prefers-reduced-motion`
- HTML, CSS y JavaScript sin frameworks ni dependencias de build

## Estructura

```
index.html
public/
├── styles.css
├── script.js
├── CV_Santiago_Velazquez_Cano.pdf
└── img/
```

## Ejecutar en local

Las rutas empiezan en `/public/`, así que sirve la carpeta desde la raíz:

```bash
python -m http.server 8000
# abre http://localhost:8000
```

## Despliegue

Se publica con **GitHub Pages**: cada `push` a `main` actualiza el sitio.