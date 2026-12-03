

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
}

// decision: some, porque solo quiero saber si esta o no (y no find, porque devuelve la serie y no un true o false)
function esFavorita(id) {
    return leerFavoritos().some((s) => s.id === id)
}
