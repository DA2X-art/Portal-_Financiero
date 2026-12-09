// noticias.js: carga de datos, tarjetas, portada, noticia individual y listados por categoría.
// Es el archivo "central": los demás (buscador, favoritos, para-ti) usan sus variables y funciones.

// Datos compartidos por todos los archivos
let noticias = [];
let categorias = [];

// Variables de la portada (scroll infinito)
let ultimasNoticias = [];
let noticiasMostradas = 0;
const noticiasPorCarga = 6;

// Variable de las páginas de listado (categorías y búsqueda)
let noticiasListado = [];

// Se ejecuta cuando la página está lista: arranca la carga de datos
$(document).ready(function () {
  cargarNoticias();
});

// Escribe un mensaje de error en el sitio que exista en la página actual
function mostrarErrorCarga(mensaje) {
  $(
    '#noticia-principal, #error-noticia, #mensaje-listado, #mensaje-favoritos, #mensaje-para-ti'
  ).text(mensaje);
}

// Carga primero las categorías y después las noticias (las noticias necesitan las categorías)
function cargarNoticias() {
  $.getJSON('data/categorias.json', function (datosCategorias) {
    categorias = datosCategorias;

    $.getJSON('data/noticias.json', function (datosNoticias) {
      noticias = datosNoticias;
      iniciarPagina();
    }).fail(function () {
      mostrarErrorCarga('No se han podido cargar las noticias.');
    });
  }).fail(function () {
    mostrarErrorCarga('No se han podido cargar las categorías.');
  });
}

// Con los datos ya cargados, decide qué página es mirando qué elemento existe en el HTML
function iniciarPagina() {
  inicializarBuscador();
  inicializarFavoritos();

  if ($('#pagina-para-ti').length > 0) {
    inicializarParaTi();
  } else if ($('#pagina-favoritos').length > 0) {
    mostrarFavoritos();
  } else if ($('#noticia-detalle').length > 0) {
    mostrarNoticiaIndividual();
  } else if ($('#listado-noticias').length > 0) {
    mostrarListado();
  } else {
    mostrarPortada();
  }
}

// Funciones de comparación para ordenar con sort()
function ordenarPorFechaReciente(a, b) {
  return b.fecha.localeCompare(a.fecha);
}

function ordenarPorFechaAntigua(a, b) {
  return a.fecha.localeCompare(b.fecha);
}

function ordenarPorTitulo(a, b) {
  return a.titulo.localeCompare(b.titulo, 'es');
}

// Devuelve el nombre de una categoría a partir de su id (si no existe, devuelve el propio id)
function obtenerCategoria(id) {
  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].id === id) {
      return categorias[i].nombre;
    }
  }
  return id;
}

// Devuelve la noticia con ese id, o null si no existe
function buscarNoticiaPorId(id) {
  for (let i = 0; i < noticias.length; i++) {
    if (noticias[i].id === id) {
      return noticias[i];
    }
  }
  return null;
}

// Mete la tarjeta de una noticia dentro de una columna de Bootstrap en #noticias-grid
function agregarTarjetaAlGrid(noticia, clasesColumna) {
  const columna = $('<div>').addClass(clasesColumna);
  columna.append(crearTarjeta(noticia, false));
  $('#noticias-grid').append(columna);
}

// Crea la tarjeta de una noticia; la principal de la portada lleva además las "claves"
function crearTarjeta(noticia, esPrincipal) {
  const tarjeta = $('<article>').addClass('tarjeta-noticia');
  const enlace = $('<a>').attr('href', 'noticia.html?id=' + noticia.id);

  // Imagen (o un aviso si todavía no hay fotografía)
  if (noticia.imagen.ruta !== '') {
    const imagen = $('<img>')
      .attr('src', noticia.imagen.ruta)
      .attr('alt', noticia.imagen.alt)
      .addClass('noticia-imagen');
    enlace.append(imagen);
  } else {
    const imagenPendiente = $('<div>')
      .addClass('imagen-pendiente')
      .text('Fotografía pendiente');
    enlace.append(imagenPendiente);
  }

  // Texto de la tarjeta
  const contenido = $('<div>').addClass('noticia-contenido');
  const categoria = $('<span>')
    .addClass('noticia-categoria')
    .text(obtenerCategoria(noticia.categoria));
  const titulo = $('<h2>').addClass('noticia-titulo').text(noticia.titulo);
  const resumen = $('<p>').addClass('noticia-resumen').text(noticia.resumen);
  contenido.append(categoria, titulo, resumen);

  // Solo la noticia principal muestra la lista de claves
  if (esPrincipal) {
    const claves = $('<div>').addClass('noticia-claves');
    const tituloClaves = $('<h3>').text('Claves de la noticia');
    const lista = $('<ul>');

    for (let i = 0; i < noticia.claves.length; i++) {
      lista.append($('<li>').text(noticia.claves[i]));
    }

    claves.append(tituloClaves, lista);
    contenido.append(claves);
  }

  // Pie de la tarjeta: autor (solo principal), fecha y botón de favoritos
  const informacion = $('<div>').addClass('noticia-meta');

  if (esPrincipal) {
    informacion.append(
      $('<span>').addClass('noticia-autor').text(noticia.autor)
    );
  }

  // La fecha viene como 2025-12-05 y se muestra como 05/12/2025
  const fechaEspanola = noticia.fecha.split('-').reverse().join('/');
  informacion.append($('<span>').addClass('noticia-fecha').text(fechaEspanola));
  informacion.append(crearBotonFavorito(noticia));

  enlace.append(contenido);
  tarjeta.append(enlace, informacion);

  return tarjeta;
}

