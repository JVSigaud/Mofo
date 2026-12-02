import { useEffect, useRef, useState } from "react";
import {
  categories,
  sizes,
  availabilityLabels,
  formatPrice,
  type Product,
} from "./data/products";
import {
  readFilters,
  filterProducts,
  catalogHref,
  emptyFilters,
  purchaseMessage,
  type Filters,
} from "./catalog";

import { DemoProvider, useDemo } from "./demo/Store";
import { Administration } from "./demo/Administration";
import { Checkout } from "./demo/Checkout";
import { isWaiting, isPublished } from "./demo/model";
import "./demo/demo.css";
import { AdminSessionProvider } from "./auth/Session";
import { AdminAccess, AdminLogin } from "./auth/Login";

function currentRoute() {
  const hash = window.location.hash.slice(1) || "/";
  const index = hash.indexOf("?");
  return {
    path: index < 0 ? hash : hash.slice(0, index),
    search: index < 0 ? "" : hash.slice(index + 1),
  };
}
function Flower({ className = "" }: { className?: string }) {
  return (
    <img
      className={`flower ${className}`}
      src={`${import.meta.env.BASE_URL}images/flower.svg`}
      alt=""
      aria-hidden="true"
      width="40"
      height="40"
    />
  );
}

function Availability({ product }: { product: Product }) {
  return (
    <span className={`availability ${product.availability}`}>
      {availabilityLabels[product.availability]}
    </span>
  );
}
function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <a
        href={`#/peca/${product.id}`}
        aria-label={`Ver ${product.name}, tamanho ${product.size}, ${formatPrice(product.priceCents)}, ${availabilityLabels[product.availability].toLowerCase()}`}
      >
        <div className="product-picture">
          <img
            src={product.images[0].src}
            alt={product.images[0].alt}
            width="600"
            height="800"
            loading="lazy"
          />
          <Availability product={product} />
          <span className="picture-caption">
            {product.images[0].src.startsWith("data:")
              ? "Imagem local · demonstração"
              : "Ilustração demonstrativa"}
          </span>
        </div>
        <div className="product-info">
          <p className="product-meta">
            {product.category} <span aria-hidden="true">·</span> Tam.{" "}
            {product.size}
          </p>
          <h3>{product.name}</h3>
          <div className="product-bottom">
            <span className="price">{formatPrice(product.priceCents)}</span>
            <span className="card-action">Ver peça</span>
          </div>
        </div>
      </a>
    </article>
  );
}
function Home() {
  const {
    state: { products },
  } = useDemo();
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div className="shell hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">Entre, fique à vontade</p>
            <h1 id="home-title">
              Seu próximo
              <br />
              <em>garimpo</em>
              <br />
              começa aqui.
            </h1>
            <p className="hero-description">
              Explore as peças e encontre
              <br className="desktop-break" /> o que combina com você.
            </p>
            {/* <a className="button button-paper" href="#/catalogo">
              Vamos garimpar
            </a> */}
            {/* <p className="hero-footnote">
              Uma vitrine de demonstração, feita para explorar.
             </p> */}
          </div>
          <figure className="hero-figure">
            <div className="mirror">
              <img
                src={`${import.meta.env.BASE_URL}images/vestido-jardim.svg`}
                alt="Composição ilustrada: vestido floral em moldura oval clara, inspirado nos espelhos da loja."
                width="600"
                height="800"
                fetchPriority="high"
              />
            </div>
            <figcaption>
              Flores, curvas &amp; novos encontros.
              <span>Composição ilustrada · demonstração</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <div className="checker" aria-hidden="true" />
      <section className="shell section" aria-labelledby="featured-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Um convite ao garimpo</p>
            <h2 id="featured-title">
              Achados para olhar
              <br className="mobile-break" /> com calma.
            </h2>
          </div>
          <a className="text-link" href="#/catalogo">
            Ver todas as peças
          </a>
        </div>
        <p className="section-description">
          Peças e valores fictícios. Cada achado da demonstração tem uma única
          unidade.
        </p>
        <div className="product-grid">
          {products
            .filter((p) => isPublished(p) && p.availability === "disponivel")
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
      <section className="universe" aria-labelledby="universe-title">
        <div className="shell universe-layout">
          <div className="universe-art" aria-hidden="true">
            <div className="little-mirror">
              <Flower />
            </div>
          </div>
          <div className="universe-copy">
            <p className="eyebrow">O universo Mofo</p>
            <h2 id="universe-title">
              Um jardim de
              <br />
              <em>possibilidades.</em>
            </h2>
            <p>
              O verde das paredes, as flores pintadas e os espelhos da nossa
              loja inspiram este cantinho digital.
            </p>
            <p>
              Por aqui, o convite é olhar os detalhes e descobrir combinações
              com a sua cara.
            </p>
            <a className="text-link" href="#/catalogo">
              Explore a vitrine
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
function Catalog({ search }: { search: string }) {
  const {
    state: { products },
  } = useDemo();
  const filters = readFilters(search);
  const found = filterProducts(products.filter(isPublished), filters);
  const active = Object.values(filters).some(Boolean);
  function change(key: keyof Filters, value: string) {
    window.location.hash = catalogHref({ ...filters, [key]: value });
  }
  return (
    <section className="shell catalog section">
      <div className="catalog-heading">
        <p className="eyebrow">A vitrine do Mofo</p>
        <h1>Vamos garimpar?</h1>
        <p>Escolha um caminho, encontre um detalhe, conheça uma peça.</p>
        <p className="demo-inline">
          Demonstração com peças e valores fictícios.
        </p>
        <Flower />
      </div>
      <form
        className="filter-bar"
        aria-label="Filtros da vitrine"
        onSubmit={(e) => e.preventDefault()}
      >
        <label htmlFor="category">
          Categoria
          <select
            id="category"
            value={filters.category}
            onChange={(e) => change("category", e.target.value)}
          >
            <option value="">Todas as categorias</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label htmlFor="size">
          Tamanho
          <select
            id="size"
            value={filters.size}
            onChange={(e) => change("size", e.target.value)}
          >
            <option value="">Todos os tamanhos</option>
            {sizes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label htmlFor="availability">
          Disponibilidade
          <select
            id="availability"
            value={filters.availability}
            onChange={(e) => change("availability", e.target.value)}
          >
            <option value="">Todos os estados</option>
            {Object.entries(availabilityLabels).map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="filter-reset"
          type="button"
          disabled={!active}
          onClick={() => {
            window.location.hash = catalogHref(emptyFilters);
          }}
        >
          Limpar filtros
        </button>
      </form>
      <p
        className="result-count"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {found.length}{" "}
        {found.length === 1 ? "peça encontrada" : "peças encontradas"}{" "}
        <span>· imagens de demonstração</span>
      </p>
      {found.length ? (
        <div className="product-grid">
          {found.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Flower />
          <h2>
            Nenhuma peça por aqui
            <br />
            com esses filtros.
          </h2>
          <p>Tente outra combinação para continuar o garimpo.</p>
          <button
            className="button"
            onClick={() => {
              window.location.hash = catalogHref(emptyFilters);
            }}
          >
            Limpar todos os filtros
          </button>
        </div>
      )}
    </section>
  );
}
function ProductDetail({ product }: { product: Product }) {
  const [selected, setSelected] = useState(0);
  const { state } = useDemo();
  const pending = state.attempts.find(
    (a) => a.productId === product.id && isWaiting(a),
  );
  const available = product.availability === "disponivel";
  return (
    <section className="shell detail section">
      <nav className="breadcrumbs" aria-label="Caminho da página">
        <a href="#/">Início</a>
        <span aria-hidden="true">/</span>
        <a href="#/catalogo">Catálogo</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="detail-layout">
        <div className="gallery">
          <figure className="main-picture">
            <img
              src={(product.images[selected] || product.images[0]).src}
              alt={(product.images[selected] || product.images[0]).alt}
              width="600"
              height="800"
            />
            <figcaption>
              {product.images[0].src.startsWith("data:")
                ? "Imagem local · peça fictícia"
                : "Ilustração demonstrativa · peça fictícia"}
            </figcaption>
          </figure>
          <div className="thumbnails" aria-label="Imagens da peça">
            {product.images.map((img, i) => (
              <button
                type="button"
                key={i}
                aria-label={`Ver ${img.label.toLowerCase()}`}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                <img src={img.src} alt="" width="75" height="100" />
                <span>{img.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">
            {product.category} <span aria-hidden="true">·</span> {product.id}
          </p>
          <Availability product={product} />
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.priceCents)}</p>
          <p className="detail-description">{product.description}</p>
          <dl className="quick-facts">
            <div>
              <dt>Tamanho</dt>
              <dd>{product.size}</dd>
            </div>
            <div>
              <dt>Condição</dt>
              <dd>{product.condition}</dd>
            </div>
            <div>
              <dt>Estoque de exemplo</dt>
              <dd>Peça única</dd>
            </div>
          </dl>
          <div className="measurements">
            <h2>Medidas da peça</h2>
            <dl>
              {product.measurements.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p>Medidas fictícias para demonstração.</p>
          </div>
          <details className="condition">
            <summary>Detalhes da condição</summary>
            <p>{product.conditionDetails}</p>
          </details>
          <div className="purchase-area">
            <p className="purchase-notice">
              Pagamento simulado — nenhuma cobrança será realizada.
            </p>
            <button
              className="button purchase-button"
              disabled={!available && !pending}
              aria-describedby="purchase-explanation"
              onClick={() => {
                window.location.hash = `#/checkout/${product.id}`;
              }}
            >
              {pending
                ? "Retomar tentativa simulada"
                : available
                  ? "Compra demonstrativa"
                  : product.availability === "reservada"
                    ? "Peça reservada"
                    : "Peça vendida"}
            </button>
            <p id="purchase-explanation">
              {pending
                ? "Sua reserva nesta aba está ativa. Retome a tentativa para continuar a simulação."
                : available
                  ? "Confira o resumo e experimente uma compra simulada, sem cobrança."
                  : purchaseMessage(product)}
            </p>
          </div>
          <a className="text-link" href="#/catalogo">
            Continuar garimpando
          </a>
        </div>
      </div>
    </section>
  );
}
function NotFound() {
  return (
    <section className="shell section placeholder">
      <Flower />
      <p className="eyebrow">Vamos tentar outro caminho</p>
      <h1>
        Esse achado não
        <br />
        está por aqui.
      </h1>
      <p>A página ou peça não foi encontrada nesta demonstração.</p>
      <a className="button" href="#/catalogo">
        Voltar ao catálogo
      </a>
    </section>
  );
}
export default function App() {
  return (
    <DemoProvider>
      <AdminSessionProvider>
        <Storefront />
      </AdminSessionProvider>
    </DemoProvider>
  );
}
function Storefront() {
  const {
    state: { products, attempts },
  } = useDemo();
  const [route, setRoute] = useState(currentRoute);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const update = () => setRoute(currentRoute());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const id = route.path.startsWith("/peca/") ? route.path.slice(6) : null;
  const product = products.find((p) => p.id === id && isPublished(p));
  const checkoutId = route.path.startsWith("/checkout/")
    ? route.path.slice(10)
    : null;
  const title = checkoutId
    ? "Checkout demonstrativo"
    : route.path === "/"
      ? "Seu próximo garimpo"
      : route.path === "/catalogo"
        ? "Catálogo"
        : product
          ? product.name
          : route.path === "/administracao"
            ? "Administração de demonstração"
            : route.path === "/login"
              ? "Login administrativo"
              : "Página não encontrada";
  useEffect(() => {
    document.title = `${title} | Mofo Brechó`;
  }, [title]);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    main.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [route.path]);
  return (
    <>
      <a
        className="skip-link"
        href="#conteudo"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
          main.current?.scrollIntoView();
        }}
      >
        Pular para o conteúdo
      </a>
      <div className="demo-bar">
        <span>Demonstração</span> Peças e valores fictícios. Nenhuma compra
        real.
      </div>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#/" aria-label="Mofo Brechó — início">
            <span className="wordmark">
              Mofo
              <Flower />
            </span>
            <span className="brand-caption">Brechó</span>
          </a>
          <nav aria-label="Navegação principal">
            <a href="#/" aria-current={route.path === "/" ? "page" : undefined}>
              Início
            </a>
            <a
              href="#/catalogo"
              aria-current={
                route.path === "/catalogo" || !!product ? "page" : undefined
              }
            >
              Catálogo
            </a>
          </nav>
          <span className="header-note">
            Peças com
            <br />
            <em>personalidade.</em>
          </span>
        </div>
      </header>
      <main id="conteudo" ref={main} tabIndex={-1}>
        {attempts.some(isWaiting) && (
          <aside
            className="shell active-attempts"
            aria-label="Reservas desta aba"
          >
            <strong>Reservas simuladas em andamento</strong>
            {attempts.filter(isWaiting).map((a) => (
              <a key={a.id} href={`#/checkout/${a.productId}`}>
                Retomar: {a.product.name}
              </a>
            ))}
          </aside>
        )}
        {checkoutId ? (
          <Checkout productId={checkoutId} key={checkoutId} />
        ) : route.path === "/" ? (
          <Home />
        ) : route.path === "/catalogo" ? (
          <Catalog search={route.search} />
        ) : product ? (
          <ProductDetail product={product} key={product.id} />
        ) : route.path === "/administracao" ? (
          <AdminAccess><Administration search={route.search} /></AdminAccess>
        ) : route.path === "/login" ? (
          <AdminLogin />
        ) : (
          <NotFound />
        )}
      </main>
      <footer className="site-footer">
        <div className="shell footer-top">
          <div className="footer-brand">
            <a className="wordmark" href="#/">
              Mofo<span className="sr-only"> Brechó — início</span>
            </a>
            <p>Seu próximo garimpo começa aqui.</p>
          </div>
          <div className="footer-links">
            <a href="#/catalogo">Catálogo</a>
            <a
              href="https://www.instagram.com/mofo.brecho/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram do Mofo{" "}
              <span className="sr-only">(abre em nova aba)</span>
            </a>
            <a href="#/administracao">Administração de demonstração</a>
          </div>
        </div>
        <div className="shell footer-bottom">
          <p>Mofo Brechó · Protótipo de interface</p>
          <p>Dados e ilustrações fictícios. Nenhuma venda real.</p>
        </div>
      </footer>
    </>
  );
}
