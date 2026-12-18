// Human Benchmark con JavaScript puro (transformación de la versión jQuery)
// Estados: inicial -> esperando -> rojo -> resultado (o pronto si se pulsa antes)
document.addEventListener("DOMContentLoaded", function () {
    const pantalla = document.getElementById("pantalla");
    let estado = "inicial";
    let temporizador = null;
    let inicio = 0;
    const tiempos = [];

    function mostrar(nuevoEstado, icono, titulo, texto) {
        estado = nuevoEstado;
        pantalla.classList.remove("inicial", "esperando", "rojo", "resultado", "pronto");
        pantalla.classList.add(nuevoEstado);
        document.getElementById("icono").textContent = icono;
        document.getElementById("titulo").textContent = titulo;
        document.getElementById("texto").innerHTML = texto;
    }

    // Estado 2: espera un tiempo al azar (entre 2 y 5 s) y pasa a rojo
    function empezarEspera() {
        mostrar("esperando", "…", "Espera al rojo...", "No pulses todavía.");
        const espera = 2000 + Math.random() * 3000;
        temporizador = setTimeout(ponerRojo, espera);
    }

    // Estado 3: pantalla roja, empieza a contar
    function ponerRojo() {
        mostrar("rojo", "●", "¡PULSA!", "¡Ya!");
        inicio = performance.now();
    }

    // Estado 4: muestra el tiempo
    function terminar() {
        const ms = Math.round(performance.now() - inicio);
        tiempos.push(ms);
        mostrar("resultado", "⏱", ms + " ms", "Pulsa para volver a intentarlo.");
        actualizarEstadisticas(ms);
    }

    // Pulsado antes de tiempo
    function demasiadoPronto() {
        clearTimeout(temporizador);
        mostrar("pronto", "!", "¡Demasiado pronto!", "Has pulsado antes de que se pusiera roja.<br>Pulsa para volver a intentarlo.");
    }

    function actualizarEstadisticas(ms) {
        const mejor = Math.min(...tiempos);
        const media = Math.round(tiempos.reduce((a, b) => a + b, 0) / tiempos.length);
        document.getElementById("ultimo").textContent = ms + " ms";
        document.getElementById("mejor").textContent = mejor + " ms";
        document.getElementById("media").textContent = media + " ms";
        document.getElementById("intentos").textContent = tiempos.length;

        const lista = document.getElementById("tiempos");
        const li = document.createElement("li");
        li.textContent = ms + " ms";
        lista.prepend(li);
        while (lista.children.length > 10) {
            lista.lastElementChild.remove();
        }
    }

    function pulsar() {
        switch (estado) {
            case "inicial":
            case "resultado":
            case "pronto":
                empezarEspera();
                break;
            case "esperando":
                demasiadoPronto();
                break;
            case "rojo":
                terminar();
                break;
        }
    }

    // mousedown responde antes que click
    pantalla.addEventListener("mousedown", function (e) {
        if (e.button === 0) pulsar();
    });

    // Accesible con teclado (espacio o intro)
    pantalla.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (!e.repeat) pulsar();
        }
    });
});
