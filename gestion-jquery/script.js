// Gestión de elementos con jQuery
$(function () {
    // Lista de imágenes (fondo transparente)
    const FRUTAS = [
        { nombre: "Manzana", img: "../img/manzana.svg" },
        { nombre: "Naranja", img: "../img/naranja.svg" },
        { nombre: "Plátano", img: "../img/platano.svg" },
        { nombre: "Fresa", img: "../img/fresa.svg" },
        { nombre: "Uvas", img: "../img/uvas.svg" },
        { nombre: "Sandía", img: "../img/sandia.svg" },
        { nombre: "Limón", img: "../img/limon.svg" },
        { nombre: "Cerezas", img: "../img/cerezas.svg" }
    ];

    // Estado inicial
    const COLOR_INICIAL = "#1f7a4d";
    const ELEMENTOS_INICIALES = [0, 1, 2, 3];

    const $lista = $("#lista");
    const $color = $("#color");

    // Devuelve una fruta al azar distinta de la actual (si se indica)
    function frutaAlAzar(actual) {
        let fruta;
        do {
            fruta = FRUTAS[Math.floor(Math.random() * FRUTAS.length)];
        } while (fruta.nombre === actual);
        return fruta;
    }

    // Crea el <li> de un elemento
    function crearElemento(fruta) {
        const $li = $("<li>").addClass("elemento").hide();
        $("<img>").attr({ src: fruta.img, alt: "" }).appendTo($li);
        $("<h2>").text(fruta.nombre).appendTo($li);
        $("<div>").addClass("botones")
            .append($("<button>").attr("type", "button").addClass("cambiar").text("Cambiar"))
            .append($("<button>").attr("type", "button").addClass("borrar").text("Borrar"))
            .appendTo($li);
        return $li;
    }

    function actualizarContador() {
        const n = $lista.children(".elemento").length;
        $("#contador").text(n + (n === 1 ? " fruta" : " frutas"));
        $lista.find(".vacio").remove();
        if (n === 0) {
            $lista.append($("<li>").addClass("vacio").text("No hay frutas. ¡Añade alguna!"));
        }
    }

    // Convierte #rrggbb a { h, s, l }
    function hexAHsl(hex) {
        const r = parseInt(hex.substr(1, 2), 16) / 255;
        const g = parseInt(hex.substr(3, 2), 16) / 255;
        const b = parseInt(hex.substr(5, 2), 16) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
            else if (max === g) h = (b - r) / d + 2;
            else h = (r - g) / d + 4;
            h *= 60;
        }
        return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    // Texto blanco o negro según lo claro que sea el fondo
    function colorTexto(hex) {
        const n = parseInt(hex.slice(1), 16);
        const canal = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        const L = 0.2126 * canal((n >> 16) & 255) + 0.7152 * canal((n >> 8) & 255) + 0.0722 * canal(n & 255);
        // Se elige el texto (blanco u oscuro) con mas contraste segun WCAG
        return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.0603) ? "#ffffff" : "#1a1a1a";
    }

    // Aplica el color a los elementos y los tonos a toda la página (extra)
    function aplicarColor(hex) {
        const hsl = hexAHsl(hex);
        const raiz = document.documentElement;
        $(raiz).css({
            "--h": String(hsl.h),
            "--s": Math.min(hsl.s, 70) + "%",
            "--color-elemento": hex,
            "--texto-elemento": colorTexto(hex)
        });
        $(".elemento").css("background-color", hex);
    }

    function resetear() {
        $lista.empty();
        $color.val(COLOR_INICIAL);
        aplicarColor(COLOR_INICIAL);
        $.each(ELEMENTOS_INICIALES, function (_, i) {
            crearElemento(FRUTAS[i]).appendTo($lista).fadeIn(300);
        });
        actualizarContador();
    }

    // Eventos del formulario
    $color.on("input", function () {
        aplicarColor($(this).val());
    });

    $("#anadir").on("click", function () {
        const $nuevo = crearElemento(frutaAlAzar());
        $nuevo.css("background-color", $color.val());
        $lista.append($nuevo);
        $nuevo.fadeIn(300);
        actualizarContador();
    });

    $("#resetear").on("click", resetear);

    // Eventos de cada elemento (delegación, sirve para los nuevos)
    $lista.on("click", ".cambiar", function () {
        const $li = $(this).closest(".elemento");
        const actual = $li.find("h2").text();
        const fruta = frutaAlAzar(actual);
        const $img = $li.find("img");
        $img.fadeOut(150, function () {
            $img.attr({ src: fruta.img, alt: "" }).fadeIn(150);
            $li.find("h2").text(fruta.nombre);
        });
    });

    $lista.on("click", ".borrar", function () {
        $(this).closest(".elemento").fadeOut(250, function () {
            $(this).remove();
            actualizarContador();
        });
    });

    resetear();
});
