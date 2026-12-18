// Gestión de elementos con JavaScript puro (transformación de la versión jQuery)
document.addEventListener("DOMContentLoaded", function () {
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

    const lista = document.getElementById("lista");
    const color = document.getElementById("color");

    // Devuelve una fruta al azar distinta de la actual (si se indica)
    function frutaAlAzar(actual) {
        let fruta;
        do {
            fruta = FRUTAS[Math.floor(Math.random() * FRUTAS.length)];
        } while (fruta.nombre === actual);
        return fruta;
    }

    // Equivalente a fadeIn / fadeOut de jQuery
    function aparecer(el) {
        el.style.opacity = "0";
        el.style.transition = "opacity 0.3s";
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { el.style.opacity = "1"; });
        });
    }

    function desaparecer(el, alTerminar) {
        el.style.transition = "opacity 0.25s";
        el.style.opacity = "0";
        setTimeout(alTerminar, 250);
    }

    // Crea el <li> de un elemento
    function crearElemento(fruta) {
        const li = document.createElement("li");
        li.className = "elemento";

        const img = document.createElement("img");
        img.src = fruta.img;
        img.alt = "";

        const h2 = document.createElement("h2");
        h2.textContent = fruta.nombre;

        const botones = document.createElement("div");
        botones.className = "botones";

        const cambiar = document.createElement("button");
        cambiar.type = "button";
        cambiar.className = "cambiar";
        cambiar.textContent = "Cambiar";

        const borrar = document.createElement("button");
        borrar.type = "button";
        borrar.className = "borrar";
        borrar.textContent = "Borrar";

        botones.append(cambiar, borrar);
        li.append(img, h2, botones);
        return li;
    }

    function actualizarContador() {
        const n = lista.querySelectorAll(".elemento").length;
        document.getElementById("contador").textContent = n + (n === 1 ? " fruta" : " frutas");
        const vacio = lista.querySelector(".vacio");
        if (vacio) vacio.remove();
        if (n === 0) {
            const li = document.createElement("li");
            li.className = "vacio";
            li.textContent = "No hay frutas. ¡Añade alguna!";
            lista.appendChild(li);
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
        const raiz = document.documentElement.style;
        raiz.setProperty("--h", String(hsl.h));
        raiz.setProperty("--s", Math.min(hsl.s, 70) + "%");
        raiz.setProperty("--color-elemento", hex);
        raiz.setProperty("--texto-elemento", colorTexto(hex));
        lista.querySelectorAll(".elemento").forEach(function (el) {
            el.style.backgroundColor = hex;
        });
    }

    function resetear() {
        lista.innerHTML = "";
        color.value = COLOR_INICIAL;
        aplicarColor(COLOR_INICIAL);
        ELEMENTOS_INICIALES.forEach(function (i) {
            const li = crearElemento(FRUTAS[i]);
            lista.appendChild(li);
            aparecer(li);
        });
        actualizarContador();
    }

    // Eventos del formulario
    color.addEventListener("input", function () {
        aplicarColor(this.value);
    });

    document.getElementById("anadir").addEventListener("click", function () {
        const nuevo = crearElemento(frutaAlAzar());
        nuevo.style.backgroundColor = color.value;
        lista.appendChild(nuevo);
        aparecer(nuevo);
        actualizarContador();
    });

    document.getElementById("resetear").addEventListener("click", resetear);

    // Eventos de cada elemento (delegación, sirve para los nuevos)
    lista.addEventListener("click", function (e) {
        const li = e.target.closest(".elemento");
        if (!li) return;

        if (e.target.classList.contains("cambiar")) {
            const h2 = li.querySelector("h2");
            const img = li.querySelector("img");
            const fruta = frutaAlAzar(h2.textContent);
            img.style.transition = "opacity 0.15s";
            img.style.opacity = "0";
            setTimeout(function () {
                img.src = fruta.img;
                img.alt = "";
                h2.textContent = fruta.nombre;
                img.style.opacity = "1";
            }, 150);
        }

        if (e.target.classList.contains("borrar")) {
            desaparecer(li, function () {
                li.remove();
                actualizarContador();
            });
        }
    });

    resetear();
});
