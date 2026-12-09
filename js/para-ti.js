// para-ti.js: página "Para ti": el usuario elige categorías y ve noticias personalizadas.

let interesesParaTi = [];

// Lee las categorías elegidas que están guardadas en localStorage
function cargarIntereses() {
  const datos = localStorage.getItem('horizonte_intereses');

  if (datos !== null) {
    interesesParaTi = JSON.parse(datos);
  }
}

// Crea una casilla (checkbox) por cada categoría
function crearOpcionesIntereses() {
  $('#intereses-grid').empty();

  for (let i = 0; i < categorias.length; i++) {
    const categoria = categorias[i];

    const columna = $('<div>').addClass('col-12 col-md-6 col-lg-4');
    const tarjeta = $('<label>').addClass('tarjeta-interes');
    const casilla = $('<input>').attr('type', 'checkbox').val(categoria.id);
    const contenido = $('<div>');
    const nombre = $('<span>')
      .addClass('interes-nombre')
      .text(categoria.nombre);
    const descripcion = $('<span>')
      .addClass('interes-descripcion')
      .text(categoria.descripcion);

    contenido.append(nombre, descripcion);
    tarjeta.append(casilla, contenido);
    columna.append(tarjeta);
    $('#intereses-grid').append(columna);
  }
}

// Muestra el formulario de preferencias y marca las casillas ya guardadas
function mostrarIntereses() {
  $('#panel-intereses').prop('hidden', false);
  $('#para-ti-resultados').prop('hidden', true);
  $('#error-intereses').text('');

  $('#intereses-grid input').each(function () {
    const id = $(this).val();
    const estaGuardado = interesesParaTi.includes(id);
    $(this).prop('checked', estaGuardado);
  });

  // El botón Cancelar solo tiene sentido si ya hay preferencias a las que volver
  $('#cancelar-intereses').prop('hidden', interesesParaTi.length === 0);
}

// Oculta el formulario y muestra las noticias de las categorías elegidas
function mostrarNoticiasParaTi() {
  $('#panel-intereses').prop('hidden', true);
  $('#para-ti-resultados').prop('hidden', false);
  $('#noticias-grid').empty();
  $('#intereses-seleccionados').empty();

  // Etiquetas con el nombre de cada interés elegido
  for (let i = 0; i < interesesParaTi.length; i++) {
    const nombre = obtenerCategoria(interesesParaTi[i]);
    $('#intereses-seleccionados').append(
      $('<span>').addClass('etiqueta-interes').text(nombre)
    );
  }

  // Se quedan solo las noticias cuya categoría está entre los intereses
  const seleccionadas = [];
  for (let i = 0; i < noticias.length; i++) {
    if (interesesParaTi.includes(noticias[i].categoria)) {
      seleccionadas.push(noticias[i]);
    }
  }

  seleccionadas.sort(ordenarPorFechaReciente);

  $('#para-ti-contador').text(seleccionadas.length + ' noticias para ti');

  for (let i = 0; i < seleccionadas.length; i++) {
    agregarTarjetaAlGrid(seleccionadas[i], 'col-12 col-md-6 col-lg-4');
  }
}

// Punto de entrada de la página (lo llama noticias.js cuando existe #pagina-para-ti)
function inicializarParaTi() {
  cargarIntereses();
  crearOpcionesIntereses();

  // Sin preferencias guardadas se pide elegirlas; con preferencias se muestran las noticias
  if (interesesParaTi.length === 0) {
    mostrarIntereses();
  } else {
    mostrarNoticiasParaTi();
  }

  // Guardar las preferencias al enviar el formulario
  $('#formulario-intereses').on('submit', function (evento) {
    evento.preventDefault();

    const seleccion = [];
    $('#intereses-grid input:checked').each(function () {
      seleccion.push($(this).val());
    });

    if (seleccion.length === 0) {
      $('#error-intereses').text('Selecciona al menos una categoría.');
      return;
    }

    interesesParaTi = seleccion;
    localStorage.setItem(
      'horizonte_intereses',
      JSON.stringify(interesesParaTi)
    );
    mostrarNoticiasParaTi();
  });

  $('#editar-intereses').on('click', function () {
    mostrarIntereses();
  });

  $('#cancelar-intereses').on('click', function () {
    mostrarNoticiasParaTi();
  });
}
