const form = document.querySelector("#booking-form");
const roomInput = document.querySelector("#room");
const dateInput = document.querySelector("#date");
const emailInput = document.querySelector("#email");
const timeInputs = document.querySelectorAll('input[name="time"]');

const roomError = document.querySelector("#room-error");
const dateError = document.querySelector("#date-error");
const timeError = document.querySelector("#time-error");
const emailError = document.querySelector("#email-error");

const resumenSala = document.querySelector("#resumen-sala");
const resumenFecha = document.querySelector("#resumen-fecha");
const resumenHorario = document.querySelector("#resumen-horario");
const resumenCorreo = document.querySelector("#resumen-correo");

const statusBox = document.querySelector("#booking-status");
const btnLimpiar = document.querySelector("#btn-limpiar");
const btnRepetir = document.querySelector("#btn-repetir");
const btnCancelar = document.querySelector("#btn-cancelar");

let ultimaReserva = null;

// Prevención de errores (Heurística 5): deshabilitar fechas pasadas
const hoy = new Date().toISOString().split("T")[0];
dateInput.min = hoy;

// Obtener horario seleccionado
function obtenerHorario() {
  const seleccionado = document.querySelector('input[name="time"]:checked');
  return seleccionado ? seleccionado.value : "";
}

// Reconocimiento antes que recuerdo (Heurística 6): actualizar resumen en vivo
function actualizarResumen() {
  resumenSala.textContent = roomInput.value || "Sin seleccionar";
  resumenFecha.textContent = dateInput.value || "Sin seleccionar";
  resumenHorario.textContent = obtenerHorario() || "Sin seleccionar";
  resumenCorreo.textContent = emailInput.value.trim() || "Sin ingresar";
}

// Validar correo con checkValidity y atributos ARIA
function validarCorreo() {
  const esValido = emailInput.checkValidity();
  emailInput.setAttribute("aria-invalid", String(!esValido));
  emailError.textContent = esValido
    ? ""
    : "Ingresa un correo válido, por ejemplo: ana@correo.edu.pe.";
  return esValido;
}

// Validar formulario completo y guiar recuperación de errores (Heurística 9)
function validarFormulario() {
  let valido = true;

  if (!roomInput.value) {
    roomInput.setAttribute("aria-invalid", "true");
    roomError.textContent = "Selecciona una sala antes de confirmar.";
    valido = false;
  } else {
    roomInput.setAttribute("aria-invalid", "false");
    roomError.textContent = "";
  }

  if (!dateInput.value || dateInput.value < hoy) {
    dateInput.setAttribute("aria-invalid", "true");
    dateError.textContent = "Elige la fecha de hoy o una fecha futura.";
    valido = false;
  } else {
    dateInput.setAttribute("aria-invalid", "false");
    dateError.textContent = "";
  }

  if (!obtenerHorario()) {
    timeError.textContent = "Selecciona un horario disponible.";
    valido = false;
  } else {
    timeError.textContent = "";
  }

  if (!validarCorreo()) {
    valido = false;
  }

  return valido;
}

// Actualizar resumen mientras el usuario interactúa
roomInput.addEventListener("change", actualizarResumen);
dateInput.addEventListener("change", actualizarResumen);
emailInput.addEventListener("input", () => {
  actualizarResumen();
  if (emailInput.getAttribute("aria-invalid") === "true") {
    validarCorreo();
  }
});
timeInputs.forEach((radio) => radio.addEventListener("change", actualizarResumen));

// Confirmación de reserva con visibilidad del estado (Heurística 1)
form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validarFormulario()) {
    statusBox.className = "estado-reserva estado-aviso";
    statusBox.textContent = "No se pudo confirmar: revisa los campos marcados arriba.";
    return;
  }

  const horario = obtenerHorario();
  ultimaReserva = {
    room: roomInput.value,
    date: dateInput.value,
    time: horario,
    email: emailInput.value.trim(),
  };

  statusBox.className = "estado-reserva estado-ok";
  statusBox.textContent = `Reserva confirmada: ${ultimaReserva.room}, el ${ultimaReserva.date} (${ultimaReserva.time}).`;

  btnCancelar.hidden = false;
  btnRepetir.hidden = false;
});

// Control y libertad del usuario (Heurística 3): limpiar y cancelar
btnLimpiar.addEventListener("click", () => {
  form.reset();
  [roomInput, dateInput, emailInput].forEach((el) => el.setAttribute("aria-invalid", "false"));
  [roomError, dateError, timeError, emailError].forEach((el) => (el.textContent = ""));
  statusBox.className = "estado-reserva";
  statusBox.textContent = "Selección reiniciada.";
  actualizarResumen();
});

btnCancelar.addEventListener("click", () => {
  statusBox.className = "estado-reserva estado-aviso";
  statusBox.textContent = "Reserva cancelada. Puedes elegir otro horario cuando quieras.";
  btnCancelar.hidden = true;
});

// Flexibilidad y eficiencia (Heurística 7): repetir reserva anterior
btnRepetir.addEventListener("click", () => {
  if (!ultimaReserva) return;

  roomInput.value = ultimaReserva.room;
  dateInput.value = ultimaReserva.date;
  emailInput.value = ultimaReserva.email;
  timeInputs.forEach((radio) => {
    radio.checked = radio.value === ultimaReserva.time;
  });

  actualizarResumen();
  statusBox.className = "estado-reserva";
  statusBox.textContent = "Se cargaron los datos de tu última reserva. Pulsa «Confirmar reserva» para registrarla.";
});