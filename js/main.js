
// 1. Mostrar la fecha actual

const fecha = new Date();

document.getElementById("fecha-actual").textContent =
    fecha.toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });


// 2. Menú responsive

const botonMenu = document.getElementById("boton-menu");
const menu = document.getElementById("menu-principal");

botonMenu.addEventListener("click", function () {

    menu.classList.toggle("menu-abierto");

    if (menu.classList.contains("menu-abierto")) {
        botonMenu.setAttribute("aria-expanded", "true");
        botonMenu.setAttribute("aria-label", "Cerrar menú");
    } else {
        botonMenu.setAttribute("aria-expanded", "false");
        botonMenu.setAttribute("aria-label", "Abrir menú");
    }

});


// 3. Reducir la cabecera al hacer scroll

const cabecera = document.getElementById("site-header");

window.addEventListener("scroll", function () {

    if (window.scrollY > 120) {
        cabecera.classList.add("cabecera-compacta");
    }

    if (window.scrollY < 40) {
        cabecera.classList.remove("cabecera-compacta");
    }

});


// 4. Modo claro y oscuro

const botonTema = document.getElementById("boton-tema");
const iconoLuna = document.getElementById("icono-luna");
const iconoSol = document.getElementById("icono-sol");

function aplicarTema(tema) {

    if (tema === "oscuro") {

        document.body.classList.add("modo-oscuro");

        iconoLuna.hidden = true;
        iconoSol.hidden = false;

        botonTema.setAttribute("aria-label", "Activar modo claro");

    } else {

        document.body.classList.remove("modo-oscuro");

        iconoLuna.hidden = false;
        iconoSol.hidden = true;

        botonTema.setAttribute("aria-label", "Activar modo oscuro");

    }

}


// 5. Recuperar el tema guardado

const temaGuardado = localStorage.getItem("horizonte_tema");

aplicarTema(temaGuardado);


// 6. Cambiar y guardar el tema

botonTema.addEventListener("click", function () {

    if (document.body.classList.contains("modo-oscuro")) {

        aplicarTema("claro");
        localStorage.setItem("horizonte_tema", "claro");

    } else {

        aplicarTema("oscuro");
        localStorage.setItem("horizonte_tema", "oscuro");

    }

});
