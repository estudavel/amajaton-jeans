import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Heart, Menu, MessageCircle, Plus, ShoppingBag, Sparkles, X } from 'lucide-react';
import { filters, products, styleLabel } from './products.js';
import widths from './image-widths.json';
import { contactMessage, orderMessage, readSelection, selectionKey, whatsappLabel, whatsappUrl, writeSelection } from './order.js';

const photos = import.meta.glob('./media/*.webp', { eager: true, import: 'default' });
const photo = (name) => photos[`./media/${name}.webp`];
const featured = products.slice(0, 4);
const titles = { '/': 'Jeans feminino no atacado', '/catalogo': 'Catálogo', '/sobre': 'Sobre a fábrica', '/contato': 'Contato' };

function Mark({ footer = false }) {
  return <Link to="/" className={`mark${footer ? ' mark-footer' : ''}`} translate="no">
    <span className="mark-name">amajaton<span className="mark-star" aria-hidden="true" /></span>
    <span className="mark-denim">JEANS</span><span className="sr-only">, início</span>
  </Link>;
}

function WhatsAppLink({ children, message = contactMessage, className = '', ...props }) {
  return <a href={whatsappUrl(message)} className={className} target="_blank" rel="noopener noreferrer" {...props}>
    {children}<span className="sr-only"> (abre em nova aba)</span>
  </a>;
}

function Header({ count, openBag }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);

  function dismissMenu(event) {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false);
      menuButton.current?.focus();
    }
  }

  return <header className="site-header" onKeyDown={dismissMenu}>
    <div className="top-strip"><WhatsAppLink><Sparkles size={14} aria-hidden="true" /> Atendimento de atacado <span aria-hidden="true">·</span> {whatsappLabel}</WhatsAppLink></div>
    <div className="header-inner shell">
      <Mark />
      <nav className={menuOpen ? 'nav nav-open' : 'nav'} id="principal" aria-label="Navegação principal">
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>Início</NavLink>
        <NavLink to="/catalogo" onClick={() => setMenuOpen(false)}>Catálogo</NavLink>
        <NavLink to="/sobre" onClick={() => setMenuOpen(false)}>Sobre</NavLink>
        <WhatsAppLink onClick={() => setMenuOpen(false)}>Contato <ArrowUpRight size={14} aria-hidden="true" /></WhatsAppLink>
      </nav>
      <div className="header-actions">
        <button className="bag-button" type="button" onClick={openBag} aria-haspopup="dialog">
          <ShoppingBag size={18} aria-hidden="true" /><span className="bag-label">Minha seleção</span>{' '}<span className="bag-count">{count}</span><span className="sr-only"> {count === 1 ? 'modelo' : 'modelos'}</span>
        </button>
        <button ref={menuButton} className="icon-button menu-button" type="button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-controls="principal" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        </button>
      </div>
    </div>
  </header>;
}

function ProductImage({ product, className = '', sizes = '(max-width: 650px) 46vw, (max-width: 980px) 30vw, 25vw', alt = product.alt }) {
  const small = `${product.id}-400`;
  const large = `${product.id}-760`;
  return <img className={className} alt={alt} width="400" height="500" loading="lazy" decoding="async"
    src={photo(small)} srcSet={`${photo(small)} ${widths[small]}w, ${photo(large)} ${widths[large]}w`}
    sizes={sizes} style={{ objectPosition: product.position }} />;
}

function SelectButton({ product, selected, onToggle, prominent = false }) {
  const label = selected ? 'Remover da seleção' : 'Selecionar';
  return <button type="button" className={`select-button${prominent ? ' select-prominent' : ''}${selected ? ' is-selected' : ''}`}
    aria-label={`${label} ${product.name}`} onClick={() => onToggle(product.id)}>
    {selected ? <Check size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}{label}
  </button>;
}

function ProductGrid({ items, selected, onToggle, filter }) {
  return <ul className="product-grid" aria-label="Modelos da coleção">
    {items.map(product => {
      const query = new URLSearchParams({ modelo: product.id });
      if (filter && filter !== 'todos') query.set('estilo', filter);
      return <li className="product-card" key={product.id}>
        <Link className="product-link" to={`/catalogo?${query}`} aria-haspopup="dialog">
          <span className="sr-only">Ver detalhes de </span>
          <div className="product-picture">
            <ProductImage product={product} alt="" />
            <span className="piece-tag" aria-hidden="true">{styleLabel(product.style)}</span>
            <span className="image-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
          </div>
          <div className="product-caption"><h3>{product.name}</h3><p>{product.wash}<span className="sr-only">, {styleLabel(product.style)}</span></p></div>
        </Link>
        <SelectButton product={product} selected={selected.includes(product.id)} onToggle={onToggle} />
      </li>;
    })}
  </ul>;
}

