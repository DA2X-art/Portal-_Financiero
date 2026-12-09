// Variables para almacenar los datos

let noticias = [];
let categorias = [];

let ultimasNoticias = [];
let noticiasMostradas = 0;

let noticiasListado = [];

const noticiasPorCarga = 6;

let favoritos = [];

// Cargar categorías y noticias

function cargarNoticias() {
  $.getJSON("data/categorias.json", function (datos) {
    categorias = datos;

    $.getJSON("data/noticias.json", function (datos) {
      noticias = datos;

      inicializarBuscador();

      inicializarFavoritos();

      // Página de favoritos

      if ($("#pagina-favoritos").length > 0) {
        mostrarFavoritos();
        return;
      }

      // Página individual

      if ($("#noticia-detalle").length > 0) {
        mostrarNoticiaIndividual();
        return;
      }

      // Página de categorías y búsqueda

      if ($("#listado-noticias").length > 0) {
        mostrarListado();
        return;
      }

      for (let i = 0; i < noticias.length; i++) {
        const noticia = noticias[i];

        if (noticia.prioridad === 1) {
          $("#noticia-principal").append(crearTarjeta(noticia, true));
        } else if (noticia.prioridad === 2) {
          $("#noticias-secundarias").append(crearTarjeta(noticia, false));
        } else {
          ultimasNoticias.push(noticia);
        }
      }

      // Ordenar de más reciente a más antigua

      ultimasNoticias.sort(function (a, b) {
        return b.fecha.localeCompare(a.fecha);
      });

      // Mostrar las primeras seis noticias

      mostrarUltimasNoticias();

      // Activar la carga automática

      activarCargaAutomatica();
    }).fail(function () {
      $("#noticia-principal, #error-noticia, #mensaje-listado, #mensaje-favoritos").text(
        "No se han podido cargar las noticias.",
      );
    });
  }).fail(function () {
    $("#noticia-principal, #error-noticia, #mensaje-listado, #mensaje-favoritos").text(
      "No se han podido cargar las categorías.",
    );
  });
}

// Obtener el nombre de la categoría

function obtenerCategoria(id) {
  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].id === id) {
      return categorias[i].nombre;
    }
  }

  return id;
}

// Crear una tarjeta de noticia

function crearTarjeta(noticia, esPrincipal) {
  const tarjeta = $("<article>").addClass("tarjeta-noticia");

  const enlace = $("<a>").attr("href", "noticia.html?id=" + noticia.id);

  // Imagen

  if (noticia.imagen.ruta !== "") {
    const imagen = $("<img>")
      .attr("src", noticia.imagen.ruta)
      .attr("alt", noticia.imagen.alt)
      .addClass("noticia-imagen");

    enlace.append(imagen);
  } else {
    const imagenPendiente = $("<div>")
      .addClass("imagen-pendiente")
      .text("Fotografía pendiente");

    enlace.append(imagenPendiente);
  }

  // Contenido de la tarjeta

  const contenido = $("<div>").addClass("noticia-contenido");

  const categoria = $("<span>")
    .addClass("noticia-categoria")
    .text(obtenerCategoria(noticia.categoria));

  const titulo = $("<h2>").addClass("noticia-titulo").text(noticia.titulo);

  const resumen = $("<p>").addClass("noticia-resumen").text(noticia.resumen);

  contenido.append(categoria, titulo, resumen);

  // Información adicional de la noticia principal

  if (esPrincipal) {
    const claves = $("<div>").addClass("noticia-claves");

    const tituloClaves = $("<h3>").text("Claves de la noticia");

    const lista = $("<ul>");

    for (let i = 0; i < noticia.claves.length; i++) {
      const punto = $("<li>").text(noticia.claves[i]);

      lista.append(punto);
    }

    claves.append(tituloClaves, lista);

    contenido.append(claves);
  }

  // Autor y fecha

  const informacion = $("<div>").addClass("noticia-meta");

  if (esPrincipal) {
    const autor = $("<span>").addClass("noticia-autor").text(noticia.autor);

    informacion.append(autor);
  }

  const fecha = $("<span>")
    .addClass("noticia-fecha")
    .text(noticia.fecha.split("-").reverse().join("/"));

  informacion.append(fecha);

  informacion.append(crearBotonFavorito(noticia));

  enlace.append(contenido);

  tarjeta.append(enlace, informacion);

  return tarjeta;
}