// ---------- PORTADA (index.html) ----------

// Reparte las noticias según su prioridad: 1 = principal, 2 = secundarias, resto = últimas
function mostrarPortada() {
  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];

    if (noticia.prioridad === 1) {
      $('#noticia-principal').append(crearTarjeta(noticia, true));
    } else if (noticia.prioridad === 2) {
      $('#noticias-secundarias').append(crearTarjeta(noticia, false));
    } else {
      ultimasNoticias.push(noticia);
    }
  }

  ultimasNoticias.sort(ordenarPorFechaReciente);

  mostrarUltimasNoticias();
  activarCargaAutomatica();
}

// Añade 6 noticias más al final de la lista de últimas noticias
function mostrarUltimasNoticias() {
  let fin = noticiasMostradas + noticiasPorCarga;
  if (fin > ultimasNoticias.length) {
    fin = ultimasNoticias.length;
  }

  for (let i = noticiasMostradas; i < fin; i++) {
    agregarTarjetaAlGrid(ultimasNoticias[i], 'col-12 col-md-6 col-lg-4');
  }

  noticiasMostradas = fin;

  if (noticiasMostradas >= ultimasNoticias.length) {
    $('#scroll-sentinel').text('Has leído todas las noticias disponibles.');
  } else {
    $('#scroll-sentinel').text('Desplaza para cargar más noticias');
  }
}

// Scroll infinito: IntersectionObserver avisa cuando el centinela entra en pantalla
// (jQuery no tiene equivalente, por eso aquí se usa JavaScript puro)
function activarCargaAutomatica() {
  const centinela = document.getElementById('scroll-sentinel');

  const observador = new IntersectionObserver(function (entradas) {
    if (entradas[0].isIntersecting) {
      if (noticiasMostradas < ultimasNoticias.length) {
        mostrarUltimasNoticias();
      }

      // Cuando ya no quedan noticias, se deja de vigilar
      if (noticiasMostradas >= ultimasNoticias.length) {
        observador.disconnect();
      }
    }
  });

  observador.observe(centinela);
}

// ---------- NOTICIA INDIVIDUAL (noticia.html?id=...) ----------

// Lee el id de la URL, busca la noticia y la muestra
function mostrarNoticiaIndividual() {
  const parametros = new URLSearchParams(window.location.search);
  const id = Number(parametros.get('id'));
  const noticia = buscarNoticiaPorId(id);

  if (noticia === null) {
    $('#error-noticia').text('No se ha encontrado la noticia solicitada.');
    return;
  }

  rellenarNoticia(noticia);
  mostrarNoticiasRelacionadas(noticia);
}

