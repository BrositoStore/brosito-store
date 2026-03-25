import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { extraerProductosDesdeHTML } from "./data/importador";

const categoriasBase = [
  "TODAS",
  "NOVEDADES",
  "ELECTRO Y HOGAR",
  "ESCOLAR",
  "ACCESORIOS",
  "AUDIO Y SONIDO",
  "AURICULARES",
  "BAZAR",
  "BELLEZA-CUIDADO PERSONAL",
  "CAMARAS Y SEGURIDAD",
  "CARGADORES Y CABLES",
  "COCINA",
  "FERRETERIA Y HERRAMIENTAS",
  "GRIFERIAS",
  "HOGAR Y DECO",
  "ILUMINACION",
  "INFANTIL",
  "MASCOTAS",
  "MEMORIAS Y PENDRIVES",
  "MINI ELECTRODOMESTICOS",
  "MUNDIAL",
  "ORGANIZADORES",
  "PILAS",
  "RENOVACION REAL",
  "SMART WATCH/RELOJES",
  "TECNOLOGIA Y ELECTRONICA",
  "TERMOS- BOTELLAS",
  "VENTILACION - CALEFACCION",
];

function formatearPrecio(precio) {
  return new Intl.NumberFormat("es-AR").format(precio);
}

function calcularPrecioLista(precio) {
  if (precio < 15000) {
    return Math.round(precio * 1.5);
  } else if (precio <= 40000) {
    return Math.round(precio * 1.4);
  } else {
    return Math.round(precio * 1.35);
  }
}

function calcularPrecioDescuento(precioLista) {
  return Math.round(precioLista * 0.95);
}

function normalizarCategoria(categoria) {
  if (!categoria) return "SIN CATEGORIA";
  return categoria.trim().toUpperCase();
}