// Mostrar seis noticias cada vez

function mostrarUltimasNoticias() {
  const fin = Math.min(
    noticiasMostradas + noticiasPorCarga,
    ultimasNoticias.length,
  );

  for (let i = noticiasMostradas; i < fin; i++) {
    const noticia = ultimasNoticias[i];

    const columna = $("<div>").addClass("col-12 col-md-6 col-lg-4");

    columna.append(crearTarjeta(noticia, false));

    $("#noticias-grid").append(columna);
  }

  noticiasMostradas = fin;

  if (noticiasMostradas >= ultimasNoticias.length) {
    $("#scroll-sentinel").text("Has leído todas las noticias disponibles.");
  } else {
    $("#scroll-sentinel").text("Desplaza para cargar más noticias");
  }
}

// Cargar más noticias al llegar al final

function activarCargaAutomatica() {
  const centinela = document.getElementById("scroll-sentinel");

  const observador = new IntersectionObserver(function (entradas) {
    if (entradas[0].isIntersecting) {
      if (noticiasMostradas < ultimasNoticias.length) {
        mostrarUltimasNoticias();
      }

      if (noticiasMostradas >= ultimasNoticias.length) {
        observador.disconnect();
      }
    }
  });

  observador.observe(centinela);
}

// Mostrar una noticia individual

function mostrarNoticiaIndividual() {
  const parametros = new URLSearchParams(window.location.search);

  const id = Number(parametros.get("id"));

  let noticiaEncontrada = null;

  // Buscar la noticia por su identificador

  for (let i = 0; i < noticias.length; i++) {
    if (noticias[i].id === id) {
      noticiaEncontrada = noticias[i];
      break;
    }
  }

  // Comprobar si existe

  if (noticiaEncontrada === null) {
    $("#error-noticia").text("No se ha encontrado la noticia solicitada.");

    return;
  }

  rellenarNoticia(noticiaEncontrada);

  mostrarNoticiasRelacionadas(noticiaEncontrada);
}

// Rellenar el contenido de la noticia

function rellenarNoticia(noticia) {
  const categoria = obtenerCategoria(noticia.categoria);

  const fecha = noticia.fecha.split("-").reverse().join("/");

  // Información general

  document.title = noticia.titulo + " | Horizonte";

  $("#articulo-categoria").text(categoria);

  $("#articulo-titulo").text(noticia.titulo);

  $("#articulo-subtitulo").text(noticia.subtitulo);

  $("#articulo-autor").text(noticia.autor);

  $("#articulo-fecha").text(fecha).attr("datetime", noticia.fecha);

  // Enlace a la categoría

  $("#articulo-categoria-enlace")
    .text(categoria)
    .attr("href", "listado.html?categoria=" + noticia.categoria);

  // Fotografía

  $("#articulo-imagen")
    .attr("src", noticia.imagen.ruta)
    .attr("alt", noticia.imagen.alt);

  // Créditos de la fotografía

  const credito = $("<a>")
    .attr("href", noticia.imagen.fuente)
    .text(noticia.imagen.credito);

  const licencia = $("<a>")
    .attr("href", noticia.imagen.urlLicencia)
    .text(noticia.imagen.licencia);

  $("#articulo-credito").append(
    "Fotografía de archivo: ",
    credito,
    " · ",
    licencia,
  );

  // Párrafos de la noticia

  for (let i = 0; i < noticia.contenido.length; i++) {
    const parrafo = $("<p>").text(noticia.contenido[i]);

    $("#articulo-texto").append(parrafo);
  }

  // Claves de la noticia

  for (let i = 0; i < noticia.claves.length; i++) {
    const clave = $("<li>").text(noticia.claves[i]);

    $("#articulo-claves").append(clave);
  }

  // Fuentes originales

  for (let i = 0; i < noticia.fuentes.length; i++) {
    const fuente = noticia.fuentes[i];

    const enlace = $("<a>").attr("href", fuente.url).text(fuente.nombre);

    const elemento = $("<li>").append(enlace);

    $("#articulo-fuentes-lista").append(elemento);
  }

  // Botón de favoritos

  $("#articulo-favorito").empty();

  $("#articulo-favorito").append(crearBotonFavorito(noticia));

  // Mostrar la noticia

  $("#noticia-detalle").prop("hidden", false);
}