// Rellena todos los huecos del HTML con los datos de la noticia
function rellenarNoticia(noticia) {
  const categoria = obtenerCategoria(noticia.categoria);
  const fechaEspanola = noticia.fecha.split('-').reverse().join('/');

  // Datos generales
  document.title = noticia.titulo + ' | Horizonte';
  $('#articulo-categoria').text(categoria);
  $('#articulo-titulo').text(noticia.titulo);
  $('#articulo-subtitulo').text(noticia.subtitulo);
  $('#articulo-autor').text(noticia.autor);
  $('#articulo-fecha').text(fechaEspanola).attr('datetime', noticia.fecha);
  $('#articulo-categoria-enlace')
    .text(categoria)
    .attr('href', 'listado.html?categoria=' + noticia.categoria);

  // Fotografía y sus créditos
  $('#articulo-imagen')
    .attr('src', noticia.imagen.ruta)
    .attr('alt', noticia.imagen.alt);

  const credito = $('<a>')
    .attr('href', noticia.imagen.fuente)
    .text(noticia.imagen.credito);
  const licencia = $('<a>')
    .attr('href', noticia.imagen.urlLicencia)
    .text(noticia.imagen.licencia);
  $('#articulo-credito').append(
    'Fotografía de archivo: ',
    credito,
    ' · ',
    licencia
  );

  // Párrafos del texto
  for (let i = 0; i < noticia.contenido.length; i++) {
    $('#articulo-texto').append($('<p>').text(noticia.contenido[i]));
  }

  // Claves de la noticia
  for (let i = 0; i < noticia.claves.length; i++) {
    $('#articulo-claves').append($('<li>').text(noticia.claves[i]));
  }

  // Fuentes originales
  for (let i = 0; i < noticia.fuentes.length; i++) {
    const fuente = noticia.fuentes[i];
    const enlace = $('<a>').attr('href', fuente.url).text(fuente.nombre);
    $('#articulo-fuentes-lista').append($('<li>').append(enlace));
  }

  // Botón de favoritos
  $('#articulo-favorito').empty();
  $('#articulo-favorito').append(crearBotonFavorito(noticia));

  // El artículo está oculto en el HTML hasta que todo está relleno
  $('#noticia-detalle').prop('hidden', false);
}

// Muestra hasta 3 noticias más de la misma categoría
function mostrarNoticiasRelacionadas(noticiaActual) {
  let cantidad = 0;

  for (let i = 0; i < noticias.length; i++) {
    const noticia = noticias[i];
    const mismaCategoria = noticia.categoria === noticiaActual.categoria;
    const esOtraNoticia = noticia.id !== noticiaActual.id;

    if (mismaCategoria && esOtraNoticia) {
      agregarTarjetaAlGrid(noticia, 'col-12 col-md-6 col-lg-4');
      cantidad++;

      if (cantidad === 3) {
        break;
      }
    }
  }

  if (cantidad > 0) {
    $('#noticias-relacionadas').prop('hidden', false);
  }
}

// ---------- LISTADOS (listado.html?categoria=... o ?q=...) ----------

// Decide si es una búsqueda o una categoría y prepara la lista de noticias
function mostrarListado() {
  const parametros = new URLSearchParams(window.location.search);
  const consulta = parametros.get('q');

  // Si hay ?q=, es una búsqueda (la función está en buscador.js)
  if (consulta !== null) {
    mostrarBusqueda(consulta);
    return;
  }

  const categoriaId = parametros.get('categoria');
  let categoriaEncontrada = null;
  noticiasListado = [];

  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].id === categoriaId) {
      categoriaEncontrada = categorias[i];
      break;
    }
  }

  if (categoriaEncontrada === null) {
    $('#listado-titulo').text('Categoría no encontrada');
    $('#mensaje-listado').text('La categoría solicitada no existe.');
    $('#orden-noticias').prop('disabled', true);
    return;
  }

  // Textos de la cabecera del listado
  $('#listado-titulo').text(categoriaEncontrada.nombre);
  $('#listado-ruta').text(categoriaEncontrada.nombre);
  $('#listado-descripcion').text(categoriaEncontrada.descripcion);
  document.title = categoriaEncontrada.nombre + ' | Horizonte';

  // Se guardan solo las noticias de esa categoría
  for (let i = 0; i < noticias.length; i++) {
    if (noticias[i].categoria === categoriaId) {
      noticiasListado.push(noticias[i]);
    }
  }

  // Se marca la categoría activa en el menú
  const enlaceMenu = $(
    ".menu-categorias a[href='listado.html?categoria=" + categoriaId + "']"
  );
  enlaceMenu.addClass('activo');
  enlaceMenu.attr('aria-current', 'page');

  ordenarListado();

  $('#orden-noticias').on('change', function () {
    ordenarListado();
  });
}

// Ordena noticiasListado según el selector (#orden-noticias) y vuelve a dibujarlo
function ordenarListado() {
  const orden = $('#orden-noticias').val();

  if (orden === 'recientes') {
    noticiasListado.sort(ordenarPorFechaReciente);
  } else if (orden === 'antiguas') {
    noticiasListado.sort(ordenarPorFechaAntigua);
  } else {
    noticiasListado.sort(ordenarPorTitulo);
  }

  pintarListado();
}

// Dibuja las tarjetas del listado
function pintarListado() {
  $('#noticias-grid').empty();
  $('#listado-contador').text(noticiasListado.length + ' noticias disponibles');

  if (noticiasListado.length === 0) {
    $('#mensaje-listado').text('No hay noticias disponibles.');
    return;
  }

  $('#mensaje-listado').text('');

  for (let i = 0; i < noticiasListado.length; i++) {
    agregarTarjetaAlGrid(noticiasListado[i], 'col-12 col-md-6 col-lg-4');
  }
}
