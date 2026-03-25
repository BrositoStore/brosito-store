export function extraerProductosDesdeHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const productos = [];
  const items = doc.querySelectorAll(".caja_producto");

  items.forEach((item) => {
    const nombre = item.querySelector(".descrip h1")?.innerText.trim();

    const precioTexto = item
      .querySelector(".datos strong")
      ?.innerText.replace("$", "")
      .replace(/\./g, "")
      .replace(",", "")
      .trim();

    const precio = parseInt(precioTexto, 10);

    const categoria = item.querySelector(".rubro_centrado")?.innerText.trim();

    const codigo = item
      .querySelector(".datos1")
      ?.innerText.replace("Cód.:", "")
      .split("\n")[0]
      .trim();

    const imagenes = Array.from(item.querySelectorAll(".foto img"))
      .map((img) => img.getAttribute("src") || "")
      .map((ruta) => {
        if (ruta.includes("Reyes del Oeste_files/")) {
          const nombreArchivo = ruta.split("Reyes del Oeste_files/")[1];
          return `/catalogo_imagenes/${nombreArchivo}`;
        }
        return ruta;
      })
      .filter(Boolean);

    if (nombre && !Number.isNaN(precio)) {
      productos.push({
        nombre,
        precio,
        categoria,
        codigo,
        imagen: imagenes[0] || "",
        imagenes,
      });
    }
  });

  return productos;
}