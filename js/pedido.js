const NUMERO_WHATSAPP = "59163169691";

const PRECIO_DOBLE = 5;

const BEBIDAS = {
  te:     { nombre: "Tuki Té",     sabores: ["Menta", "Limón", "Té verde", "Milktea", "Fresa"] },
  batido: { nombre: "Tuki Batido", sabores: ["Durazno", "Fresa", "Arándano"] },
  frozen: { nombre: "Tuki Frozen", sabores: ["Durazno", "Fresa", "Arándano", "Maracuyá", "Sandía"] },
  soda:   { nombre: "Tuki Soda",   sabores: ["Menta Spark", "Lemon Spark", "Pink Spark"] },
  fruit:  { nombre: "Tuki Fruit",  sabores: ["Maracuyá", "Sandía", "Fresa"] }
};

const PERLAS = ["Mandarina", "Manzana", "Mora", "Redbull", "Frutos rojos", "Limón", "Fresa"];

function crearEnlaceWhatsApp(texto) {
  let base = "https://wa.me/";
  if (NUMERO_WHATSAPP !== "") {
    base = base + NUMERO_WHATSAPP;
  }
  return base + "?text=" + encodeURIComponent(texto);
}

function activarEnlacesWhatsApp() {
  const enlaces = document.querySelectorAll("[data-whatsapp]");
  enlaces.forEach(function (enlace) {
    enlace.href = crearEnlaceWhatsApp(enlace.dataset.whatsapp);
    enlace.target = "_blank";
    enlace.rel = "noopener";
  });

  if (NUMERO_WHATSAPP !== "") {
    document.querySelectorAll("[data-numero-texto]").forEach(function (el) {
      el.textContent = "+591 " + NUMERO_WHATSAPP.replace("591", "");
    });
    document.querySelectorAll("[data-sin-numero]").forEach(function (el) {
      el.classList.add("d-none");
    });
  }
}

function copiarTexto(texto, elementoAviso) {
  function avisar(mensaje) {
    if (!elementoAviso) return;
    elementoAviso.textContent = mensaje;
    setTimeout(function () { elementoAviso.textContent = ""; }, 3000);
  }

  function copiarAlternativo() {
    const temporal = document.createElement("textarea");
    temporal.value = texto;
    document.body.appendChild(temporal);
    temporal.select();
    try {
      document.execCommand("copy");
      avisar("¡Pedido copiado!");
    } catch (error) {
      avisar("No se pudo copiar. Selecciona el texto y cópialo a mano.");
    }
    document.body.removeChild(temporal);
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto)
      .then(function () { avisar("¡Pedido copiado!"); })
      .catch(copiarAlternativo);
  } else {
    copiarAlternativo();
  }
}

function guardarPedido(texto) {
  try { localStorage.setItem("tukiUltimoPedido", texto); } catch (error) {  }
}
function leerPedidoGuardado() {
  try { return localStorage.getItem("tukiUltimoPedido") || ""; } catch (error) { return ""; }
}

