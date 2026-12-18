// Human Benchmark con jQuery
// Estados: inicial -> esperando -> rojo -> resultado (o pronto si se pulsa antes)
$(function () {
    const $pantalla = $("#pantalla");
    let estado = "inicial";
    let temporizador = null;
    let inicio = 0;
    const tiempos = [];

    function mostrar(nuevoEstado, icono, titulo, texto) {
        estado = nuevoEstado;
        $pantalla.removeClass("inicial esperando rojo resultado pronto").addClass(nuevoEstado);
        $("#icono").text(icono);
        $("#titulo").text(titulo);
        $("#texto").html(texto);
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
        const mejor = Math.min.apply(null, tiempos);
        const media = Math.round(tiempos.reduce(function (a, b) { return a + b; }, 0) / tiempos.length);
        $("#ultimo").text(ms + " ms");
        $("#mejor").text(mejor + " ms");
        $("#media").text(media + " ms");
        $("#intentos").text(tiempos.length);

        const $lista = $("#tiempos");
        $("<li>").text(ms + " ms").hide().prependTo($lista).fadeIn(200);
        $lista.children().slice(10).remove();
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
    $pantalla.on("mousedown", function (e) {
        if (e.which === 1) pulsar();
    });

    // Accesible con teclado (espacio o intro)
    $pantalla.on("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (!e.originalEvent.repeat) pulsar();
        }
    });
});
