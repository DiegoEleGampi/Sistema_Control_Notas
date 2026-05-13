/**
 * estudiantes.js
 * CRUD de estudiantes, búsqueda, render de tabla y localStorage.
 * AcadémIA — Sistema de Control de Notas
 */

// ---- Arreglo principal de estudiantes (en memoria) ----
let estudiantes = [];

// Clave de localStorage para persistir datos
const LS_KEY = "academiaNotes_v1";

// ---- Variable para saber cuál estudiante se edita ----
let codigoEnEdicion = null;

/* =====================================================
   LOCALSTORAGE: GUARDAR Y CARGAR
   ===================================================== */

/**
 * Guarda el arreglo de estudiantes en localStorage.
 */
function guardarEnLocalStorage() {
  localStorage.setItem(LS_KEY, JSON.stringify(estudiantes));
}

/**
 * Carga los estudiantes desde localStorage al iniciar el sistema.
 */
function cargarDesdeLocalStorage() {
  const datos = localStorage.getItem(LS_KEY);
  if (datos) {
    try {
      estudiantes = JSON.parse(datos);
    } catch (e) {
      estudiantes = [];
    }
  } else {
    estudiantes = [];
  }
}

/* =====================================================
   VALIDACIONES
   ===================================================== */

/**
 * Valida que las notas estén entre 0 y 20.
 * Usa un bucle for para revisar cada nota del arreglo.
 * @param {number[]} notas
 * @returns {boolean}
 */
function validarNotas(notas) {
  for (let i = 0; i < notas.length; i++) {
    const n = parseFloat(notas[i]);
    if (isNaN(n) || n < 0 || n > 20) {
      return false;
    }
  }
  return true;
}

/**
 * Busca si ya existe un estudiante con el código dado.
 * @param {string} codigo
 * @param {string|null} excluirCodigo - Código a ignorar (útil en edición)
 * @returns {boolean}
 */