function iniciarArmador() {
  const caja = document.getElementById("armador");
  if (!caja) return;

  const textoPedido = document.getElementById("textoPedido");
  const btnCopiar = document.getElementById("btnCopiar");
  const btnWhatsapp = document.getElementById("btnWhatsapp");
  const avisoCopiado = document.getElementById("avisoCopiado");
  const chkDoble = document.getElementById("chkDoble");

  const estado = { bebida: "", sabor: "", perla: "", doble: false };

  const params = new URLSearchParams(window.location.search);
  if (BEBIDAS[params.get("bebida")]) { estado.bebida = params.get("bebida"); }
  if (params.get("doble") === "si") { estado.doble = true; }

  function pintarBotones(idContenedor, opciones, elegido, alElegir) {
    const contenedor = document.getElementById(idContenedor);
    contenedor.innerHTML = "";
    opciones.forEach(function (op) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "chip" + (op.valor === elegido ? " activo" : "");
      boton.textContent = op.texto;
      boton.setAttribute("aria-pressed", op.valor === elegido ? "true" : "false");
      boton.addEventListener("click", function () { alElegir(op.valor); });
      contenedor.appendChild(boton);
    });
  }

  function armarMensaje() {
    if (estado.bebida === "" || estado.sabor === "") { return ""; }
    let mensaje = "Hola Tuki Boba, quiero un " + BEBIDAS[estado.bebida].nombre + " de " + estado.sabor;
    if (estado.perla !== "") {
      mensaje += " con perlas explosivas de " + estado.perla;
    }
    if (estado.doble) {
      mensaje += " y porción doble de perlitas (+" + PRECIO_DOBLE + " Bs)";
    }
    return mensaje + ".";
  }

  function actualizar() {

    const listaBebidas = Object.keys(BEBIDAS).map(function (clave) {
      return { valor: clave, texto: BEBIDAS[clave].nombre };
    });
    pintarBotones("opcionesBebida", listaBebidas, estado.bebida, function (valor) {
      estado.bebida = valor;
      estado.sabor = "";
      actualizar();
    });

    const aviso = document.getElementById("avisoSabores");
    if (estado.bebida === "") {
      document.getElementById("opcionesSabor").innerHTML = "";
      aviso.textContent = "Primero elige una bebida.";
    } else {
      aviso.textContent = "";
      const listaSabores = BEBIDAS[estado.bebida].sabores.map(function (s) {
        return { valor: s, texto: s };
      });
      pintarBotones("opcionesSabor", listaSabores, estado.sabor, function (valor) {
        estado.sabor = valor;
        actualizar();
      });
    }

    const listaPerlas = PERLAS.map(function (p) { return { valor: p, texto: p }; });
    pintarBotones("opcionesPerla", listaPerlas, estado.perla, function (valor) {
      estado.perla = (estado.perla === valor) ? "" : valor;
      actualizar();
    });

    chkDoble.checked = estado.doble;

    const mensaje = armarMensaje();
    if (mensaje === "") {
      textoPedido.value = "Elige una bebida y un sabor para armar tu pedido.";
      btnCopiar.disabled = true;
      btnWhatsapp.classList.add("disabled");
      btnWhatsapp.setAttribute("aria-disabled", "true");
      btnWhatsapp.removeAttribute("href");
    } else {
      textoPedido.value = mensaje;
      btnCopiar.disabled = false;
      btnWhatsapp.classList.remove("disabled");
      btnWhatsapp.setAttribute("aria-disabled", "false");
      btnWhatsapp.href = crearEnlaceWhatsApp(mensaje);
      guardarPedido(mensaje);
    }
  }

  chkDoble.addEventListener("change", function () {
    estado.doble = chkDoble.checked;
    actualizar();
  });

  btnCopiar.addEventListener("click", function () {
    copiarTexto(textoPedido.value, avisoCopiado);
  });

  actualizar();
}

function iniciarFormularioEnvio() {
  const form = document.getElementById("formEnvio");
  if (!form) return;

  const avisoCopiado = document.getElementById("avisoCopiadoEnvio");

  function armarMensajeEnvio() {
    return "Hola Tuki Boba, quiero hacer un pedido para enviar.\n" +
           "Nombre: " + form.elements.nombre.value + "\n" +
           "Teléfono: " + form.elements.telefono.value + "\n" +
           "Dirección: " + form.elements.direccion.value + "\n" +
           "Referencia: " + form.elements.referencia.value + "\n" +
           "Pedido: " + form.elements.pedido.value;
  }

  document.getElementById("btnUsarPedido").addEventListener("click", function () {
    const guardado = leerPedidoGuardado();
    if (guardado === "") {
      avisoCopiado.textContent = "Todavía no armaste un vaso. Ve a «Arma tu vaso».";
    } else {
      form.elements.pedido.value = guardado;
      avisoCopiado.textContent = "";
    }
  });

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    window.open(crearEnlaceWhatsApp(armarMensajeEnvio()), "_blank");
  });

  document.getElementById("btnCopiarEnvio").addEventListener("click", function () {
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;
    copiarTexto(armarMensajeEnvio(), avisoCopiado);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  activarEnlacesWhatsApp();
  iniciarArmador();
  iniciarFormularioEnvio();
});
