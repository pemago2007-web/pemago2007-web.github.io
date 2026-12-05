

// decision: guardar la serie entera y no solo el id, porque la pagina de favoritos no tiene que pedir nada a la api (y no solo el id, porque habria que pedir cada serie otra vez)
const CLAVE_FAVORITOS = "seriesapp-favoritos";

// decision: devolver [] si no hay nada, porque la primera vez getitem da null (y no hacer json.parse directo, porque fallaria la app)
function leerFavoritos() {
    const guardado = localStorage.getItem(CLAVE_FAVORITOS)
    if (guardado === null) {
        return [];
    } else {
    return JSON.parse(guardado)
    }
}

// decision: json.stringify, porque localstorage solo guarda texto (y no guardar el array directo, porque se guardaria mal)
function guardarFavoritos(lista) {
    localStorage.setItem(CLAVE_FAVORITOS,JSON.stringify(lista))
    actualizarContadores()
}

// decision: some, porque solo quiero saber si esta o no (y no find, porque devuelve la serie y no un true o false)
function esFavorita(id) {
    return leerFavoritos().some((s) => s.id === id)
}


// ======== series vistas (reto personal) ========
// decision: otra clave para las vistas, porque es una lista distinta de favoritos (y no meterlas en favoritos, porque una serie puede estar vista y no gustarte)
const CLAVE_VISTAS = "seriesapp-vistas";

// decision: las mismas tres funciones que favoritos, porque funcionan igual (y no inventar otra forma, porque asi es mas facil de seguir)
function leerVistas() {
    const guardado = localStorage.getItem(CLAVE_VISTAS)
    if (guardado === null) {
        return [];
    } else {
        return JSON.parse(guardado)
    }
}

function guardarVistas(lista) {
    localStorage.setItem(CLAVE_VISTAS, JSON.stringify(lista))
    actualizarContadores()
}

function esVista(id) {
    return leerVistas().some((s) => s.id === id)
}


// ======== contadores de la barra ========
// decision: actualizar los contadores al guardar, porque asi cambian en cualquier pagina sin acordarme de llamarlos (y no en cada boton, porque se me olvidaria alguno)
// decision: vacio si es 0, porque el css lo oculta con :empty (y no poner un 0, porque no aporta nada)
function actualizarContadores() {
    const contadorFav = document.querySelector("#contador-favoritos")
    const contadorVistas = document.querySelector("#contador-vistas")
    const numFav = leerFavoritos().length
    const numVistas = leerVistas().length

    if (numFav > 0) {
        contadorFav.textContent = numFav
    } else {
        contadorFav.textContent = ""
    }

    if (numVistas > 0) {
        contadorVistas.textContent = numVistas
    } else {
        contadorVistas.textContent = ""
    }
}

actualizarContadores()
