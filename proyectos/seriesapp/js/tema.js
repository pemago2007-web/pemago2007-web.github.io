// ======== modo claro / modo oscuro (reto personal) ========

const html = document.documentElement;
const botonTema = document.querySelector("#boton-tema");
const iconoTema = botonTema.querySelector(".material-symbols-outlined");
const CLAVE_TEMA = "seriesapp-tema";

// decision: cambiar data-bs-theme en el html, porque bootstrap y mis variables cambian solas (y no cambiar cada color desde el js, porque seria enorme)
// decision: el icono muestra el modo al que vas, porque es lo que pasa al pulsar (y no el modo actual, porque confunde)
// decision: guardar el tema como texto sin json, porque es solo una palabra (y no json.stringify, porque no es un array ni un objeto)
function aplicarTema(tema) {
    html.setAttribute("data-bs-theme", tema);

    if (tema === "dark") {
        iconoTema.textContent = "light_mode";
    } else {
        iconoTema.textContent = "dark_mode";
    }

    localStorage.setItem(CLAVE_TEMA, tema)
}

// decision: comprobar null, porque la primera vez no hay tema guardado (y no aplicarlo siempre, porque pondria null en el html)
const temaGuardado = localStorage.getItem(CLAVE_TEMA)

if (temaGuardado !== null) {
    aplicarTema(temaGuardado)
}

botonTema.addEventListener("click", (e) => {
    const temaActual = html.getAttribute("data-bs-theme")
    if (temaActual === "dark") {
        aplicarTema("light")
    } else {
        aplicarTema("dark")
    }
})
