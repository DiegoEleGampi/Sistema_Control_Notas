/**
 * calculos.js
 * Funciones de cálculo, clasificación y reportes académicos.
 * AcadémIA — Sistema de Control de Notas
 */

// ---- Constante de aprobación ----
const NOTA_APROBACION = 11;

/**
 * Calcula el promedio de cuatro notas.
 * Utiliza un bucle for para iterar sobre el arreglo de notas.
 * @param {number[]} notas - Arreglo con exactamente 4 notas
 * @returns {number} Promedio redondeado a 2 decimales
 */
function calcularPromedio(notas) {
  if (!notas || notas.length === 0) return 0;

  let suma = 0;
  for (let i = 0; i < notas.length; i++) {
    suma += parseFloat(notas[i]) || 0;
  }

  return Math.round((suma / notas.length) * 100) / 100;
}

/**
 * Determina la clasificación del alumno según su promedio.
 * Utiliza if/else con los rangos establecidos.
 * @param {number} promedio
 * @returns {string} Clasificación: Excelente, Bueno, Regular o Deficiente
 */
function clasificacion(promedio) {
  if (promedio >= 18) {
    return "Excelente";
  } else if (promedio >= 14) {
    return "Bueno";
  } else if (promedio >= 11) {
    return "Regular";
  } else {
    return "Deficiente";
  }
}

/**
 * Determina si el alumno aprobó o desaprobó.
 * @param {number} promedio
 * @returns {string} "Aprobado" o "Desaprobado"
 */
function estadoAlumno(promedio) {
  if (promedio >= NOTA_APROBACION) {
    return "Aprobado";
  } else {
    return "Desaprobado";
  }
}

/**
 * Busca al mejor alumno entre todos los estudiantes.
 * Utiliza un bucle for para recorrer el arreglo.
 * @param {Object[]} listaEstudiantes - Arreglo de objetos estudiante
 * @returns {Object|null} El estudiante con mayor promedio, o null si no hay datos
 */
function mejorAlumno(listaEstudiantes) {
  if (!listaEstudiantes || listaEstudiantes.length === 0) return null;

  let mejor = listaEstudiantes[0];

  for (let i = 1; i < listaEstudiantes.length; i++) {
    const prom = calcularPromedio(listaEstudiantes[i].notas);
    const promMejor = calcularPromedio(mejor.notas);

    if (prom > promMejor) {
      mejor = listaEstudiantes[i];
    }
  }

  return mejor;
}

/**
 * Genera un resumen estadístico completo de todos los estudiantes.
 * Utiliza forEach para iterar y una matriz de contadores.
 * @param {Object[]} listaEstudiantes
 * @returns {Object} Objeto con estadísticas generales
 */
function generarReporte(listaEstudiantes) {
  // Matriz de contadores: [total, aprobados, desaprobados, sumPromedios]
  // Índice: 0=total, 1=aprobados, 2=desaprobados, 3=sumaPromedios
  const contadores = [0, 0, 0, 0];

  // Contadores por clasificación usando objeto (similar a matriz asociativa)
  const distribClas = {
    Excelente: 0,
    Bueno: 0,
    Regular: 0,
    Deficiente: 0
  };

  // Contadores por curso
  const porCurso = {};

  // Usamos forEach para recorrer cada estudiante
  listaEstudiantes.forEach(function(est) {
    const prom = calcularPromedio(est.notas);
    const estado = estadoAlumno(prom);
    const clas = clasificacion(prom);

    contadores[0]++; // total
    contadores[3] += prom; // suma de promedios

    if (estado === "Aprobado") {
      contadores[1]++;
    } else {
      contadores[2]++;
    }

    // Incrementar clasificación correspondiente usando switch
    switch (clas) {
      case "Excelente":
        distribClas.Excelente++;
        break;
      case "Bueno":
        distribClas.Bueno++;
        break;
      case "Regular":
        distribClas.Regular++;
        break;
      case "Deficiente":
        distribClas.Deficiente++;
        break;
    }

    // Agrupar por curso
    if (!porCurso[est.curso]) {
      porCurso[est.curso] = { total: 0, aprobados: 0, sumaPromedios: 0 };
    }
    porCurso[est.curso].total++;
    porCurso[est.curso].sumaPromedios += prom;
    if (estado === "Aprobado") porCurso[est.curso].aprobados++;
  });

  const promedioGeneral = contadores[0] > 0
    ? Math.round((contadores[3] / contadores[0]) * 100) / 100
    : 0;

  return {
    total: contadores[0],
    aprobados: contadores[1],
    desaprobados: contadores[2],
    promedioGeneral: promedioGeneral,
    distribClas: distribClas,
    porCurso: porCurso,
    mejor: mejorAlumno(listaEstudiantes)
  };
}

/**
 * Retorna la clase CSS correspondiente a la clasificación.
 * @param {string} clas - Clasificación
 * @returns {string} Clase CSS del badge
 */
function classBadgeClasificacion(clas) {
  switch (clas) {
    case "Excelente":  return "badge-excelente";
    case "Bueno":      return "badge-bueno";
    case "Regular":    return "badge-regular";
    case "Deficiente": return "badge-deficiente";
    default: return "";
  }
}

/**
 * Retorna la clase CSS para colorear la nota promedio.
 * @param {string} clas
 * @returns {string} Clase CSS del color de nota
 */
function classNota(clas) {
  switch (clas) {
    case "Excelente":  return "nota-excelente";
    case "Bueno":      return "nota-bueno";
    case "Regular":    return "nota-regular";
    case "Deficiente": return "nota-deficiente";
    default: return "";
  }
}

/**
 * Retorna la clase CSS del badge de estado.
 * @param {string} estado
 * @returns {string}
 */
function classBadgeEstado(estado) {
  return estado === "Aprobado" ? "badge-aprobado" : "badge-desaprobado";
}

/**
 * Ordena estudiantes por promedio de mayor a menor.
 * Usa el método sort con función comparadora.
 * @param {Object[]} lista
 * @returns {Object[]} Lista ordenada
 */
function ordenarPorPromedio(lista) {
  // Copia superficial para no mutar el arreglo original
  const copia = lista.slice();
  copia.sort(function(a, b) {
    return calcularPromedio(b.notas) - calcularPromedio(a.notas);
  });
  return copia;
}

/**
 * Calcula la nota mínima, máxima y promedio de un set de notas individuales.
 * Utiliza un bucle while para recorrer.
 * @param {Object[]} lista
 * @returns {Object} { min, max, promedio }
 */
function estadisticasNotas(lista) {
  if (!lista || lista.length === 0) return { min: 0, max: 0, promedio: 0 };

  // Recopilar todos los promedios usando while
  const promedios = [];
  let i = 0;
  while (i < lista.length) {
    promedios.push(calcularPromedio(lista[i].notas));
    i++;
  }

  let min = promedios[0];
  let max = promedios[0];
  let suma = 0;

  for (let j = 0; j < promedios.length; j++) {
    if (promedios[j] < min) min = promedios[j];
    if (promedios[j] > max) max = promedios[j];
    suma += promedios[j];
  }

  return {
    min: Math.round(min * 100) / 100,
    max: Math.round(max * 100) / 100,
    promedio: Math.round((suma / promedios.length) * 100) / 100
  };
}
