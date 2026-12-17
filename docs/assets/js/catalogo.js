/* catalogo.js · Proyecto Semestral · catalogo.html
   Construye la tabla «Colección General» desde data/catalogo.json
   y muestra la fecha de actualización del catálogo (RC2). */

// Referencias al DOM
const cuerpoCatalogo = document.querySelector("#cuerpo-catalogo");
const estadoCatalogo = document.querySelector("#estado-catalogo");
const actualizacionCatalogo = document.querySelector("#actualizacion-catalogo");

// Formatear fecha ISO "YYYY-MM-DD" en mediodía UTC para evitar desfases
function formatearFechaCatalogo(iso) {
  const [anio, mes, dia] = String(iso).split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, (mes || 1) - 1, dia || 1, 12, 0, 0));
  return fecha.toLocaleDateString("es-PA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// RC2: Renderizar la fecha de actualización en <time datetime="...">
function renderizarActualizacion(iso) {
  if (!actualizacionCatalogo || !iso) {
    return;
  }

  actualizacionCatalogo.textContent = "Catálogo actualizado: ";

  const time = document.createElement("time");
  time.dateTime = iso;
  time.textContent = formatearFechaCatalogo(iso);

  actualizacionCatalogo.append(time);
}

// Función auxiliar: una celda <td> con su texto y, si se indica, su atributo headers.
function crearCeldaLibro(texto, headers) {
  const td = document.createElement("td");
  td.textContent = texto;
  if (headers) td.setAttribute("headers", headers);
  return td;
}

// crearFilaLibro(libro, numero): un <tr> con encabezados y celdas accesibles.
function crearFilaLibro(libro, numero) {
  const id = `lib-${numero}`;
  const fila = document.createElement("tr");

  // Encabezado de fila: <th scope="row" id="lib-N"><cite>título</cite></th>
  const th = document.createElement("th");
  th.scope = "row";
  th.id = id;
  const cite = document.createElement("cite");
  cite.textContent = libro.titulo;
  th.append(cite);

  // Disponibles se crea aparte porque puede llevar la clase agotado
  const disponibles = crearCeldaLibro(libro.disponibles, `${id} ej-dom ej-dom-disp`);
  if (libro.disponibles === 0) {
    disponibles.classList.add("agotado");
  }

  fila.append(
    th,
    crearCeldaLibro(libro.autor),
    crearCeldaLibro(libro.anio),
    crearCeldaLibro(libro.enSala, `${id} ej-sala`),
    crearCeldaLibro(libro.ejemplares, `${id} ej-dom ej-dom-total`),
    disponibles,
  );
  return fila;
}

// cargarCatalogo(): fetch, estados de carga y error, fecha RC2 y filas de la tabla.
async function cargarCatalogo() {
  if (!cuerpoCatalogo || !estadoCatalogo) {
    return;
  }

  // Estado «cargando»
  estadoCatalogo.classList.remove("con-error");
  estadoCatalogo.textContent = "Cargando el catálogo…";

  try {
    const respuesta = await fetch("data/catalogo.json");
    if (!respuesta.ok) {
      throw new Error(`el servidor respondió ${respuesta.status}`);
    }
    const datos = await respuesta.json();

    renderizarActualizacion(datos.actualizado);

    const filas = datos.libros.map((libro, i) => crearFilaLibro(libro, i + 1));
    cuerpoCatalogo.replaceChildren(...filas);
    estadoCatalogo.textContent = ""; // todo bien: el estado se oculta solo
  } catch (error) {
    console.error("Catálogo:", error);
    estadoCatalogo.classList.add("con-error");
    estadoCatalogo.textContent = "No se pudo cargar el catálogo. ";
    const reintentar = document.createElement("button");
    reintentar.type = "button";
    reintentar.textContent = "Reintentar";
    reintentar.addEventListener("click", cargarCatalogo);
    estadoCatalogo.append(reintentar);
  }
}

cargarCatalogo();