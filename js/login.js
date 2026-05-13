/**
 * login.js
 * Manejo del login, validaciones, sesión y visibilidad de contraseña.
 * AcadémIA — Sistema de Control de Notas
 */

// ---- Credenciales del sistema ----
const CREDENCIALES = {
  usuario: "admin",
  contrasena: "1234"
};

// Clave de sesión en localStorage
const LS_SESSION = "academiaNotes_session";

/* =====================================================
   INICIALIZAR PANTALLA DE LOGIN
   ===================================================== */

/**
 * Inicializa todos los eventos de la pantalla de login.
 * Se llama desde app.js al cargar la página.
 */
function inicializarLogin() {
  const btnLogin   = document.getElementById("btnLogin");
  const togglePass = document.getElementById("togglePass");
  const loginPass  = document.getElementById("loginPass");

  // ---- Evento: clic en botón login ----
  if (btnLogin) {
    btnLogin.addEventListener("click", function() {
      ejecutarLogin();
    });
  }

  // ---- Evento: Enter en campos ----
  const loginUser = document.getElementById("loginUser");
  if (loginUser) {
    loginUser.addEventListener("keydown", function(e) {
      if (e.key === "Enter") ejecutarLogin();
    });
  }

  if (loginPass) {
    loginPass.addEventListener("keydown", function(e) {
      if (e.key === "Enter") ejecutarLogin();
    });
  }

  // ---- Evento: mostrar/ocultar contraseña ----
  if (togglePass) {
    togglePass.addEventListener("click", function() {
      alternarVisibilidadContrasena();
    });
  }
}

/* =====================================================
   LÓGICA DE AUTENTICACIÓN
   ===================================================== */

/**
 * Ejecuta el proceso de login.
 * Obtiene los campos, valida y decide si permite el acceso.
 */
function ejecutarLogin() {
  const usuario    = document.getElementById("loginUser").value;
  const contrasena = document.getElementById("loginPass").value;

  // Validar campos vacíos primero
  if (!usuario.trim() && !contrasena.trim()) {
    mostrarErrorLogin("Los campos de usuario y contraseña son obligatorios.");
    return;
  }

  if (!usuario.trim()) {
    mostrarErrorLogin("El campo de usuario es obligatorio.");
    return;
  }

  if (!contrasena.trim()) {
    mostrarErrorLogin("El campo de contraseña es obligatorio.");
    return;
  }

  // Validar usuario con if/else
  if (usuario !== CREDENCIALES.usuario) {
    mostrarErrorLogin("Usuario incorrecto. Verifica tus credenciales.");
    return;
  }

  // Validar contraseña
  if (contrasena !== CREDENCIALES.contrasena) {
    mostrarErrorLogin("Contraseña incorrecta. Intenta nuevamente.");
    return;
  }

  // ---- Acceso concedido ----
  limpiarErrorLogin();
  guardarSesion(usuario);
  mostrarSistema();
}

/**
 * Muestra un mensaje de error en el formulario de login.
 * @param {string} mensaje
 */
function mostrarErrorLogin(mensaje) {
  const alerta = document.getElementById("loginAlert");
  alerta.innerHTML = `<i class="bi bi-exclamation-triangle-fill me-2"></i>${mensaje}`;
  alerta.classList.remove("d-none");
}

/**
 * Oculta el mensaje de error del login.
 */
function limpiarErrorLogin() {
  const alerta = document.getElementById("loginAlert");
  alerta.classList.add("d-none");
  alerta.innerHTML = "";
}

/* =====================================================
   SESIÓN
   ===================================================== */

/**
 * Guarda la sesión activa en localStorage.
 * @param {string} usuario
 */
function guardarSesion(usuario) {
  const sesion = {
    usuario: usuario,
    inicio: new Date().toISOString()
  };
  localStorage.setItem(LS_SESSION, JSON.stringify(sesion));
}

/**
 * Verifica si existe una sesión activa en localStorage.
 * @returns {boolean}
 */
function verificarSesion() {
  const datos = localStorage.getItem(LS_SESSION);
  if (!datos) return false;

  try {
    const sesion = JSON.parse(datos);
    return !!sesion.usuario;
  } catch (e) {
    return false;
  }
}

/**
 * Cierra la sesión actual.
 * Borra el token de localStorage y recarga la vista de login.
 */
function cerrarSesion() {
  if (confirm("¿Deseas cerrar sesión?")) {
    localStorage.removeItem(LS_SESSION);
    ocultarSistema();
  }
}

/* =====================================================
   TRANSICIONES DE PANTALLA
   ===================================================== */

/**
 * Muestra el sistema principal y oculta el login con animación.
 */
function mostrarSistema() {
  const loginScreen = document.getElementById("loginScreen");
  const mainSystem  = document.getElementById("mainSystem");

  // Agregar clase de salida al login
  loginScreen.style.transition = "opacity 0.4s ease, transform 0.4s ease";
  loginScreen.style.opacity = "0";
  loginScreen.style.transform = "scale(1.04)";

  setTimeout(function() {
    loginScreen.classList.add("d-none");
    loginScreen.style.opacity = "";
    loginScreen.style.transform = "";
    mainSystem.classList.remove("d-none");

    // Inicializar sistema
    inicializarSistema();
  }, 400);
}

/**
 * Muestra el login y oculta el sistema principal.
 */
function ocultarSistema() {
  const loginScreen = document.getElementById("loginScreen");
  const mainSystem  = document.getElementById("mainSystem");

  mainSystem.classList.add("d-none");
  loginScreen.classList.remove("d-none");

  // Limpiar campos
  document.getElementById("loginUser").value = "";
  document.getElementById("loginPass").value = "";
  limpiarErrorLogin();

  // Restablecer ojo
  const eyeIcon = document.getElementById("eyeIcon");
  const loginPass = document.getElementById("loginPass");
  if (eyeIcon) eyeIcon.className = "bi bi-eye-fill";
  if (loginPass) loginPass.type = "password";
}

/* =====================================================
   MOSTRAR / OCULTAR CONTRASEÑA
   ===================================================== */

/**
 * Alterna la visibilidad de la contraseña en el campo de login.
 * Usa if/else para cambiar el tipo del input.
 */
function alternarVisibilidadContrasena() {
  const inputPass = document.getElementById("loginPass");
  const eyeIcon   = document.getElementById("eyeIcon");

  if (inputPass.type === "password") {
    inputPass.type = "text";
    eyeIcon.className = "bi bi-eye-slash-fill";
  } else {
    inputPass.type = "password";
    eyeIcon.className = "bi bi-eye-fill";
  }
}
