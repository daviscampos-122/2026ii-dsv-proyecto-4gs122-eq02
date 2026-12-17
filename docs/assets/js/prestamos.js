/* prestamos.js · Proyecto Semestral · catalogo.html
   «Mis préstamos» desde data/cuenta.json y la regla de renovación. */

const MAX_RENOVACIONES = 3;
const DIAS_POR_RENOVACION = 7;

// Referencias al DOM
const cuerpoPrestamos = document.querySelector("#cuerpo-prestamos");
const estadoPrestamos = document.querySelector("#estado-prestamos");
const totalPrestamos = document.querySelector("#total-prestamos");
const avisoRenovacion = document.querySelector("#aviso-renovacion");

let cuenta = null;

// Convertir "YYYY-MM-DD" a Date en mediodía UTC para evitar desfases
function parsearFechaISO(iso) {
  const [anio, mes, dia] = String(iso).split("-").map(Number);
  return new Date(Date.UTC(anio, (mes || 1) - 1, dia || 1, 12, 0, 0));
}

// Formatear fecha legible en español
function formatearFechaLegible(iso) {
  return parsearFechaISO(iso).toLocaleDateString("es-PA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Crear elemento <time> legible
function crearFecha(iso) {
  const time = document.createElement("time");
  time.dateTime = iso;
  time.textContent = formatearFechaLegible(iso);
  return time;
}

// Sumar días a una fecha ISO y devolver "YYYY-MM-DD"
function sumarDias(iso, dias) {
  const fecha = parsearFechaISO(iso);
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

// C1: Determinar por qué un préstamo no puede renovarse
function motivoParaNoRenovar(prestamo) {
  if (cuenta.adeudos) {
    return "Tienes adeudos pendientes.";
  }

  if (cuenta.multas > 0) {
    return "Tienes multas sin pagar.";
  }

  if (prestamo.renovaciones >= MAX_RENOVACIONES) {
    return "Ya usaste las tres renovaciones.";
  }

  return "";
}

// C2: Crear una fila de la tabla de préstamos
function crearFilaPrestamo(prestamo, indice) {
  const fila = document.createElement("tr");

  // 1. Título
  const th = document.createElement("th");
  th.scope = "row";

  const cite = document.createElement("cite");
  cite.textContent = prestamo.titulo;
  th.append(cite);

  // 2. Ejemplar
  const ejemplar = document.createElement("td");
  ejemplar.textContent = `e.${prestamo.ejemplar}`;

  // 3. Fecha de préstamo
  const prestado = document.createElement("td");
  prestado.append(crearFecha(prestamo.prestado));

  // 4. Fecha de devolución
  const devolver = document.createElement("td");
  devolver.append(crearFecha(prestamo.devolver));

  // 5. Número de renovaciones
  const renovaciones = document.createElement("td");
  renovaciones.textContent = `${prestamo.renovaciones} de ${MAX_RENOVACIONES}`;

  if (prestamo.renovaciones >= MAX_RENOVACIONES) {
    renovaciones.classList.add("limite");
  }

  // 6. Botón para renovar
  const accion = document.createElement("td");

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "renovar";
  boton.textContent = "Renovar";
  boton.dataset.indice = indice;

  accion.append(boton);

  // Mostrar el motivo cuando no se permite renovar
  const motivo = motivoParaNoRenovar(prestamo);

  if (motivo) {
    boton.disabled = true;

    const nota = document.createElement("span");
    nota.className = "motivo";
    nota.id = `motivo-${indice}`;
    nota.textContent = motivo;

    boton.setAttribute("aria-describedby", nota.id);
    accion.append(nota);
  }

  fila.append(th, ejemplar, prestado, devolver, renovaciones, accion);

  return fila;
}

// C3: Dibujar los préstamos y actualizar el total
function pintarPrestamos() {
  cuerpoPrestamos.replaceChildren(
    ...cuenta.prestamos.map(crearFilaPrestamo)
  );

  if (totalPrestamos) {
    totalPrestamos.textContent = cuenta.prestamos.length;
  }
}

// C4: Un solo manejador para todos los botones Renovar
cuerpoPrestamos?.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button.renovar");

  if (!boton) {
    return;
  }

  const prestamo = cuenta.prestamos[boton.dataset.indice];
  if (!prestamo) {
    return;
  }

  // Comprobar nuevamente las restricciones
  const motivo = motivoParaNoRenovar(prestamo);

  if (motivo) {
    if (avisoRenovacion) {
      avisoRenovacion.textContent = motivo;
    }
    return;
  }

  // Aplicar la renovación
  prestamo.renovaciones += 1;
  prestamo.devolver = sumarDias(
    prestamo.devolver,
    DIAS_POR_RENOVACION
  );

  pintarPrestamos();

  if (avisoRenovacion) {
    const fechaLegible = formatearFechaLegible(prestamo.devolver);
    avisoRenovacion.textContent =
      `Renovaste «${prestamo.titulo}». Nueva fecha de devolución: ${fechaLegible}.`;
  }
});

// C5: Cargar los préstamos desde el archivo JSON
async function cargarPrestamos() {
  if (!cuerpoPrestamos || !estadoPrestamos) {
    return;
  }

  estadoPrestamos.classList.remove("con-error");
  estadoPrestamos.textContent = "Cargando tus préstamos…";

  try {
    const respuesta = await fetch("data/cuenta.json");

    if (!respuesta.ok) {
      throw new Error(`el servidor respondió ${respuesta.status}`);
    }

    cuenta = await respuesta.json();

    pintarPrestamos();

    estadoPrestamos.textContent = "";
  } catch (error) {
    console.error("Préstamos:", error);

    estadoPrestamos.classList.add("con-error");
    estadoPrestamos.textContent =
      "No se pudieron cargar tus préstamos. ";

    const reintentar = document.createElement("button");
    reintentar.type = "button";
    reintentar.textContent = "Reintentar";
    reintentar.addEventListener("click", cargarPrestamos);

    estadoPrestamos.append(reintentar);
  }
}

// C6: Iniciar la carga de préstamos
cargarPrestamos();