function codigoExiste(codigo, excluirCodigo = null) {
  for (let i = 0; i < estudiantes.length; i++) {
    if (
      estudiantes[i].codigo.toLowerCase() === codigo.toLowerCase() &&
      estudiantes[i].codigo.toLowerCase() !== (excluirCodigo || "").toLowerCase()
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Valida todos los campos del formulario de registro.
 * Devuelve un objeto { valido, mensaje }.
 * @param {string} codigo
 * @param {string} nombre
 * @param {string} curso
 * @param {number[]} notas
 * @param {string|null} excluirCodigo
 * @returns {{ valido: boolean, mensaje: string }}
 */
function validarFormulario(codigo, nombre, curso, notas, excluirCodigo = null) {
  // Campos vacíos
  if (!codigo.trim()) return { valido: false, mensaje: "El código del estudiante es obligatorio." };
  if (!nombre.trim()) return { valido: false, mensaje: "El nombre del estudiante es obligatorio." };
  if (!curso) return { valido: false, mensaje: "Debes seleccionar un curso." };

  // Verificar notas vacías
  for (let i = 0; i < notas.length; i++) {
    if (notas[i] === "" || notas[i] === null || notas[i] === undefined) {
      return { valido: false, mensaje: `La Nota ${i + 1} es obligatoria.` };
    }
  }

  // Rango de notas
  if (!validarNotas(notas)) {
    return { valido: false, mensaje: "Todas las notas deben estar entre 0 y 20." };
  }

  // Código duplicado
  if (codigoExiste(codigo, excluirCodigo)) {
    return { valido: false, mensaje: `El código "${codigo}" ya está registrado.` };
  }

  return { valido: true, mensaje: "" };
}

/* =====================================================
   CRUD: REGISTRAR, EDITAR, ELIMINAR
   ===================================================== */

/**
 * Registra un nuevo estudiante.
 * Construye un objeto y lo agrega al arreglo principal.
 * @param {string} codigo
 * @param {string} nombre
 * @param {string} curso
 * @param {number[]} notas
 * @returns {{ ok: boolean, mensaje: string }}
 */
function registrarAlumno(codigo, nombre, curso, notas) {
  const validacion = validarFormulario(codigo, nombre, curso, notas);

  if (!validacion.valido) {
    return { ok: false, mensaje: validacion.mensaje };
  }

  // Crear objeto estudiante
  const estudiante = {
    codigo: codigo.trim().toUpperCase(),
    nombre: nombre.trim(),
    curso: curso,
    notas: notas.map(n => parseFloat(n)),
    fechaRegistro: new Date().toLocaleDateString("es-PE")
  };

  // Agregar al arreglo
  estudiantes.push(estudiante);

  // Persistir
  guardarEnLocalStorage();

  return { ok: true, mensaje: `Estudiante "${nombre}" registrado correctamente.` };
}

/**
 * Busca el índice de un estudiante en el arreglo por su código.
 * Usamos búsqueda lineal con while.
 * @param {string} codigo
 * @returns {number} Índice o -1 si no se encontró
 */
function buscarIndiceEstudiante(codigo) {
  let idx = 0;
  while (idx < estudiantes.length) {
    if (estudiantes[idx].codigo.toLowerCase() === codigo.toLowerCase()) {
      return idx;
    }
    idx++;
  }
  return -1;
}

/**
 * Abre el modal de edición cargando los datos del estudiante.
 * @param {string} codigo
 */
function abrirEdicionEstudiante(codigo) {
  const idx = buscarIndiceEstudiante(codigo);
  if (idx === -1) return;

  const est = estudiantes[idx];
  codigoEnEdicion = est.codigo;

  // Llenar el modal
  document.getElementById("eCodigo").value = est.codigo;
  document.getElementById("eNombre").value = est.nombre;
  document.getElementById("eCurso").value = est.curso;
  document.getElementById("eN1").value = est.notas[0];
  document.getElementById("eN2").value = est.notas[1];
  document.getElementById("eN3").value = est.notas[2];
  document.getElementById("eN4").value = est.notas[3];

  // Limpiar alerta previa
  const alerta = document.getElementById("editAlert");
  alerta.className = "d-none mb-3";
  alerta.innerHTML = "";

  // Mostrar modal
  const modal = new bootstrap.Modal(document.getElementById("modalEditar"));
  modal.show();
}

/**
 * Guarda los cambios de la edición del estudiante.
 * @returns {{ ok: boolean, mensaje: string }}
 */
function guardarEdicionEstudiante() {
  const nombre = document.getElementById("eNombre").value;
  const curso = document.getElementById("eCurso").value;
  const notas = [
    document.getElementById("eN1").value,
    document.getElementById("eN2").value,
    document.getElementById("eN3").value,
    document.getElementById("eN4").value
  ];

  const validacion = validarFormulario(codigoEnEdicion, nombre, curso, notas, codigoEnEdicion);
  if (!validacion.valido) {
    return { ok: false, mensaje: validacion.mensaje };
  }

  const idx = buscarIndiceEstudiante(codigoEnEdicion);
  if (idx === -1) return { ok: false, mensaje: "Estudiante no encontrado." };

  // Actualizar datos
  estudiantes[idx].nombre = nombre.trim();
  estudiantes[idx].curso = curso;
  estudiantes[idx].notas = notas.map(n => parseFloat(n));

  guardarEnLocalStorage();

  return { ok: true, mensaje: `Estudiante actualizado correctamente.` };
}

/**
 * Elimina un estudiante del arreglo por su código.
 * @param {string} codigo
 * @returns {boolean}
 */
function eliminarEstudiante(codigo) {
  const idx = buscarIndiceEstudiante(codigo);
  if (idx === -1) return false;

  // Eliminar usando splice
  estudiantes.splice(idx, 1);
  guardarEnLocalStorage();
  return true;
}

/* =====================================================
   BÚSQUEDA DE ESTUDIANTES
   ===================================================== */

/**
 * Busca estudiantes por texto (código o nombre) y/o curso.
 * Usa un bucle for y condiciones if/else.
 * @param {string} texto - Texto a buscar
 * @param {string} curso - Filtro de curso (vacío = todos)
 * @returns {Object[]} Arreglo de resultados
 */
function buscarAlumno(texto, curso) {
  const resultados = [];
  const textoBusqueda = texto.trim().toLowerCase();

  for (let i = 0; i < estudiantes.length; i++) {
    const est = estudiantes[i];
    let coincideTexto = true;
    let coincideCurso = true;

    // Filtrar por texto si se proporcionó
    if (textoBusqueda !== "") {
      coincideTexto =
        est.codigo.toLowerCase().includes(textoBusqueda) ||
        est.nombre.toLowerCase().includes(textoBusqueda);
    }

    // Filtrar por curso si se seleccionó uno
    if (curso && curso !== "") {
      coincideCurso = est.curso === curso;
    }

    if (coincideTexto && coincideCurso) {
      resultados.push(est);
    }
  }

  return resultados;
}

/* =====================================================
   RENDER DE LA TABLA
   ===================================================== */

/**
 * Genera el HTML de una fila de tabla para un estudiante.
 * @param {Object} est - Objeto estudiante
 * @param {boolean} resaltar - Si la fila debe resaltarse (resultado búsqueda)
 * @returns {string} HTML de la fila <tr>
 */
function generarFilaEstudiante(est, resaltar = false) {
  const prom = calcularPromedio(est.notas);
  const estado = estadoAlumno(prom);
  const clas = clasificacion(prom);

  const clasEstado = classBadgeEstado(estado);
  const clasClas = classBadgeClasificacion(clas);
  const clasNota = classNota(clas);

  return `
    <tr class="${resaltar ? 'table-active' : ''}">
      <td><strong>${est.codigo}</strong></td>
      <td>${est.nombre}</td>
      <td><span class="badge bg-secondary bg-opacity-10 text-secondary px-2 py-1 rounded">${est.curso}</span></td>
      <td>${est.notas[0]}</td>
      <td>${est.notas[1]}</td>
      <td>${est.notas[2]}</td>
      <td>${est.notas[3]}</td>
      <td>
        <span class="nota-highlight ${clasNota}">${prom}</span>
      </td>
      <td><span class="badge-estado ${clasEstado}">${estado}</span></td>
      <td><span class="badge-estado ${clasClas}">${clas}</span></td>
      <td>
        <button class="btn-accion btn-editar" onclick="abrirEdicionEstudiante('${est.codigo}')" title="Editar">
          <i class="bi bi-pencil-fill"></i>
        </button>
        <button class="btn-accion btn-eliminar" onclick="confirmarEliminar('${est.codigo}', '${est.nombre}')" title="Eliminar">
          <i class="bi bi-trash-fill"></i>
        </button>
      </td>
    </tr>
  `;
}

/**
 * Renderiza todos los estudiantes en la tabla principal.
 * Usa el arreglo global de estudiantes.
 */
function renderTabla() {
  const tbody = document.getElementById("tablaBody");

  if (estudiantes.length === 0) {
    tbody.innerHTML = `
      <tr id="emptyRow">
        <td colspan="11" class="text-center py-4 text-muted fst-italic">
          <i class="bi bi-inbox fs-3 d-block mb-2"></i>
          No hay estudiantes registrados
        </td>
      </tr>
    `;
    return;
  }

  let html = "";
  // forEach para recorrer el arreglo
  estudiantes.forEach(function(est) {
    html += generarFilaEstudiante(est);
  });

  tbody.innerHTML = html;
}

/**
 * Filtra la tabla en tiempo real con el buscador rápido.
 * @param {string} texto
 */
function filtrarTablaRapido(texto) {
  const filas = document.querySelectorAll("#tablaBody tr");
  const busq = texto.toLowerCase();

  filas.forEach(function(fila) {
    const contenido = fila.textContent.toLowerCase();
    if (busq === "" || contenido.includes(busq)) {
      fila.style.display = "";
    } else {
      fila.style.display = "none";
    }
  });
}

/**
 * Renderiza los resultados de búsqueda avanzada.
 * @param {Object[]} resultados
 */
function renderResultadosBusqueda(resultados) {
  const contenedor = document.getElementById("buscarResultados");

  if (resultados.length === 0) {
    contenedor.innerHTML = `
      <div class="buscar-empty">
        <i class="bi bi-search-heart"></i>
        <p>No se encontraron estudiantes con ese criterio.</p>
      </div>
    `;
    return;
  }

  let html = `
    <p class="text-muted mb-3 small"><i class="bi bi-check-circle-fill text-success me-1"></i>
      ${resultados.length} resultado(s) encontrado(s)
    </p>
    <div class="table-card">
      <div class="table-responsive">
        <table class="tabla-moderna">
          <thead>
            <tr>
              <th>Código</th><th>Nombre</th><th>Curso</th>
              <th>N1</th><th>N2</th><th>N3</th><th>N4</th>
              <th>Promedio</th><th>Estado</th><th>Clasificación</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
  `;

  for (let i = 0; i < resultados.length; i++) {
    html += generarFilaEstudiante(resultados[i], true);
  }

  html += `</tbody></table></div></div>`;
  contenedor.innerHTML = html;
}

/**
 * Confirma y ejecuta la eliminación de un estudiante.
 * @param {string} codigo
 * @param {string} nombre
 */
function confirmarEliminar(codigo, nombre) {
  if (confirm(`¿Estás seguro de eliminar al estudiante "${nombre}"?\nEsta acción no se puede deshacer.`)) {
    const ok = eliminarEstudiante(codigo);
    if (ok) {
      renderTabla();
      actualizarDashboard();
      mostrarToast(`Estudiante "${nombre}" eliminado.`, "danger");
    }
  }
}

/**
 * Exporta la tabla a CSV.
 */
function exportarCSV() {
  if (estudiantes.length === 0) {
    mostrarToast("No hay datos para exportar.", "warning");
    return;
  }

  let csv = "Código,Nombre,Curso,Nota1,Nota2,Nota3,Nota4,Promedio,Estado,Clasificación\n";

  estudiantes.forEach(function(est) {
    const prom = calcularPromedio(est.notas);
    const estado = estadoAlumno(prom);
    const clas = clasificacion(prom);
    csv += `${est.codigo},"${est.nombre}",${est.curso},${est.notas[0]},${est.notas[1]},${est.notas[2]},${est.notas[3]},${prom},${estado},${clas}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "estudiantes_academia.csv";
  link.click();
  URL.revokeObjectURL(url);
}