// Mostrar noticias de la misma categoría

function mostrarNoticiasRelacionadas(noticiaActual) {
  let cantidad = 0;

  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];

    if (
      noticia.categoria === noticiaActual.categoria &&
      noticia.id !== noticiaActual.id
    ) {
      const columna = $("<div>").addClass("col-12 col-md-6 col-lg-4");

      columna.append(crearTarjeta(noticia, false));

      $("#noticias-grid").append(columna);

      cantidad++;

      if (cantidad === 3) {
        break;
      }
    }
  }

  if (cantidad > 0) {
    $("#noticias-relacionadas").prop("hidden", false);
  }
}

// Mostrar las noticias de una categoría

function mostrarListado() {
  const parametros = new URLSearchParams(window.location.search);

  const consulta = parametros.get("q");

  if (consulta !== null) {
    mostrarBusqueda(consulta);
    return;
  }

  const categoriaId = parametros.get("categoria");

  let categoriaEncontrada = null;

  noticiasListado = [];

  // Buscar la categoría

  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].id === categoriaId) {
      categoriaEncontrada = categorias[i];
      break;
    }
  }

  // Comprobar si existe

  if (categoriaEncontrada === null) {
    $("#listado-titulo").text("Categoría no encontrada");

    $("#mensaje-listado").text("La categoría solicitada no existe.");

    $("#orden-noticias").prop("disabled", true);

    return;
  }

  // Mostrar información de la categoría

  $("#listado-titulo").text(categoriaEncontrada.nombre);

  $("#listado-ruta").text(categoriaEncontrada.nombre);

  $("#listado-descripcion").text(categoriaEncontrada.descripcion);

  document.title = categoriaEncontrada.nombre + " | Horizonte";

  // Filtrar las noticias

  for (let i = 0; i < noticias.length; i++) {
    if (noticias[i].categoria === categoriaId) {
      noticiasListado.push(noticias[i]);
    }
  }

  // Marcar la categoría activa en el menú

  const enlace = $(
    ".menu-categorias a[href='listado.html?categoria=" + categoriaId + "']",
  );

  enlace.addClass("activo");
  enlace.attr("aria-current", "page");

  // Mostrar las noticias

  ordenarListado();

  // Detectar cambios en el selector

  $("#orden-noticias").on("change", function () {
    ordenarListado();
  });
}

// Ordenar las noticias del listado

function ordenarListado() {
  const orden = $("#orden-noticias").val();

  if (orden === "recientes") {
    noticiasListado.sort(function (a, b) {
      return b.fecha.localeCompare(a.fecha);
    });
  } else if (orden === "antiguas") {
    noticiasListado.sort(function (a, b) {
      return a.fecha.localeCompare(b.fecha);
    });
  } else {
    noticiasListado.sort(function (a, b) {
      return a.titulo.localeCompare(b.titulo, "es");
    });
  }

  pintarListado();
}

// Dibujar las tarjetas del listado

function pintarListado() {
  $("#noticias-grid").empty();

  $("#listado-contador").text(noticiasListado.length + " noticias disponibles");

  if (noticiasListado.length === 0) {
    $("#mensaje-listado").text("No hay noticias disponibles.");

    return;
  }

  $("#mensaje-listado").text("");

  for (let i = 0; i < noticiasListado.length; i++) {
    const noticia = noticiasListado[i];

    const columna = $("<div>").addClass("col-12 col-md-6 col-lg-4");

    columna.append(crearTarjeta(noticia, false));

    $("#noticias-grid").append(columna);
  }
}

// Eliminar diferencias de mayúsculas y tildes

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Buscar noticias