function Hero() {
  return <section className="hero" aria-labelledby="home-title">
    <div className="hero-grid shell">
      <div className="hero-copy">
        <p className="hero-kicker"><Sparkles size={16} aria-hidden="true" /> Jeans feminino no atacado</p>
        <h1 id="home-title">Jeans com{' '}<br /><span>atitude.</span></h1>
        <p className="hero-summary">Shorts bordados que chamam atenção e jeans lisos que combinam com tudo. Direto da fábrica para sua loja.</p>
        <div className="hero-actions">
          <Link className="button button-lime" to="/catalogo">Explorar coleção <ArrowUpRight size={20} aria-hidden="true" /></Link>
          <WhatsAppLink className="quiet-link"><MessageCircle size={19} aria-hidden="true" /> Falar no WhatsApp</WhatsAppLink>
        </div>
      </div>
      <div className="hero-visual">
        <div className="hero-picture">
          <img src={photo('campanha-940')} srcSet={`${photo('campanha-520')} 520w, ${photo('campanha-940')} 940w`}
            sizes="(max-width: 740px) 88vw, (max-width: 1020px) 43vw, 560px" width="940" height="953"
            alt="Short jeans azul claro com bordados de cerejas da coleção Amajaton" fetchPriority="high" />
        </div>
        <div className="hero-stitches" aria-hidden="true" />
        <div className="hero-patch" aria-hidden="true"><Heart size={39} strokeWidth={1.65} /><span className="patch-spark" /></div>
        <Link to="/catalogo?modelo=cerejas" className="hero-piece" aria-haspopup="dialog">
          <span><small>Da coleção</small><strong>Short Cerejas</strong></span><ArrowUpRight size={19} aria-hidden="true" />
        </Link>
      </div>
    </div>
  </section>;
}

function PromiseStrip() {
  return <div className="promise-strip"><ul className="shell">
    <li><span className="spark-mark" aria-hidden="true" />Fabricação própria</li>
    <li><span className="spark-mark" aria-hidden="true" />Peças lisas e bordadas</li>
    <li><span className="spark-mark" aria-hidden="true" />Pedidos pelo WhatsApp</li>
  </ul></div>;
}

function OrderSteps() {
  return <section className="order-steps" aria-labelledby="how-title"><div className="shell">
    <h2 id="how-title">Como pedir no atacado</h2>
    <ol>
      <li><span aria-hidden="true">1</span><div><h3>Explore a coleção</h3><p>Veja as lavagens e os detalhes dos modelos lisos e bordados.</p></div></li>
      <li><span aria-hidden="true">2</span><div><h3>Monte sua seleção</h3><p>Adicione os modelos que você quer consultar para sua loja.</p></div></li>
      <li><span aria-hidden="true">3</span><div><h3>Envie pelo WhatsApp</h3><p>Combine grade, disponibilidade e condições com a fábrica.</p></div></li>
    </ol>
  </div></section>;
}

function Home({ selected, onToggle }) {
  return <>
    <Hero />
    <PromiseStrip />
    <section className="featured shell" aria-labelledby="collection-title">
      <div className="section-heading">
        <div><h2 id="collection-title">Explore a coleção</h2><p>Dos bordados divertidos aos básicos de sempre.</p></div>
        <Link className="text-link" to="/catalogo">Ver todo o catálogo <ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
      <ProductGrid items={featured} selected={selected} onToggle={onToggle} />
    </section>
    <section className="home-about" aria-labelledby="home-about-title"><div className="shell home-about-grid">
      <div className="home-about-image"><img width="650" height="531" src={photo('atelier')} loading="lazy" decoding="async" alt="Shorts de jeans grafite com pequenas estrelas bordadas" /></div>
      <div className="home-about-copy"><h2 id="home-about-title">Da nossa fábrica<br />para a sua loja.</h2><p>Somos a Amajaton Jeans. Fazemos jeans feminino para o atacado, com bordados que dão personalidade às peças e modelos lisos para completar o mix.</p><Link className="text-link" to="/sobre">Conheça a Amajaton <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
    </div></section>
    <OrderSteps />
  </>;
}

