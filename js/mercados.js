
$(document).ready(function () {

    // Cargar los datos desde JSON

    $.getJSON("data/mercados.json", function (datos) {

        $("#fecha-mercados").text(
            "Datos históricos · " +
            datos.fecha.split("-").reverse().join("/")
        );

        for (let i = 0; i < datos.indicadores.length; i++) {

            const mercado = datos.indicadores[i];

            const indicador = $("<div>").addClass("indicador");

            const nombre = $("<a>")
                .addClass("indicador-nombre")
                .attr("href", mercado.fuente)
                .text(mercado.nombre);

            const valor = $("<span>")
                .addClass("indicador-valor")
                .text(mercado.valor.toLocaleString("es-ES", {
                    minimumFractionDigits: mercado.decimales,
                    maximumFractionDigits: mercado.decimales
                }));

            const variacion = $("<span>");

            if (mercado.variacion >= 0) {

                variacion.addClass("variacion-positiva");
                variacion.text("+" + mercado.variacion + " %");

            } else {

                variacion.addClass("variacion-negativa");
                variacion.text(mercado.variacion + " %");

            }

            // Crear el minigráfico

            const grafico = $("<canvas>")
                .attr("width", 50)
                .attr("height", 24)
                .attr("aria-hidden", "true");

            indicador.append(nombre, grafico, valor, variacion);

            $("#mercados-lista").append(indicador);

            dibujarGrafico(grafico[0], mercado.historico,
                           mercado.variacion);
        }

    }).fail(function () {

        $("#fecha-mercados").text(
            "No se han podido cargar los indicadores."
        );

    });

});


// Dibujar el minigráfico de cada indicador

function dibujarGrafico(canvas, valores, variacion) {

    const dibujo = canvas.getContext("2d");

    const minimo = Math.min(...valores);
    const maximo = Math.max(...valores);

    const diferencia = maximo - minimo || 1;

    if (variacion >= 0) {
        dibujo.strokeStyle = "#278653";
    } else {
        dibujo.strokeStyle = "#d94c4c";
    }

    dibujo.lineWidth = 1.5;
    dibujo.beginPath();

    for (let i = 0; i < valores.length; i++) {

        const x = 2 + i * (46 / (valores.length - 1));

        const y = 22 - ((valores[i] - minimo) / diferencia) * 20;

        if (i === 0) {
            dibujo.moveTo(x, y);
        } else {
            dibujo.lineTo(x, y);
        }

    }

    dibujo.stroke();

}



// Desplazamiento del banner

$(document).ready(function () {

    const lista = document.getElementById("mercados-lista");

    let pausado = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function actualizarBoton() {
        if (pausado) {
            $("#mercados-pausa").text("Reanudar");
        } else {
            $("#mercados-pausa").text("Pausar");
        }
    }

    actualizarBoton();

    // Movimiento automático

    setInterval(function () {

        if (!pausado && !lista.matches(":hover")
            && !lista.contains(document.activeElement)) {

            if (lista.scrollWidth > lista.clientWidth) {

                if (lista.scrollLeft + lista.clientWidth
                    >= lista.scrollWidth - 1) {

                    lista.scrollLeft = 0;

                } else {

                    lista.scrollLeft += 1;

                }

            }

        }

    }, 35);

    // Pausar o reanudar

    $("#mercados-pausa").on("click", function () {

        pausado = !pausado;
        actualizarBoton();

    });

    // Desplazamiento manual hacia la izquierda

    $("#mercados-anterior").on("click", function () {

        pausado = true;
        lista.scrollLeft -= 310;
        actualizarBoton();

    });

    // Desplazamiento manual hacia la derecha

    $("#mercados-siguiente").on("click", function () {

        pausado = true;
        lista.scrollLeft += 310;
        actualizarBoton();

    });

});
