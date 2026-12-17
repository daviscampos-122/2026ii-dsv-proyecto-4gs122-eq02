# Biblioteca Universitaria — Proyecto Semestral (DSV)

Sitio web estático y accesible para la gestión informativa de préstamos a domicilio de una biblioteca universitaria, desarrollado como proyecto semestral de **Desarrollo de Software V** (UTP · Grupo 4GS122 · Equipo 02).

---

## Características principales

* **Navegación compartida (`docs/menu.html` + `menu.js`):** el menú del sitio se escribe una sola vez, se carga dinámicamente con `fetch` y marca la página activa con `aria-current="page"`.
* **Catálogo dinámico (`docs/catalogo.html` + `catalogo.js`):** construye la tabla «Colección General» desde `data/catalogo.json`, conserva los atributos semánticos `scope` y `headers`, resalta ejemplares agotados y muestra la fecha de actualización en formato legible (`<time datetime="...">`).
* **Gestión de préstamos y renovaciones (`docs/catalogo.html` + `prestamos.js`):** carga los préstamos desde `data/cuenta.json`, valida restricciones (adeudos, multas o límite de 3 renovaciones) y permite renovar sumando 7 días con aviso legible en español.
* **Solicitud de préstamo (`docs/prestamo.html`):** formulario accesible con validación progresiva sin marcar errores antes de interactuar.
* **Créditos del proyecto (`docs/creditos.html`):** información del equipo, descripción del proyecto, fuentes/licencias y nota de datos ficticios.
* **Diseño adaptable y accesible:** paleta Biblioteca Universitaria (azul / cobre) con soporte de modo claro y oscuro mediante variables CSS, enlace *«Saltar al contenido»* (`skip-link`) en todas las páginas y enfoque visible con teclado (`:focus-visible`).

---

## Estructura del proyecto

```text
2026ii-dsv-proyecto-4gs122-eq02/
├── README.md
└── docs/
    ├── index.html          # Portada: información de préstamo a domicilio
    ├── catalogo.html       # Catálogo general y «Mis préstamos»
    ├── prestamo.html       # Formulario para solicitar un préstamo
    ├── creditos.html       # Créditos del equipo y fuentes
    ├── menu.html           # Fragmento de navegación compartido
    ├── assets/
    │   ├── css/            # Estilos base, formularios, tablas y layout
    │   ├── js/             # menu.js, catalogo.js, prestamos.js
    │   ├── img/            # Recursos gráficos
    │   └── fonts/          # Fuentes locales
    └── data/
        ├── catalogo.json   # Datos ficticios de la colección
        └── cuenta.json     # Datos ficticios de préstamos del usuario