function Catalog({ selected, onToggle, openBag }) {
  const [search] = useSearchParams();
  const filter = filters.find(({ id }) => id === search.get('estilo'))?.id ?? 'todos';
  const items = filter === 'todos' ? products : products.filter(product => product.style === filter);

  return <>
    <section className="catalog-hero"><div className="shell catalog-intro">
      <div className="breadcrumb"><Link to="/">Início</Link><ChevronRight size={14} aria-hidden="true" /><span>Catálogo</span></div>
      <h1>Catálogo de peças</h1><p>Explore os modelos e monte sua seleção para consultar a fábrica pelo WhatsApp.</p>
      <span className="catalog-spark spark-mark" aria-hidden="true" />
    </div></section>
    <section className="catalog-content shell" aria-labelledby="filter-title">
      <h2 className="sr-only" id="filter-title">Modelos</h2>
      <div className="catalog-toolbar">
        <nav className="filters" aria-label="Filtrar por estilo">
          {filters.map(({ id, label }) => <Link key={id} to={id === 'todos' ? '/catalogo' : `/catalogo?estilo=${id}`}
            aria-current={filter === id ? 'true' : undefined} className={filter === id ? 'filter filter-active' : 'filter'}>{label}</Link>)}
        </nav>
        <p className="model-count" role="status">{items.length} {items.length === 1 ? 'modelo' : 'modelos'}</p>
      </div>
      <ProductGrid items={items} selected={selected} onToggle={onToggle} filter={filter} />
      {selected.length > 0 && <div className="catalog-review"><button className="button button-dark" type="button" aria-haspopup="dialog" onClick={openBag}>
        <ShoppingBag size={18} aria-hidden="true" /> Ver minha seleção ({selected.length}) <ArrowRight size={18} aria-hidden="true" />
      </button></div>}
    </section>
  </>;
}

function About() {
  return <>
    <section className="about-hero shell">
      <div><div className="breadcrumb"><Link to="/">Início</Link><ChevronRight size={14} aria-hidden="true" /><span>Sobre</span></div>
        <h1>Jeans feminino,{' '}<br />feito por nós.</h1>
        <p>A Amajaton Jeans é uma fábrica de jeans feminino no atacado. Nossa coleção reúne shorts com bordados divertidos e opções lisas para quem gosta de um jeans versátil.</p>
        <p>Se você compra para revenda, escolha os modelos no catálogo e fale direto com a gente para combinar seu pedido.</p>
        <Link className="button button-dark" to="/catalogo">Ver catálogo <ArrowUpRight size={19} aria-hidden="true" /></Link>
      </div>
      <img width="650" height="531" src={photo('atelier')} alt="Estrelas bordadas e costuras de acabamento em shorts de jeans grafite" />
    </section>
    <OrderSteps />
  </>;
}

function Contact() {
  return <section className="contact-page shell"><div className="breadcrumb"><Link to="/">Início</Link><ChevronRight size={14} aria-hidden="true" /><span>Contato</span></div>
    <h1>Fale com a Amajaton</h1><p>Consulte a fábrica sobre pedidos, grade e disponibilidade de peças.</p>
    <WhatsAppLink className="button button-dark"><MessageCircle size={19} aria-hidden="true" /> WhatsApp {whatsappLabel}</WhatsAppLink>
  </section>;
}

function NotFound() {
  return <section className="contact-page shell"><h1>Página não encontrada</h1><p>Volte para o início ou continue pelo catálogo.</p><Link className="button button-dark" to="/catalogo">Ver catálogo <ArrowRight size={19} aria-hidden="true" /></Link></section>;
}

function Footer() {
  return <footer className="site-footer"><div className="shell">
    <div className="footer-grid"><div><Mark footer /><p>Jeans feminino, direto da fábrica.</p></div>
      <nav aria-label="Navegação do rodapé"><Link to="/catalogo">Catálogo</Link><Link to="/sobre">Sobre a fábrica</Link></nav>
      <div className="footer-contact"><p>Pedidos e atendimento</p><WhatsAppLink className="footer-whatsapp"><MessageCircle size={18} aria-hidden="true" /> <span>{whatsappLabel}</span> <ArrowUpRight size={17} aria-hidden="true" /></WhatsAppLink></div>
    </div><div className="footer-base">Amajaton Jeans · Atacado</div>
  </div></footer>;
}

function Modal({ open, onDismiss, labelledBy, className, children }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return <dialog ref={dialog} className={className} aria-labelledby={labelledBy}
    onCancel={event => { event.preventDefault(); onDismiss(); }}
    onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
    {children}
  </dialog>;
}

