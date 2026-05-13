/**
 * app.js
 * Inicialización general, navegación, modo oscuro y eventos globales.
 * AcadémIA — Sistema de Control de Notas
 */

/* =====================================================
   INICIALIZACIÓN AL CARGAR LA PÁGINA
   ===================================================== */

document.addEventListener("DOMContentLoaded", function() {
  // 1. Inicializar login
  inicializarLogin();

  // 2. Aplicar tema guardado (antes de mostrar cualquier UI)
  aplicarTemaGuardado();

  // 3. Si hay sesión activa, saltar al sistema directamente
  if (verificarSesion()) {
    document.getElementById("loginScreen").classList.add("d-none");
    document.getElementById("mainSystem").classList.remove("d-none");
    inicializarSistema();
  }
});

/* =====================================================
   INICIALIZACIÓN DEL SISTEMA PRINCIPAL
   ===================================================== */

/**
 * Configura todos los eventos del sistema principal.
 * Se llama después de un login exitoso o al restaurar sesión.
 */
function inicializarSistema() {
  // Cargar datos desde localStorage
  cargarDesdeLocalStorage();

  // Configurar navegación
  configurarNavegacion();

  // Configurar formulario de registro
  configurarFormularioRegistro();

  // Configurar búsqueda
  configurarBusqueda();

  // Configurar botones globales
  configurarBotonesGlobales();

  // Configurar sidebar responsive
  configurarSidebar();

  // Renderizar datos iniciales
  renderTabla();
  actualizarDashboard();
  renderizarReportes();

  // Navegar al dashboard por defecto
  navegarA("dashboard");
}

/* =====================================================
   NAVEGACIÓN POR SECCIONES
   ===================================================== */

/**
 * Configura los eventos de click en los items del sidebar.
 */
function configurarNavegacion() {
  const navItems = document.querySelectorAll(".nav-item[data-section]");

  navItems.forEach(function(item) {
    item.addEventListener("click", function(e) {
      e.preventDefault();
      const seccion = this.getAttribute("data-section");
      navegarA(seccion);

      // Cerrar sidebar en mobile al navegar
      if (window.innerWidth <= 768) {
        cerrarSidebarMobile();
      }
    });
  });
}

/**
 * Navega a una sección del sistema.
 * Usa un switch para manejar las acciones específicas de cada sección.
 * @param {string} seccion - ID de la sección
 */
function navegarA(seccion) {
  // Ocultar todas las secciones
  const secciones = document.querySelectorAll(".content-section");
  secciones.forEach(function(s) {
    s.classList.remove("active-section");
  });

  // Quitar active de todos los nav-items
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(function(item) {
    item.classList.remove("active");
  });

  // Activar la sección correspondiente
  switch (seccion) {
    case "dashboard":
      activarSeccion("sectionDashboard", "Dashboard");
      actualizarDashboard();
      break;

    case "registrar":
      activarSeccion("sectionRegistrar", "Registrar Estudiante");
      break;

    case "estudiantes":
      activarSeccion("sectionEstudiantes", "Estudiantes");
      renderTabla();
      break;

    case "buscar":
      activarSeccion("sectionBuscar", "Buscar Estudiante");
      // Limpiar resultados anteriores
      document.getElementById("buscarResultados").innerHTML = "";
      break;

    case "reportes":
      activarSeccion("sectionReportes", "Reportes Académicos");
      renderizarReportes();
      break;

    default:
      activarSeccion("sectionDashboard", "Dashboard");
  }

  // Marcar nav-item activo
  const navActivo = document.querySelector(`.nav-item[data-section="${seccion}"]`);
  if (navActivo) navActivo.classList.add("active");
}

/**
 * Activa una sección del DOM y actualiza el título del topbar.
 * @param {string} idSeccion
 * @param {string} titulo
 */
function activarSeccion(idSeccion, titulo) {
  const seccion = document.getElementById(idSeccion);
  if (seccion) seccion.classList.add("active-section");

  const topbarTitle = document.getElementById("topbarTitle");
  if (topbarTitle) topbarTitle.textContent = titulo;
}