function buscarNoticias(consulta) {
  const termino = normalizarTexto(consulta.trim());

  const resultados = [];

  if (termino === "") {
    return resultados;
  }

  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];

    const texto = normalizarTexto(
      noticia.titulo +
        " " +
        noticia.subtitulo +
        " " +
        noticia.resumen +
        " " +
        obtenerCategoria(noticia.categoria) +
        " " +
        noticia.etiquetas.join(" "),
    );

    if (texto.includes(termino)) {
      resultados.push(noticia);
    }
  }

  return resultados;
}

// Buscador instantáneo

function inicializarBuscador() {
  const campo = $(".buscador input");
  const contenedor = $("#resultados-busqueda");

  campo.on("input", function () {
    const consulta = campo.val().trim();

    contenedor.empty();

    // Ocultar si el buscador está vacío

    if (consulta === "") {
      contenedor.prop("hidden", true);
      return;
    }

    const resultados = buscarNoticias(consulta);

    contenedor.prop("hidden", false);

    // Si no existen coincidencias

    if (resultados.length === 0) {
      contenedor.text("No se han encontrado noticias.");
      return;
    }

    // Mostrar un máximo de cinco noticias

    const cantidad = Math.min(resultados.length, 5);

    for (let i = 0; i < cantidad; i++) {
      const noticia = resultados[i];

      const enlace = $("<a>")
        .addClass("resultado-busqueda")
        .attr("href", "noticia.html?id=" + noticia.id);

      const categoria = $("<span>")
        .addClass("resultado-categoria")
        .text(obtenerCategoria(noticia.categoria));

      const titulo = $("<span>")
        .addClass("resultado-titulo")
        .text(noticia.titulo);

      enlace.append(categoria, titulo);

      contenedor.append(enlace);
    }

    // Enlace a todos los resultados

    const verTodos = $("<a>")
      .addClass("ver-resultados")
      .attr("href", "listado.html?q=" + encodeURIComponent(consulta))
      .text("Ver todos los resultados (" + resultados.length + ")");

    contenedor.append(verTodos);
  });

  // Cerrar al pulsar fuera del buscador

  $(document).on("click", function (evento) {
    if ($(evento.target).closest(".buscador").length === 0) {
      contenedor.prop("hidden", true);
    }
  });

  // Cerrar con la tecla Escape

  $(".buscador").on("keydown", function (evento) {
    if (evento.key === "Escape") {
      campo.trigger("focus");
      contenedor.prop("hidden", true);
    }
  });

  // Evitar búsquedas que solo contienen espacios

  $(".buscador").on("submit", function (evento) {
    if (campo.val().trim() === "") {
      evento.preventDefault();
    }
  });
}

// Mostrar todos los resultados de una búsqueda

function mostrarBusqueda(consulta) {
  consulta = consulta.trim();

  document.title = "Resultados de búsqueda | Horizonte";

  $("#listado-titulo").text("Resultados de búsqueda");

  $("#listado-ruta").text("Búsqueda");

  $("#listado-descripcion").text('Resultados para "' + consulta + '"');

  $(".buscador input").val(consulta);

  // Buscar coincidencias

  noticiasListado = buscarNoticias(consulta);

  // Mostrar los resultados

  ordenarListado();

  // Permitir cambiar el orden

  $("#orden-noticias").on("change", function () {
    ordenarListado();
  });
}

// Recuperar favoritos del navegador

function cargarFavoritos() {
  const datos = localStorage.getItem("horizonte_favoritos");

  if (datos !== null) {
    favoritos = JSON.parse(datos);
  }

  actualizarContadorFavoritos();
}

// Buscar la posición de una noticia en favoritos

function posicionFavorito(id) {
  for (let i = 0; i < favoritos.length; i++) {
    if (favoritos[i].id === id) {
      return i;
    }
  }

  return -1;
}

// Actualizar el contador de la cabecera

function actualizarContadorFavoritos() {
  $("#contador-favoritos").text(favoritos.length);

  if (favoritos.length === 0) {
    $("#contador-favoritos").prop("hidden", true);
  } else {
    $("#contador-favoritos").prop("hidden", false);
  }

  $(".acceso-favoritos").attr(
    "aria-label",
    "Noticias guardadas: " + favoritos.length,
  );
}