function CarruselProducto({ imagenes, nombre }) {
  const fotos = imagenes && imagenes.length ? imagenes : [];
  const [indiceActual, setIndiceActual] = useState(0);

  useEffect(() => {
    setIndiceActual(0);
  }, [imagenes]);

  const siguiente = () => {
    setIndiceActual((prev) => (prev + 1) % fotos.length);
  };

  const anterior = () => {
    setIndiceActual((prev) => (prev - 1 + fotos.length) % fotos.length);
  };

  if (fotos.length === 0) {
    return <div className="sin-imagen">Sin imagen</div>;
  }

  return (
    <div className="carrusel-producto">
      <img src={fotos[indiceActual]} alt={nombre} className="product-image" />

      {fotos.length > 1 && (
        <>
          <button
            type="button"
            className="carrusel-btn carrusel-btn-izq"
            onClick={anterior}
          >
            ‹
          </button>

          <button
            type="button"
            className="carrusel-btn carrusel-btn-der"
            onClick={siguiente}
          >
            ›
          </button>

          <div className="carrusel-indicadores">
            {fotos.map((_, index) => (
              <span
                key={index}
                className={`carrusel-dot ${
                  index === indiceActual ? "activo" : ""
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function App() {
  const [categoriaActiva, setCategoriaActiva] = useState("TODAS");
  const [busqueda, setBusqueda] = useState("");
  const [productosImportados, setProductosImportados] = useState([]);
  const [estadoImportacion, setEstadoImportacion] = useState(
    "Cargando catálogo..."
  );

  useEffect(() => {
    const importarCatalogoAutomaticamente = async () => {
      try {
        const respuesta = await fetch("/catalogo.html");
        const html = await respuesta.text();

        const productos = extraerProductosDesdeHTML(html).map((producto) => ({
          ...producto,
          categoria: normalizarCategoria(producto.categoria),
        }));

        setProductosImportados(productos);
        setEstadoImportacion(
          `Catálogo cargado: ${productos.length} productos.`
        );
      } catch (error) {
        console.error(error);
        setEstadoImportacion("Error al cargar catalogo.html");
      }
    };

    importarCatalogoAutomaticamente();
  }, []);

  const categorias = useMemo(() => {
    const categoriasDetectadas = productosImportados.map((p) =>
      normalizarCategoria(p.categoria)
    );

    const unicas = [...new Set([...categoriasBase, ...categoriasDetectadas])];
    return ["TODAS", ...unicas.filter((c) => c !== "TODAS")];
  }, [productosImportados]);

  const productosFiltrados = useMemo(() => {
    return productosImportados.filter((producto) => {
      const coincideCategoria =
        categoriaActiva === "TODAS" ||
        normalizarCategoria(producto.categoria) === categoriaActiva;

      const coincideBusqueda = producto.nombre
        .toLowerCase()
        .includes(busqueda.toLowerCase());

      return coincideCategoria && coincideBusqueda;
    });
  }, [productosImportados, categoriaActiva, busqueda]);

  return (
    <div>
      <header className="topbar">
        <div className="logo">
          Brosito <span>Store</span>
        </div>

        <input
          className="search"
          type="text"
          placeholder="Buscar productos..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <a
          className="whatsapp-btn"
          href="https://wa.me/5493445459155?text=Hola%20quiero%20consultar%20por%20un%20producto"
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
      </header>

      <section className="hero">
        <div className="hero-text">
          <h1>Encontrá productos al mejor precio</h1>
          <p>
            Comprá fácil, rápido y con atención directa por WhatsApp. Mirá el
            catálogo, elegí lo que te guste y consultanos sin compromiso.
          </p>

          <a
            className="hero-wa"
            href="https://wa.me/5493445459155?text=Hola%20quiero%20consultar%20por%20el%20cat%C3%A1logo%20de%20Brosito%20Store"
            target="_blank"
            rel="noreferrer"
          >
            Consultar por WhatsApp
          </a>
        </div>

        <div className="hero-cards">
          <div className="mini-card blue">Productos destacados</div>
          <div className="mini-card pink">Novedades</div>
          <div className="mini-card yellow">Precios especiales</div>
          <div className="mini-card violet">Compra simple</div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Categorías</h2>
          <span>{categoriaActiva}</span>
        </div>

        <div className="categories-grid">
          {categorias.map((cat) => (
            <button
              type="button"
              key={cat}
              className={`category-card category-button ${
                categoriaActiva === cat ? "active-category" : ""
              }`}
              onClick={() => setCategoriaActiva(cat)}
            >
              <h3>{cat}</h3>
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Catálogo</h2>
          <span>{productosFiltrados.length} productos</span>
        </div>

        <p className="import-status">{estadoImportacion}</p>

        <div className="products-grid">
          {productosFiltrados.map((p, i) => {
            const precioLista = calcularPrecioLista(p.precio);
            const precioDescuento = calcularPrecioDescuento(precioLista);

            return (
              <div key={`${p.nombre}-${i}`} className="product-card">
                <CarruselProducto
                  imagenes={p.imagenes || (p.imagen ? [p.imagen] : [])}
                  nombre={p.nombre}
                />

                <small className="product-category">{p.categoria}</small>

                <h3>{p.nombre}</h3>

                <p className="label-price">Precio de lista</p>
                <p className="price">${formatearPrecio(precioLista)}</p>

                <p className="label-discount">
                  Precio con descuento pagando en efectivo o transferencia
                </p>
                <p className="discount-price">
                  ${formatearPrecio(precioDescuento)}
                </p>

                <a
                  className="buy-button"
                  href={`https://wa.me/5493445459155?text=Hola%20quiero%20comprar%20${encodeURIComponent(
                    p.nombre
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Comprar
                </a>
              </div>
            );
          })}
        </div>

        {productosFiltrados.length === 0 && (
          <div className="empty-state">
            No hay productos cargados todavía, o no hay resultados para esa búsqueda.
          </div>
        )}
      </section>
    </div>
  );
}

export default App;