/* =====================================================
   FORMULARIO DE REGISTRO
   ===================================================== */

/**
 * Configura los eventos del formulario de registro de estudiantes.
 */
function configurarFormularioRegistro() {
  const btnRegistrar = document.getElementById("btnRegistrar");
  const btnLimpiar   = document.getElementById("btnLimpiar");

  if (btnRegistrar) {
    btnRegistrar.addEventListener("click", function() {
      procesarRegistro();
    });
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener("click", function() {
      limpiarFormularioRegistro();
    });
  }
}

/**
 * Procesa el envío del formulario de registro.
 */
function procesarRegistro() {
  const codigo = document.getElementById("fCodigo").value;
  const nombre = document.getElementById("fNombre").value;
  const curso  = document.getElementById("fCurso").value;
  const notas  = [
    document.getElementById("fN1").value,
    document.getElementById("fN2").value,
    document.getElementById("fN3").value,
    document.getElementById("fN4").value
  ];

  const resultado = registrarAlumno(codigo, nombre, curso, notas);

  const alertaDiv = document.getElementById("formAlert");

  if (resultado.ok) {
    alertaDiv.className = "alert-success-custom mb-3";
    alertaDiv.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${resultado.mensaje}`;
    limpiarFormularioRegistro();

    // Actualizar vistas
    renderTabla();
    actualizarDashboard();
    renderizarReportes();

    mostrarToast(resultado.mensaje, "success");

    // Ocultar alerta tras 4 segundos
    setTimeout(function() {
      alertaDiv.className = "d-none mb-3";
    }, 4000);

  } else {
    alertaDiv.className = "alert-danger-custom mb-3";
    alertaDiv.innerHTML = `<i class="bi bi-exclamation-triangle-fill"></i> ${resultado.mensaje}`;
  }
}

/**
 * Limpia todos los campos del formulario de registro.
 */
function limpiarFormularioRegistro() {
  const campos = ["fCodigo", "fNombre", "fCurso", "fN1", "fN2", "fN3", "fN4"];
  campos.forEach(function(id) {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
}

/* =====================================================
   BÚSQUEDA AVANZADA
   ===================================================== */

/**
 * Configura los eventos de búsqueda.
 */
function configurarBusqueda() {
  const btnBuscar = document.getElementById("btnBuscar");
  const btnLimpiarBusqueda = document.getElementById("btnLimpiarBusqueda");
  const buscarInput = document.getElementById("buscarInput");
  const quickSearch = document.getElementById("quickSearch");

  // Búsqueda avanzada
  if (btnBuscar) {
    btnBuscar.addEventListener("click", function() {
      ejecutarBusqueda();
    });
  }

  // Buscar con Enter
  if (buscarInput) {
    buscarInput.addEventListener("keydown", function(e) {
      if (e.key === "Enter") ejecutarBusqueda();
    });
  }

  // Limpiar búsqueda
  if (btnLimpiarBusqueda) {
    btnLimpiarBusqueda.addEventListener("click", function() {
      if (buscarInput) buscarInput.value = "";
      const cursoFiltro = document.getElementById("buscarCurso");
      if (cursoFiltro) cursoFiltro.value = "";
      document.getElementById("buscarResultados").innerHTML = "";
    });
  }

  // Búsqueda rápida en la tabla
  if (quickSearch) {
    quickSearch.addEventListener("input", function() {
      filtrarTablaRapido(this.value);
    });
  }
}

/**
 * Ejecuta la búsqueda avanzada y muestra los resultados.
 */
function ejecutarBusqueda() {
  const texto = document.getElementById("buscarInput").value;
  const curso  = document.getElementById("buscarCurso").value;

  const resultados = buscarAlumno(texto, curso);
  renderResultadosBusqueda(resultados);
}

/* =====================================================
   BOTONES GLOBALES
   ===================================================== */

/**
 * Configura el resto de botones globales del sistema.
 */
function configurarBotonesGlobales() {
  // Cerrar sesión
  const btnLogout = document.getElementById("btnLogout");
  if (btnLogout) {
    btnLogout.addEventListener("click", function() {
      cerrarSesion();
    });
  }

  // Modo oscuro
  const btnDarkMode = document.getElementById("btnDarkMode");
  if (btnDarkMode) {
    btnDarkMode.addEventListener("click", function() {
      alternarModoOscuro();
    });
  }

  // Guardar edición del modal
  const btnGuardarEdicion = document.getElementById("btnGuardarEdicion");
  if (btnGuardarEdicion) {
    btnGuardarEdicion.addEventListener("click", function() {
      procesarEdicion();
    });
  }

  // Exportar CSV
  const btnExportCSV = document.getElementById("btnExportCSV");
  if (btnExportCSV) {
    btnExportCSV.addEventListener("click", function() {
      exportarCSV();
    });
  }
}

/**
 * Procesa el guardado de la edición desde el modal.
 */
function procesarEdicion() {
  const resultado = guardarEdicionEstudiante();
  const alertaEdit = document.getElementById("editAlert");

  if (resultado.ok) {
    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById("modalEditar"));
    if (modal) modal.hide();

    // Actualizar todo
    renderTabla();
    actualizarDashboard();
    renderizarReportes();

    mostrarToast("Estudiante actualizado correctamente.", "success");
  } else {
    alertaEdit.className = "alert-danger-custom mb-3";
    alertaEdit.innerHTML = `<i class="bi bi-exclamation-triangle-fill"></i> ${resultado.mensaje}`;
  }
}

/* =====================================================
   DASHBOARD: ESTADÍSTICAS
   ===================================================== */

/**
 * Actualiza las tarjetas de estadísticas del dashboard.
 * Usa las funciones de calculos.js.
 */
function actualizarDashboard() {
  const reporte = generarReporte(estudiantes);

  // Actualizar contadores con animación
  animarContador("statTotal",        reporte.total);
  animarContador("statAprobados",    reporte.aprobados);
  animarContador("statDesaprobados", reporte.desaprobados);

  // Promedio general
  const elProm = document.getElementById("statPromedio");
  if (elProm) {
    elProm.textContent = reporte.total > 0 ? reporte.promedioGeneral : "—";
  }

  // Mejor alumno
  renderMejorAlumno(reporte.mejor);

  // Distribución
  renderDistribucion(reporte.distribClas, reporte.total);
}

/**
 * Anima el contador de una tarjeta de estadística.
 * @param {string} id
 * @param {number} valor
 */
function animarContador(id, valor) {
  const el = document.getElementById(id);
  if (!el) return;

  const inicio = parseInt(el.textContent) || 0;
  const duracion = 500;
  const inicio_ms = performance.now();

  function actualizar(ts) {
    const progreso = Math.min((ts - inicio_ms) / duracion, 1);
    const actual = Math.floor(inicio + (valor - inicio) * progreso);
    el.textContent = actual;
    if (progreso < 1) requestAnimationFrame(actualizar);
    else el.textContent = valor;
  }

  requestAnimationFrame(actualizar);
}

/**
 * Renderiza la tarjeta del mejor alumno en el dashboard.
 * @param {Object|null} alumno
 */
function renderMejorAlumno(alumno) {
  const contenedor = document.getElementById("mejorAlumnoCard");
  if (!contenedor) return;

  if (!alumno) {
    contenedor.innerHTML = `<p class="text-muted fst-italic">No hay estudiantes registrados.</p>`;
    return;
  }

  const prom = calcularPromedio(alumno.notas);
  const clas = clasificacion(prom);
  const clasBadge = classBadgeClasificacion(clas);

  contenedor.innerHTML = `
    <div class="mejor-alumno-info">
      <div class="mejor-avatar"><i class="bi bi-trophy-fill"></i></div>
      <div class="mejor-data">
        <h5>${alumno.nombre}</h5>
        <p>${alumno.codigo} — ${alumno.curso}</p>
        <div class="d-flex align-items-center gap-2 mt-1">
          <span style="font-size:1.4rem;font-weight:700;color:var(--gold)">${prom}</span>
          <span class="badge-estado ${clasBadge}">${clas}</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Renderiza la distribución de clasificaciones en el dashboard.
 * @param {Object} distrib
 * @param {number} total
 */
function renderDistribucion(distrib, total) {
  const contenedor = document.getElementById("distribucionCard");
  if (!contenedor) return;

  if (total === 0) {
    contenedor.innerHTML = `<p class="text-muted fst-italic">No hay datos disponibles.</p>`;
    return;
  }

  // Datos de clasificaciones: [nombre, color, clave]
  const clasifs = [
    ["Excelente", "#c9a84c", "Excelente"],
    ["Bueno",     "#253f7a", "Bueno"],
    ["Regular",   "#5a5acc", "Regular"],
    ["Deficiente","#c0392b", "Deficiente"]
  ];

  let html = '<ul class="reporte-list">';

  clasifs.forEach(function(item) {
    const nombre = item[0];
    const color  = item[1];
    const clave  = item[2];
    const count  = distrib[clave] || 0;
    const pct    = total > 0 ? Math.round((count / total) * 100) : 0;

    html += `
      <li>
        <span class="item-label" style="width:90px">${nombre}</span>
        <div class="progress-bar-custom">
          <div class="progress-bar-fill" style="width:${pct}%;background:${color}"></div>
        </div>
        <span style="width:60px;text-align:right;font-weight:600">${count} (${pct}%)</span>
      </li>
    `;
  });

  html += '</ul>';
  contenedor.innerHTML = html;
}

/* =====================================================
   REPORTES
   ===================================================== */

/**
 * Genera y renderiza los reportes académicos completos.
 * Usa matrices y objetos para organizar los datos.
 */
function renderizarReportes() {
  const contenedor = document.getElementById("reportesContent");
  if (!contenedor) return;

  if (estudiantes.length === 0) {
    contenedor.innerHTML = `
      <div class="col-12 text-center text-muted py-5">
        <i class="bi bi-bar-chart-line fs-1 d-block mb-3 opacity-50"></i>
        <p>No hay datos suficientes para generar reportes.</p>
      </div>
    `;
    return;
  }

  const reporte = generarReporte(estudiantes);
  const stats   = estadisticasNotas(estudiantes);
  const ranking = ordenarPorPromedio(estudiantes);

  let html = "";

  // ---- Card 1: Resumen general ----
  html += `
    <div class="col-12 col-lg-6">
      <div class="reporte-card h-100">
        <p class="reporte-title"><i class="bi bi-clipboard-data text-primary"></i> Resumen General</p>
        <ul class="reporte-list">
          <li><span class="item-label">Total estudiantes</span><strong>${reporte.total}</strong></li>
          <li><span class="item-label">Aprobados</span>
            <span style="color:var(--success);font-weight:600">${reporte.aprobados}
              (${reporte.total > 0 ? Math.round(reporte.aprobados/reporte.total*100) : 0}%)
            </span>
          </li>
          <li><span class="item-label">Desaprobados</span>
            <span style="color:var(--danger);font-weight:600">${reporte.desaprobados}
              (${reporte.total > 0 ? Math.round(reporte.desaprobados/reporte.total*100) : 0}%)
            </span>
          </li>
          <li><span class="item-label">Promedio general</span><strong>${reporte.promedioGeneral}</strong></li>
          <li><span class="item-label">Nota más alta</span><strong style="color:var(--gold)">${stats.max}</strong></li>
          <li><span class="item-label">Nota más baja</span><strong style="color:var(--danger)">${stats.min}</strong></li>
        </ul>
      </div>
    </div>
  `;

  // ---- Card 2: Distribución por clasificación ----
  html += `
    <div class="col-12 col-lg-6">
      <div class="reporte-card h-100">
        <p class="reporte-title"><i class="bi bi-pie-chart text-warning"></i> Clasificaciones</p>
        <ul class="reporte-list">
  `;

  const clasifColors = {
    Excelente: "#c9a84c",
    Bueno:     "#253f7a",
    Regular:   "#5a5acc",
    Deficiente:"#c0392b"
  };

  for (const clave in reporte.distribClas) {
    const count = reporte.distribClas[clave];
    const pct   = reporte.total > 0 ? Math.round((count / reporte.total) * 100) : 0;
    html += `
      <li>
        <span class="item-label">${clave}</span>
        <div class="progress-bar-custom">
          <div class="progress-bar-fill" style="width:${pct}%;background:${clasifColors[clave] || '#999'}"></div>
        </div>
        <span style="width:70px;text-align:right;font-weight:600">${count} (${pct}%)</span>
      </li>
    `;
  }

  html += `</ul></div></div>`;

  // ---- Card 3: Ranking de estudiantes ----
  html += `
    <div class="col-12">
      <div class="reporte-card">
        <p class="reporte-title"><i class="bi bi-trophy text-warning"></i> Ranking de Estudiantes (por promedio)</p>
        <div class="table-responsive">
          <table class="tabla-moderna">
            <thead>
              <tr>
                <th>#</th><th>Código</th><th>Nombre</th><th>Curso</th>
                <th>Promedio</th><th>Estado</th><th>Clasificación</th>
              </tr>
            </thead>
            <tbody>
  `;

  // Usar for con índice para la posición en el ranking
  for (let i = 0; i < ranking.length; i++) {
    const est   = ranking[i];
    const prom  = calcularPromedio(est.notas);
    const estado = estadoAlumno(prom);
    const clas   = clasificacion(prom);

    // Medalla para top 3
    let medalla = "";
    if (i === 0) medalla = "🥇";
    else if (i === 1) medalla = "🥈";
    else if (i === 2) medalla = "🥉";
    else medalla = (i + 1) + "°";

    html += `
      <tr>
        <td><strong>${medalla}</strong></td>
        <td>${est.codigo}</td>
        <td>${est.nombre}</td>
        <td>${est.curso}</td>
        <td><span class="nota-highlight ${classNota(clas)}">${prom}</span></td>
        <td><span class="badge-estado ${classBadgeEstado(estado)}">${estado}</span></td>
        <td><span class="badge-estado ${classBadgeClasificacion(clas)}">${clas}</span></td>
      </tr>
    `;
  }

  html += `</tbody></table></div></div></div>`;

  // ---- Card 4: Reporte por cursos ----
  html += `
    <div class="col-12">
      <div class="reporte-card">
        <p class="reporte-title"><i class="bi bi-book text-primary"></i> Rendimiento por Curso</p>
        <div class="table-responsive">
          <table class="tabla-moderna">
            <thead>
              <tr>
                <th>Curso</th><th>Total</th><th>Aprobados</th>
                <th>Desaprobados</th><th>Promedio Curso</th><th>% Aprobación</th>
              </tr>
            </thead>
            <tbody>
  `;

  for (const curso in reporte.porCurso) {
    const datos = reporte.porCurso[curso];
    const promCurso = datos.total > 0
      ? Math.round((datos.sumaPromedios / datos.total) * 100) / 100
      : 0;
    const pctAprobados = datos.total > 0
      ? Math.round((datos.aprobados / datos.total) * 100)
      : 0;

    html += `
      <tr>
        <td><strong>${curso}</strong></td>
        <td>${datos.total}</td>
        <td style="color:var(--success);font-weight:600">${datos.aprobados}</td>
        <td style="color:var(--danger);font-weight:600">${datos.total - datos.aprobados}</td>
        <td><strong>${promCurso}</strong></td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="progress-bar-custom" style="flex:1">
              <div class="progress-bar-fill" style="width:${pctAprobados}%;background:var(--success)"></div>
            </div>
            <span style="width:38px;font-size:.8rem;font-weight:600">${pctAprobados}%</span>
          </div>
        </td>
      </tr>
    `;
  }

  html += `</tbody></table></div></div></div>`;

  contenedor.innerHTML = html;
}

/* =====================================================
   MODO OSCURO
   ===================================================== */

/**
 * Alterna entre modo claro y modo oscuro.
 */
function alternarModoOscuro() {
  const htmlEl = document.documentElement;
  const actual = htmlEl.getAttribute("data-theme");

  if (actual === "dark") {
    htmlEl.setAttribute("data-theme", "light");
    localStorage.setItem("academia_theme", "light");
    actualizarIconoTema("light");
  } else {
    htmlEl.setAttribute("data-theme", "dark");
    localStorage.setItem("academia_theme", "dark");
    actualizarIconoTema("dark");
  }
}

/**
 * Actualiza el ícono y texto del botón de modo oscuro.
 * @param {string} tema
 */
function actualizarIconoTema(tema) {
  const icon  = document.getElementById("darkIcon");
  const label = document.getElementById("darkLabel");

  if (tema === "dark") {
    if (icon)  icon.className = "bi bi-sun-fill";
    if (label) label.textContent = "Modo Claro";
  } else {
    if (icon)  icon.className = "bi bi-moon-fill";
    if (label) label.textContent = "Modo Oscuro";
  }
}

/**
 * Aplica el tema guardado en localStorage al cargar la página.
 */
function aplicarTemaGuardado() {
  const tema = localStorage.getItem("academia_theme") || "light";
  document.documentElement.setAttribute("data-theme", tema);
  actualizarIconoTema(tema);
}

/* =====================================================
   SIDEBAR RESPONSIVE
   ===================================================== */

/**
 * Configura el sidebar para pantallas móviles.
 */
function configurarSidebar() {
  const toggleBtn = document.getElementById("sidebarToggle");
  const sidebar   = document.getElementById("sidebar");

  // Crear overlay si no existe
  let overlay = document.getElementById("sidebarOverlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "sidebarOverlay";
    overlay.className = "sidebar-overlay";
    document.body.appendChild(overlay);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function() {
      if (sidebar.classList.contains("open")) {
        cerrarSidebarMobile();
      } else {
        abrirSidebarMobile();
      }
    });
  }

  // Cerrar al hacer clic en el overlay
  overlay.addEventListener("click", function() {
    cerrarSidebarMobile();
  });
}

/**
 * Abre el sidebar en modo mobile.
 */
function abrirSidebarMobile() {
  const sidebar  = document.getElementById("sidebar");
  const overlay  = document.getElementById("sidebarOverlay");
  if (sidebar)  sidebar.classList.add("open");
  if (overlay)  overlay.classList.add("active");
}

/**
 * Cierra el sidebar en modo mobile.
 */
function cerrarSidebarMobile() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  if (sidebar)  sidebar.classList.remove("open");
  if (overlay)  overlay.classList.remove("active");
}

/* =====================================================
   TOAST DE NOTIFICACIONES
   ===================================================== */

/**
 * Muestra una notificación tipo toast.
 * Usa switch para determinar el color según el tipo.
 * @param {string} mensaje
 * @param {string} tipo - "success" | "danger" | "warning"
 */
function mostrarToast(mensaje, tipo) {
  const toastEl   = document.getElementById("toastMsg");
  const toastBody = document.getElementById("toastBody");

  if (!toastEl || !toastBody) return;

  let icono = "";
  switch (tipo) {
    case "success":
      icono = '<i class="bi bi-check-circle-fill text-success me-2"></i>';
      break;
    case "danger":
      icono = '<i class="bi bi-trash-fill text-danger me-2"></i>';
      break;
    case "warning":
      icono = '<i class="bi bi-exclamation-triangle-fill text-warning me-2"></i>';
      break;
    default:
      icono = '<i class="bi bi-info-circle-fill text-info me-2"></i>';
  }

  toastBody.innerHTML = icono + mensaje;

  const toast = new bootstrap.Toast(toastEl, { delay: 3500 });
  toast.show();
}
