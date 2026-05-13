# AcadémIA — Sistema de Control de Notas

Sistema web académico completo para gestión y control de notas de estudiantes universitarios.

## Tecnologías

- **HTML5** — Estructura semántica
- **CSS3** — Estilos personalizados con variables CSS y animaciones
- **JavaScript Vanilla** — Lógica completa sin frameworks
- **Bootstrap 5** — Componentes UI y grilla responsive
- **Bootstrap Icons** — Íconos

## Estructura del Proyecto

```
proyecto-notas/
│
├── index.html              ← Punto de entrada principal
│
├── css/
│   └── estilos.css         ← Todos los estilos del sistema
│
├── js/
│   ├── calculos.js         ← Funciones de cálculo y clasificación
│   ├── estudiantes.js      ← CRUD, búsqueda, tabla y localStorage
│   ├── login.js            ← Autenticación y manejo de sesión
│   └── app.js              ← Inicialización, navegación, modo oscuro
│
├── assets/
│   ├── img/                ← Imágenes del proyecto
│   └── icons/              ← Íconos personalizados
│
└── README.md               ← Este archivo
```

## Cómo usar

1. Abre `index.html` directamente en cualquier navegador moderno.
2. Inicia sesión con:
   - **Usuario:** `admin`
   - **Contraseña:** `1234`
3. Navega por el menú lateral.

## Funcionalidades

### Login
- Validación de campos vacíos
- Validación de usuario incorrecto
- Validación de contraseña incorrecta
- Mostrar/ocultar contraseña
- Sesión persistida en localStorage

### Módulo Estudiantes
- **Registrar:** Código, nombre, curso y 4 notas (0–20)
- **Listar:** Tabla completa con todos los datos calculados
- **Buscar:** Por código, nombre y/o curso
- **Editar:** Modal de edición con validaciones
- **Eliminar:** Con confirmación
- **Exportar:** Descarga CSV

### Cálculos Automáticos
| Rango de Promedio | Clasificación |
|---|---|
| 18 – 20 | Excelente |
| 14 – 17 | Bueno |
| 11 – 13 | Regular |
| 0 – 10 | Deficiente |

- **Aprobado:** Promedio ≥ 11
- **Desaprobado:** Promedio < 11

### Dashboard
- Total de estudiantes
- Aprobados y desaprobados
- Promedio general
- Mejor estudiante
- Distribución de clasificaciones

### Reportes
- Resumen estadístico general
- Distribución visual por clasificación
- Ranking de estudiantes por promedio
- Rendimiento por curso

## Conceptos de programación cubiertos

| Concepto | Archivo | Ejemplo |
|---|---|---|
| `if/else` | `calculos.js`, `login.js` | Clasificación, validaciones |
| `switch` | `app.js`, `calculos.js` | Navegación, badges |
| `for` | `calculos.js`, `estudiantes.js` | Sumar notas, buscar |
| `while` | `calculos.js`, `estudiantes.js` | Buscar índice, estadísticas |
| `forEach` | `calculos.js`, `estudiantes.js` | Recorrer listas |
| Funciones | Todos | Cada operación en función separada |
| Arreglos | `estudiantes.js` | Lista de estudiantes |
| Matrices | `calculos.js` | Contadores, distribución |
| Búsqueda | `estudiantes.js` | `buscarAlumno()`, `buscarIndiceEstudiante()` |

## Características de diseño

- Dashboard universitario profesional
- Modo oscuro / claro con persistencia
- Diseño responsive (PC, tablet, celular)
- Glassmorphism en la pantalla de login
- Animaciones suaves en transiciones
- Paleta: Azul marino + Blanco + Dorado + Gris claro
- Tabla con colores dinámicos según rendimiento
- Badges con estados visuales

## localStorage

Los datos se guardan automáticamente en el navegador:
- `academiaNotes_v1` — Lista de estudiantes
- `academiaNotes_session` — Sesión activa
- `academia_theme` — Preferencia de tema (claro/oscuro)
