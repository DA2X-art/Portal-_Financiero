// Categorías que el usuario ha elegido guardar.
let interesesParaTi = [];

// función para crear una casilla por cada categoría del JSON.
function crearOpcionesIntereses() {
  for (let i = 0; i < categorias.length; i++) {
    const categoria = categorias[i];

    const columna = $('<div>').addClass('col-12 col-md-6 col-lg-4');
    const tarjeta = $('<label>').addClass('tarjeta-interes');
    const casilla = $('<input>').attr('type', 'checkbox').val(categoria.id);
    const contenido = $('<div>');
    const nombre = $('<span>').addClass('interes-nombre').text(categoria.nombre);
    const descripcion = $('<span>').addClass('interes-descripcion').text(categoria.descripcion);

    contenido.append(nombre, descripcion);
    tarjeta.append(casilla, contenido);
    columna.append(tarjeta);
    $('#intereses-grid').append(columna);
  }
}

// función para mostrar el formulario para elegir o editar las preferencias.
function mostrarIntereses() {
  $('#panel-intereses').prop('hidden', false);
  $('#para-ti-resultados').prop('hidden', true);
  $('#error-intereses').text('');
  $('#intereses-grid input').each(function () {
    const id = $(this).val();
    $(this).prop('checked', interesesParaTi.includes(id));
  });

  $('#cancelar-intereses').prop('hidden', interesesParaTi.length === 0);
}

// función para mostrar las noticias que coinciden con las categorías elegidas.
function mostrarNoticiasParaTi() {
  $('#panel-intereses').prop('hidden', true);
  $('#para-ti-resultados').prop('hidden', false);
  $('#noticias-grid').empty();
  $('#intereses-seleccionados').empty();

  for (let i = 0; i < interesesParaTi.length; i++) {
    const nombre = obtenerCategoria(interesesParaTi[i]);
    $('#intereses-seleccionados').append(
      $('<span>').addClass('etiqueta-interes').text(nombre)
    );
  }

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

// función para inicializar la sección Para ti
function inicializarParaTi() {

  const datos = localStorage.getItem('horizonte_intereses');
  if (datos !== null) {
    interesesParaTi = JSON.parse(datos);
  }

  crearOpcionesIntereses();


  if (interesesParaTi.length === 0) {
    mostrarIntereses();
  } else {
    mostrarNoticiasParaTi();
  }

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

    localStorage.setItem('horizonte_intereses', JSON.stringify(interesesParaTi));

    mostrarNoticiasParaTi();
  });

  $('#editar-intereses').on('click', mostrarIntereses);
  $('#cancelar-intereses').on('click', mostrarNoticiasParaTi);
}