// Guardar o eliminar un favorito

function cambiarFavorito(id) {
  const posicion = posicionFavorito(id);

  if (posicion === -1) {
    favoritos.unshift({
      id: id,
      fechaGuardado: new Date().toISOString(),
    });
  } else {
    favoritos.splice(posicion, 1);
  }

  guardarFavoritos();
}

// Guardar los cambios

function guardarFavoritos() {
  localStorage.setItem("horizonte_favoritos", JSON.stringify(favoritos));

  actualizarContadorFavoritos();

  $(".boton-favorito").each(function () {
    actualizarBotonFavorito($(this));
  });

  if ($("#pagina-favoritos").length > 0) {
    pintarFavoritos();
  }
}

// Crear un botón de favoritos

function crearBotonFavorito(noticia) {
  const boton = $("<button>")
    .attr("type", "button")
    .attr("data-id", noticia.id)
    .attr("aria-label", "Guardar en favoritos: " + noticia.titulo)
    .addClass("boton-favorito");

  const icono = $("<img>")
    .attr("src", "assets/icons/favorito.svg")
    .attr("alt", "");

  boton.append(icono);

  actualizarBotonFavorito(boton);

  return boton;
}

// Actualizar el aspecto del botón

function actualizarBotonFavorito(boton) {
  const id = Number(boton.attr("data-id"));

  if (posicionFavorito(id) !== -1) {
    boton.addClass("guardado");
    boton.attr("title", "Quitar de favoritos");
    boton.attr("aria-pressed", "true");
  } else {
    boton.removeClass("guardado");
    boton.attr("title", "Guardar noticia");
    boton.attr("aria-pressed", "false");
  }
}

// Activar los eventos de favoritos

function inicializarFavoritos() {
  cargarFavoritos();

  $(document).on("click", ".boton-favorito", function () {
    const id = Number($(this).attr("data-id"));

    cambiarFavorito(id);
  });
}

// Inicializar la página de favoritos

function mostrarFavoritos() {
  // Añadir las categorías al selector

  for (let i = 0; i < categorias.length; i++) {
    const opcion = $("<option>")
      .val(categorias[i].id)
      .text(categorias[i].nombre);

    $("#favoritos-filtro").append(opcion);
  }

  pintarFavoritos();

  // Filtrar por categoría

  $("#favoritos-filtro").on("change", function () {
    pintarFavoritos();
  });

  // Eliminar todos los favoritos

  $("#vaciar-favoritos").on("click", function () {
    if (confirm("¿Quieres eliminar todas las noticias guardadas?")) {
      favoritos = [];

      guardarFavoritos();
    }
  });
}

// Dibujar las noticias guardadas

function pintarFavoritos() {
  const filtro = $("#favoritos-filtro").val();

  let cantidad = 0;

  $("#noticias-grid").empty();

  $("#mensaje-favoritos").text("");

  $("#explorar-noticias").prop("hidden", true);

  // Recorrer las noticias guardadas

  for (let i = 0; i < favoritos.length; i++) {
    for (let j = 0; j < noticias.length; j++) {
      const noticia = noticias[j];

      if (noticia.id === favoritos[i].id) {
        if (filtro === "todas" || noticia.categoria === filtro) {
          const columna = $("<div>").addClass("col-12");

          columna.append(crearTarjeta(noticia, false));

          $("#noticias-grid").append(columna);

          cantidad++;
        }

        break;
      }
    }
  }

  // Actualizar contador

  $("#favoritos-contador").text(cantidad + " noticias guardadas");

  $("#vaciar-favoritos").prop("disabled", favoritos.length === 0);

  // Mostrar mensajes si no hay resultados

  if (favoritos.length === 0) {
    $("#mensaje-favoritos").text("Todavía no tienes noticias guardadas.");

    $("#explorar-noticias").prop("hidden", false);
  } else if (cantidad === 0) {
    $("#mensaje-favoritos").text(
      "No tienes noticias guardadas en esta categoría.",
    );
  }
}

// Ejecutar cuando la página esté preparada

$(document).ready(function () {
  cargarNoticias();
});