function Bag({ open, onDismiss, selected, onToggle }) {
  const closeButton = useRef(null);
  const rows = useRef(null);
  const models = selected.map(id => products.find(product => product.id === id));

  function removeModel(id, index) {
    onToggle(id);
    requestAnimationFrame(() => {
      const buttons = rows.current?.querySelectorAll('button');
      const next = buttons?.[index] ?? buttons?.[index - 1] ?? closeButton.current;
      next?.focus();
    });
  }

  return <Modal open={open} onDismiss={onDismiss} className="bag-dialog" labelledBy="bag-title">
    <div className="bag-panel">
      <div className="bag-heading"><div><h2 id="bag-title">Minha seleção</h2><p>{models.length} {models.length === 1 ? 'modelo selecionado' : 'modelos selecionados'}</p></div>
        <button ref={closeButton} className="icon-button close-button" type="button" aria-label="Fechar seleção" onClick={onDismiss}><X size={23} aria-hidden="true" /></button>
      </div>
      {models.length > 0 ? <>
        <ul className="bag-items" ref={rows}>{models.map((product, index) => <li key={product.id}>
          <ProductImage product={product} alt="" sizes="72px" />
          <div><h3>{product.name}</h3><p>{product.wash} · {styleLabel(product.style)}</p>
            <button type="button" className="remove-link" aria-label={`Remover ${product.name} da seleção`} onClick={() => removeModel(product.id, index)}>Remover</button>
          </div>
        </li>)}</ul>
        <div className="bag-footer"><p>Envie os modelos escolhidos e combine tamanhos e quantidades com a fábrica.</p>
          <WhatsAppLink className="button button-dark" message={orderMessage(models)}><MessageCircle size={19} aria-hidden="true" /> Enviar seleção pelo WhatsApp <ArrowUpRight size={18} aria-hidden="true" /></WhatsAppLink>
        </div>
      </> : <div className="bag-empty"><ShoppingBag size={34} strokeWidth={1.4} aria-hidden="true" />
        <p>Escolha os modelos no catálogo para enviar seu pedido de atacado.</p>
        <Link className="button button-dark" to="/catalogo" onClick={onDismiss}>Explorar coleção <ArrowRight size={19} aria-hidden="true" /></Link>
      </div>}
    </div>
  </Modal>;
}

function ProductDetail({ product, open, onDismiss, selected, onToggle }) {
  return <Modal open={open} onDismiss={onDismiss} className="detail-dialog" labelledBy="detail-title">
    {product && <div className="detail-inner">
      <button type="button" className="icon-button close-button detail-close" aria-label="Fechar detalhes" onClick={onDismiss}><X size={23} aria-hidden="true" /></button>
      <ProductImage product={product} sizes="(max-width: 650px) 85vw, 370px" />
      <div className="detail-copy"><p>{styleLabel(product.style)} · {product.wash}</p><h2 id="detail-title">{product.name}</h2><p>Adicione à seleção para consultar grade, disponibilidade e condições de atacado.</p>
        <SelectButton product={product} selected={selected.includes(product.id)} onToggle={onToggle} prominent />
      </div>
    </div>}
  </Modal>;
}

export default function App() {
  const [selected, setSelected] = useState(() => readSelection());
  const [bagOpen, setBagOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const location = useLocation();
  const [search, setSearch] = useSearchParams();
  const currentModel = location.pathname === '/catalogo' ? products.find(product => product.id === search.get('modelo')) : undefined;
  const main = useRef(null);
  const lastPath = useRef(location.pathname);

  useEffect(() => {
    function syncSelection(event) {
      if (event.key === selectionKey || event.key === null) setSelected(readSelection());
    }
    window.addEventListener('storage', syncSelection);
    return () => window.removeEventListener('storage', syncSelection);
  }, []);

  useEffect(() => {
    document.title = `Amajaton Jeans | ${titles[location.pathname] ?? 'Página não encontrada'}`;
    if (lastPath.current !== location.pathname) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
      lastPath.current = location.pathname;
    }
  }, [location.pathname]);

  function toggleModel(id) {
    const product = products.find(item => item.id === id);
    const hadModel = selected.includes(id);
    const next = hadModel ? selected.filter(item => item !== id) : [...selected, id];
    setSelected(next);
    writeSelection(next);
    setAnnouncement(`${product.name} ${hadModel ? 'removido da seleção' : 'adicionado à seleção'}.`);
  }

  function dismissProduct() {
    const next = new URLSearchParams(search);
    next.delete('modelo');
    setSearch(next, { replace: true });
  }

  return <>
    <a className="skip-link" href="#conteudo" onClick={event => { event.preventDefault(); main.current?.focus(); }}>Ir para o conteúdo</a>
    <Header count={selected.length} openBag={() => setBagOpen(true)} />
    <main id="conteudo" ref={main} tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home selected={selected} onToggle={toggleModel} />} />
        <Route path="/catalogo" element={<Catalog selected={selected} onToggle={toggleModel} openBag={() => setBagOpen(true)} />} />
        <Route path="/sobre" element={<About />} />
        <Route path="/contato" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
    <div className="sr-only" role="status">{announcement}</div>
    <Bag open={bagOpen} onDismiss={() => setBagOpen(false)} selected={selected} onToggle={toggleModel} />
    <ProductDetail product={currentModel} open={Boolean(currentModel)} onDismiss={dismissProduct} selected={selected} onToggle={toggleModel} />
  </>;
}
