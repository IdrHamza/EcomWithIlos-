import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, ImagePlus, Menu, Pencil, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import './style.css';

const categories = ['All objects', 'Paintings', 'Art toys', 'Clothing', 'Murals', '3D art'];
const products = [
  { id: 'p1', name: 'Blue hour, no. 04', type: 'Original painting', price: '480', category: 'Paintings', image: 'painting', stock: 1, description: 'A one of one original, made by hand in the ILOS studio.', dimensions: '50 × 70 cm', materials: 'Acrylic on canvas', edition: 'Original' },
  { id: 'p2', name: 'Lil’ troublemaker', type: 'Hand-painted art toy', price: '145', category: 'Art toys', image: 'toy', stock: 8, description: 'A little character with a big point of view.', dimensions: '18 cm tall', materials: 'Resin, hand-painted', edition: 'Small batch' },
  { id: 'p3', name: 'Tag study hoodie', type: 'Heavyweight / limited run', price: '89', category: 'Clothing', image: 'hoodie', stock: 20, description: 'Heavyweight streetwear with an original ILOS tag study.', dimensions: 'XS–XXL', materials: 'Cotton blend', edition: 'Limited run' },
  { id: 'p4', name: 'Concrete bloom', type: '3D printed sculpture', price: '220', category: '3D art', image: 'sculpture', stock: 4, description: 'A sculptural study of city forms and organic shapes.', dimensions: '22 × 14 × 12 cm', materials: '3D printed composite', edition: 'Edition of 10' },
  { id: 'p5', name: 'Make room for art', type: 'Custom wall painting', price: 'From 650', category: 'Murals', image: 'mural', stock: 99, description: 'Custom wall work. Price depends on the wall and the brief.', dimensions: 'Made to fit your wall', materials: 'Exterior or interior mural paint', edition: 'Commission' },
];

const CURRENCY = '€';
const visualByCategory = { Paintings: 'painting', 'Art toys': 'toy', Clothing: 'hoodie', Murals: 'mural', '3D art': 'sculpture' };
function visualOf(product) { return visualByCategory[product.category] || product.image || 'painting'; }

// Accepts "1200", "1 200", "1,200", "1.200,50", "12,50" or "From 650".
function parsePrice(price) {
  const raw = String(price).replace(/\s/g, '').match(/\d[\d.,]*/)?.[0];
  if (!raw) return 0;
  const decimals = raw.match(/[.,](\d{1,2})$/)?.[1] || '';
  const whole = (decimals ? raw.slice(0, -decimals.length - 1) : raw).replace(/[.,]/g, '');
  return Number(`${whole}.${decimals || 0}`);
}
function isEstimate(product) { return /^\s*from/i.test(String(product.price)); }
function money(amount) { return `${CURRENCY}\u00a0${amount.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`; }
function priceText(product, quantity = 1) { return `${isEstimate(product) ? 'From ' : ''}${money(parsePrice(product.price) * quantity)}`; }

function stockOf(product) { return product.stock === undefined ? Infinity : Math.max(0, Number(product.stock) || 0); }
function addToCart(product, quantity = 1) {
  const cart = readCart();
  const found = cart.find((line) => line.id === product.id);
  const inCart = found ? found.quantity : 0;
  const added = Math.max(0, Math.min(quantity, stockOf(product) - inCart));
  if (added) {
    const next = found ? cart.map((line) => line.id === product.id ? { ...line, quantity: inCart + added } : line) : [...cart, { id: product.id, quantity: added }];
    localStorage.setItem('ilos-cart', JSON.stringify(next));
  }
  return added;
}

function Artwork({ product }) {
  if (product.imageData) return <img className="uploaded-product-image" src={product.imageData} alt={product.name}/>;
  const visual = visualOf(product);
  return <div className="artwork" role="img" aria-label={product.name}>
    {visual === 'painting' && <div className="paint-canvas"><span className="paint-mark">ILOS</span><i/></div>}
    {visual === 'toy' && <div className="toy-figure"><div className="toy-head"><i/><i/><b/></div><div className="toy-body"/><div className="toy-feet"><i/><i/></div></div>}
    {visual === 'hoodie' && <div className="hoodie-shape"><div className="hoodie-hood"/><span>ILOS<br/><b>STREET</b></span></div>}
    {visual === 'sculpture' && <div className="sculpture-figure"><i/><i/><i/><b>✳</b></div>}
    {visual === 'mural' && <div className="mural-art mural-tile"><div className="mural-graffiti">MAKE<br/><i>ROOM</i><br/>FOR ART</div></div>}
  </div>;
}

function App() {
  const [inventory, setInventory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ilos-products')) || products; } catch { return products; }
  });
  useEffect(() => { localStorage.setItem('ilos-products', JSON.stringify(inventory)); }, [inventory]);
  const [heroImage] = useState(() => localStorage.getItem('ilos-hero-image') || '');
  const [loading, setLoading] = useState(() => !sessionStorage.getItem('ilos-intro-seen'));
  const [active, setActive] = useState('All objects');
  const [count, setCount] = useState(() => readCart().reduce((sum, line) => sum + line.quantity, 0));
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [ownerNumber] = useState(() => localStorage.getItem('ilos-whatsapp') || '');
  useEffect(() => {
    sessionStorage.setItem('ilos-intro-seen', '1');
    const timer = setTimeout(() => setLoading(false), 3300);
    return () => clearTimeout(timer);
  }, []);
  const visible = active === 'All objects' ? inventory : inventory.filter((p) => p.category === active);
  const addItem = (product) => {
    const added = addToCart(product);
    setCount(headerCartCount());
    setToast(added ? `${product.name} added to your panier` : `No more ${product.name} in stock`); setTimeout(() => setToast(''), 2200);
  };
  return <>
    {loading && <div className="loader" onClick={() => setLoading(false)} aria-label="Loading store">
      <video src="/images/loader-art.mp4" autoPlay muted playsInline onEnded={() => setLoading(false)} />
      <div className="loader-bottom"><img src="/images/ilos-logo.png" alt="ILOS ART"/><span>LOADING THE GOOD STUFF <i /></span></div>
      <button className="skip-loader">SKIP <ArrowRight size={15}/></button>
    </div>}
    <div className="announcement" role="img" aria-label="FU*CK NORMAL ✳ YESR BI CHIDA ✳ ART IS MAGIC ✳ MADE BY HAND, WITH FEELINGS">
      <div className="announcement-track" aria-hidden="true">
        {[0, 1].map((copy) => <div className="announcement-group" key={copy}>
          <span>FU*CK NORMAL</span><i><img src="/images/glaces.png" alt="" /></i><span>YESR BI CHIDA</span><i><img src="/images/glaces.png" alt="" /></i><span>ART IS MAGIC</span><i><img src="/images/glaces.png" alt="" /></i><span>MADE BY HAND, WITH FEELINGS</span><i><img src="/images/glaces.png" alt="" /></i>
        </div>)}
      </div>
    </div>
    <header className="header">
      <button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      <a className="brand" href="#top"><img src="/images/ilos-logo.png" alt="ILOS ART logo"/></a>
      <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
        <a href="#shop" onClick={() => setMenuOpen(false)}>SHOP <span>01</span></a><a href="#world" onClick={() => setMenuOpen(false)}>THE WORLD <span>02</span></a><a href="#murals" onClick={() => setMenuOpen(false)}>MURALS <span>03</span></a>
      </nav>
      <div className="header-actions"><a className="about-link" href="#about">ABOUT ILOS</a><a className="bag" href="/cart"><ShoppingBag size={17}/><span>PANIER ({count})</span></a></div>
    </header>
    <main id="top">
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="live-dot"/> ART THAT REFUSES TO SIT STILL</div>
          <h1>MADE OF<br/><span>THE</span> <em>STREET.</em></h1>
          <div className="hero-foot"><p>Original works, collectible objects<br/>and wearable pieces by ILOS.</p><a className="round-link" href="#shop" aria-label="Shop the collection"><ArrowDownRight size={22}/></a></div>
        </div>
        <div className="hero-art"><img src={heroImage || '/images/product-editorial.png'} alt="Featured ILOS product"/><div className="art-stamp">GOOD<br/>ART<br/><b>ONLY</b><span>✳</span></div><span className="side-note">A LITTLE NOISE<br/>FOR YOUR SPACE</span></div>
        <div className="hero-index"><span>CASABLANCA / EVERYWHERE</span><span>EST. MMXXIV</span></div>
      </section>
      <section className="ticker" aria-label="Store motto"><div>ART FOR YOUR EVERYDAY <span>✳</span> MADE BY HAND, WITH FEELING <span>✳</span> STAY A LITTLE WILD <span>✳</span> ART FOR YOUR EVERYDAY <span>✳</span></div></section>
      <section className="shop section-wrap" id="shop">
        <div className="section-heading"><div><div className="eyebrow">01 / THE DROP</div><h2>GOOD THINGS<br/><em>IN THE WILD.</em></h2></div><p>Small batch. Big feeling.<br/>Pick the piece that feels like you.</p></div>
        <div className="filters" role="tablist" aria-label="Product categories">{categories.map((c) => <button key={c} className={active === c ? 'filter active' : 'filter'} onClick={() => setActive(c)}>{c}<span>{c === 'All objects' ? String(inventory.length).padStart(2, '0') : String(inventory.filter((p) => p.category === c).length).padStart(2, '0')}</span></button>)}</div>
        <div className="product-grid">{visible.map((p, i) => <article className="product product-clickable" key={p.id || p.name} onClick={() => { window.location.href = `/products/${p.id}`; }} onKeyDown={(event) => { if (event.target !== event.currentTarget) return; if (event.key === 'Enter' || event.key === ' ') window.location.href = `/products/${p.id}`; }} tabIndex="0" role="link" aria-label={`View ${p.name}`}>
          <div className={`product-visual ${visualOf(p)}`}>
            <Artwork product={p}/>
            <span className="product-number">0{i+1} / {String(visible.length).padStart(2, '0')}</span>{stockOf(p) === 0 ? <span className="sold-out">SOLD OUT</span> : <button className="quick-add" aria-label={`Add ${p.name} to panier`} onClick={(event) => { event.stopPropagation(); addItem(p); }}><Plus size={19}/></button>}
          </div>
          <div className="product-details"><div><p className="product-type">{p.type}</p><h3>{p.name}</h3></div><strong>{priceText(p)}</strong></div>
        </article>)}</div>
        <a className="text-link" href="#shop">EXPLORE THE WHOLE DROP <ArrowUpRight size={16}/></a>
      </section>
      <section className="manifesto" id="world"><div className="manifesto-label"><span>02 / THE WHY</span><span>NO RULEBOOK, JUST FEELING</span></div><h2>THE STREET<br/>IS <em>EVERYWHERE.</em></h2><div className="manifesto-bottom"><p>It’s in the mark on a wall, the shape on your shelf, the thing you wear until it becomes yours. ILOS makes art for all of it.</p><a href="#about" className="round-link light"><ArrowUpRight size={20}/></a></div><img className="manifesto-star" src="/images/glaces.png" alt="" /></section>
      <section className="murals section-wrap" id="murals"><div className="mural-card"><div className="mural-art"><div className="mural-graffiti">MAKE<br/><i>ROOM</i><br/>FOR ART<span>✳</span></div><div className="mural-meta">WALL WORK / 2024</div></div><div className="mural-copy"><div className="eyebrow">03 / BIG WALL ENERGY</div><h2>YOUR WALL.<br/><em>OUR WORLD.</em></h2><p>Custom murals and public art with a pulse. From a blank wall to a whole new point of view.</p><a className="text-link" href="mailto:hello@ilosart.com">LET’S MAKE A MARK <ArrowUpRight size={16}/></a></div></div></section>
      <section className="newsletter" id="about"><div className="eyebrow">GOOD MAIL, NO SPAM</div><h2>GET IN<br/><em>THE LOOP.</em></h2><p>New drops, wall stories and little sparks of inspiration.</p><form onSubmit={(e) => {e.preventDefault(); setToast('You’re on the list — see you in your inbox!'); e.currentTarget.reset(); setTimeout(() => setToast(''), 3000);}}><label className="sr-only" htmlFor="email">Email address</label><input id="email" type="email" placeholder="YOUR EMAIL ADDRESS" required/><button aria-label="Subscribe"><ArrowRight/></button></form><img className="newsletter-scribble" src="/images/glaces.png" alt="" /></section>
    </main>
    <footer className="footer"><a className="footer-brand" href="#top"><img src="/images/ilos-logo.png" alt="ILOS ART"/></a><div className="footer-mid">ART MADE TO LIVE WITH.<br/><span>CASABLANCA / EVERYWHERE</span></div><div className="footer-links"><a href="#shop">SHOP</a><a href="#murals">MURALS</a><a href="mailto:hello@ilosart.com">SAY HELLO ↗</a><a href="/admin">ADMIN</a></div><div className="copyright">© ILOS ART {new Date().getFullYear()} <span>KEEP MAKING NOISE.</span></div></footer>
    {toast && <div className="toast">{toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={15}/></button></div>}
  </>;
}

function Admin({ products: items, setProducts }) {
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const empty = { name: '', category: 'Paintings', type: '', price: '', stock: 1, sku: '', description: '', dimensions: '', materials: '', edition: '', image: 'painting', imageData: '' };
  const [form, setForm] = useState(empty);
  const [whatsapp, setWhatsapp] = useState(() => localStorage.getItem('ilos-whatsapp') || '');
  const [heroImage, setHeroImage] = useState(() => localStorage.getItem('ilos-hero-image') || '');
  const categoriesList = ['Paintings', 'Art toys', 'Clothing', 'Murals', '3D art'];
  const startNew = () => { setEditing(null); setForm(empty); };
  const startEdit = (product) => { setEditing(product.id); setForm({ ...empty, ...product }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const save = (event) => {
    event.preventDefault();
    const item = { ...form, id: editing || `item-${Date.now()}`, price: form.price.trim(), stock: Number(form.stock) || 0 };
    setProducts((old) => editing ? old.map((p) => p.id === editing ? item : p) : [item, ...old]);
    setNotice(editing ? 'Product updated. Storefront saved in this browser.' : 'Product added. Storefront saved in this browser.');
    setEditing(null); setForm(empty); setTimeout(() => setNotice(''), 3000);
  };
  const remove = (item) => {
    if (!window.confirm(`Remove “${item.name}” from the store?`)) return;
    setProducts((old) => old.filter((p) => p.id !== item.id));
    if (editing === item.id) startNew();
  };
  const loadImage = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas'); canvas.width = image.width * scale; canvas.height = image.height * scale;
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        setForm((f) => ({ ...f, imageData: canvas.toDataURL('image/jpeg', .78) }));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  const loadHeroImage = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas'); canvas.width = image.width * scale; canvas.height = image.height * scale;
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        setHeroImage(canvas.toDataURL('image/jpeg', .82));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  return <div className="admin-shell">
    <header className="admin-top"><a className="admin-logo" href="/"><img src="/images/ilos-logo.png" alt="ILOS ART"/></a><div className="admin-top-label"><span className="live-dot"/> STORE CONTROL / LOCAL PREVIEW</div><a className="admin-back" href="/"><ArrowLeft size={15}/> VIEW STORE</a></header>
    <main className="admin-main"><div className="admin-heading"><div><div className="eyebrow">ILOS ART / ADMIN</div><h1>YOUR <em>INVENTORY.</em></h1><p>Manage what’s in the shop. Updates show on this browser’s storefront.</p></div><button className="admin-add" onClick={startNew}><Plus size={17}/> ADD PRODUCT</button></div>
      <div className="whatsapp-setting"><div><strong>ORDER CONTACT</strong><span>Add the owner’s WhatsApp number in international format, digits only.</span></div><input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="e.g. 212600000000" aria-label="Owner WhatsApp number"/><button onClick={() => { localStorage.setItem('ilos-whatsapp', whatsapp.replace(/\D/g, '')); setNotice('WhatsApp order number saved in this browser.'); setTimeout(() => setNotice(''), 3000); }}>SAVE NUMBER</button></div>
      <div className="hero-image-setting"><div><strong>FEATURED HERO IMAGE</strong><span>Upload a special product image for the main banner.</span></div><img className="hero-image-preview" src={heroImage || '/images/product-editorial.png'} alt="Hero image preview"/><label className="hero-image-change">{heroImage ? 'CHANGE IMAGE' : 'UPLOAD IMAGE'}<input type="file" accept="image/*" onChange={(e) => loadHeroImage(e.target.files?.[0])}/></label><button type="button" onClick={() => { if (heroImage) { localStorage.setItem('ilos-hero-image', heroImage); setNotice('Featured hero image saved in this browser.'); } else { localStorage.removeItem('ilos-hero-image'); setNotice('Default hero image restored.'); } setTimeout(() => setNotice(''), 3000); }}>{heroImage ? 'SAVE IMAGE' : 'RESTORE DEFAULT'}</button>{heroImage && <button type="button" onClick={() => { setHeroImage(''); localStorage.removeItem('ilos-hero-image'); setNotice('Default hero image restored.'); setTimeout(() => setNotice(''), 3000); }}>RESET</button>}</div>
      {notice && <div className="admin-notice">{notice}</div>}
      <div className="admin-layout"><form className="product-form" onSubmit={save}>
        <div className="form-title"><div><span className="eyebrow">{editing ? 'EDIT LISTING' : 'NEW LISTING'}</span><h2>{editing ? 'Edit product' : 'Add a product'}</h2></div>{editing && <button type="button" className="form-cancel" onClick={startNew}>CANCEL</button>}</div>
        <label className="image-upload">{form.imageData ? <img src={form.imageData} alt="Product preview"/> : <><ImagePlus size={24}/><span>ADD PRODUCT IMAGE</span><small>Choose an image from your device</small></>}<input type="file" accept="image/*" onChange={(e) => loadImage(e.target.files?.[0])}/></label>
        {form.imageData && <button type="button" className="remove-image" onClick={() => setForm({ ...form, imageData: '' })}>REMOVE IMAGE</button>}
        <div className="form-grid"><label className="field full">PRODUCT NAME<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Blue hour, no. 04"/></label>
          <label className="field">CATEGORY<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categoriesList.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="field">PRODUCT TYPE<input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} placeholder="Original painting"/></label>
          <label className="field">PRICE ({CURRENCY})<input required pattern=".*[0-9].*" title="Enter an amount, e.g. 1200 or From 650" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="120 or From 650"/></label>
          <label className="field">STOCK QUANTITY<input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })}/></label>
          <label className="field">SKU / ITEM CODE<input value={form.sku || ''} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="Optional"/></label>
          <label className="field">EDITION / AVAILABILITY<input value={form.edition} onChange={(e) => setForm({ ...form, edition: e.target.value })} placeholder="Original, edition of 10…"/></label>
          <label className="field full">SHORT DESCRIPTION<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell customers what makes this piece special"/></label>
          <label className="field">DIMENSIONS / SIZE<input value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} placeholder="50 × 70 cm"/></label>
          <label className="field">MATERIALS<input value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} placeholder="Acrylic on canvas"/></label>
        </div>
        <button className="save-product" type="submit">{editing ? 'SAVE CHANGES' : 'ADD TO STORE'} <ArrowRight size={17}/></button>
      </form>
      <section className="inventory-panel"><div className="inventory-title"><div><span className="eyebrow">YOUR SHOP</span><h2>Products <span>{items.length}</span></h2></div></div><div className="inventory-list">{items.map((p) => <article className="inventory-row" key={p.id}><div className={`inventory-thumb ${visualOf(p)}`}>{p.imageData ? <img src={p.imageData} alt=""/> : <span>{p.category?.slice(0,1)}</span>}</div><div className="inventory-info"><span className="inventory-category">{p.category} · {p.type}</span><h3>{p.name}</h3><div className="inventory-meta">{priceText(p)} <span>·</span> {p.stock === 0 ? 'Out of stock' : `${p.stock} in stock`}</div></div><div className="row-actions"><button title="Edit product" onClick={() => startEdit(p)}><Pencil size={16}/></button><button title="Remove product" onClick={() => remove(p)}><Trash2 size={16}/></button></div></article>)}{items.length === 0 && <div className="empty-inventory">No products yet. Add the first one with the form.</div>}</div></section>
      </div>
      <p className="admin-storage-note">This mockup saves products in this browser only. It does not publish changes to a live website or database.</p>
    </main>
  </div>;
}

const Page = window.location.pathname.startsWith('/admin') ? AdminPage : Storefront;
function Storefront() {
  const path = window.location.pathname;
  if (path === '/cart' || path === '/cart/') return <CartPage/>;
  const productMatch = path.match(/^\/products\/([^/]+)/);
  if (productMatch) return <ProductPage productId={decodeURIComponent(productMatch[1])}/>;
  return <App/>;
}
function readProducts() {
  try { return JSON.parse(localStorage.getItem('ilos-products')) || products; } catch { return products; }
}
// Quantities never exceed the stock; lines for removed or sold-out products are dropped.
function readCart() {
  try {
    const items = readProducts();
    return (JSON.parse(localStorage.getItem('ilos-cart')) || []).map((line) => {
      const product = items.find((item) => item.id === line?.id);
      return { ...line, quantity: product ? Math.min(Number(line.quantity) || 0, stockOf(product)) : 0 };
    }).filter((line) => line.quantity > 0);
  } catch { return []; }
}
function headerCartCount() { return readCart().reduce((sum, line) => sum + line.quantity, 0); }
function ProductPage({ productId }) {
  const product = readProducts().find((item) => String(item.id) === productId);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(0);
  if (!product) return <main className="detail-page"><a className="detail-back" href="/">← BACK TO SHOP</a><h1>PRODUCT NOT FOUND.</h1></main>;
  const soldOut = stockOf(product) === 0;
  const remaining = stockOf(product) - (readCart().find((line) => line.id === product.id)?.quantity || 0);
  const add = () => { setAdded(addToCart(product, quantity)); setQuantity(1); };
  return <div className="commerce-page"><CommerceHeader count={headerCartCount()}/><main className="detail-page"><a className="detail-back" href="/#shop">← CONTINUE EXPLORING</a><section className="detail-layout"><div className={`detail-image product-visual ${visualOf(product)}`}><Artwork product={product}/><span className="detail-image-label">ILOS ART / {product.category}</span></div><div className="detail-copy"><div className="eyebrow">{product.category} / {product.type}</div><h1>{product.name}</h1><strong className="detail-price">{priceText(product)}</strong><p className="detail-description">{product.description || 'An original piece from the ILOS ART store.'}</p><dl className="product-specs">{product.dimensions && <div><dt>SIZE</dt><dd>{product.dimensions}</dd></div>}{product.materials && <div><dt>MATERIAL</dt><dd>{product.materials}</dd></div>}{product.edition && <div><dt>EDITION</dt><dd>{product.edition}</dd></div>}<div><dt>AVAILABILITY</dt><dd>{soldOut ? 'Currently unavailable' : stockOf(product) === 1 ? 'Only one available' : 'Available'}</dd></div>{product.sku && <div><dt>ITEM CODE</dt><dd>{product.sku}</dd></div>}</dl><div className="detail-buy"><label>QTY <input type="number" min="1" max={Number.isFinite(remaining) ? Math.max(1, remaining) : undefined} disabled={remaining <= 0} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(remaining, Math.floor(Number(e.target.value)) || 1)))}/></label><button disabled={remaining <= 0} onClick={add}>{soldOut ? 'SOLD OUT' : remaining <= 0 ? 'ALREADY IN PANIER' : 'ADD TO PANIER'} <ArrowRight size={17}/></button></div>{added > 0 && <div className="added-notice">Added to your panier. <a href="/cart">VIEW PANIER →</a></div>}<p className="detail-shipping">Questions about this piece? <a href="mailto:hello@ilosart.com">Get in touch ↗</a></p></div></section></main></div>;
}
function CommerceHeader({ count }) {
  return <header className="commerce-header"><a href="/"><img src="/images/ilos-logo.png" alt="ILOS ART"/></a><a href="/" className="commerce-link">SHOP</a><a href="/cart" className="commerce-cart"><ShoppingBag size={17}/> PANIER ({count})</a></header>;
}
function CartPage() {
  const [cart, setCart] = useState(readCart);
  const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [address, setAddress] = useState('');
  const items = readProducts();
  const lines = cart.map((line) => ({ ...line, product: items.find((p) => p.id === line.id) })).filter((line) => line.product);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + parsePrice(line.product.price) * line.quantity, 0);
  const subtotalText = `${lines.some((line) => isEstimate(line.product)) ? 'From ' : ''}${money(subtotal)}`;
  const update = (next) => { setCart(next); localStorage.setItem('ilos-cart', JSON.stringify(next)); };
  const owner = (localStorage.getItem('ilos-whatsapp') || '').replace(/\D/g, '');
  const orderMessage = `Hello ILOS ART, I’d like to confirm this order:\n${lines.map((line) => `• ${line.product.name} × ${line.quantity} — ${priceText(line.product, line.quantity)}`).join('\n')}\n\nSubtotal: ${subtotalText}\nName: ${name}\nCustomer phone: ${phone}\nDelivery address: ${address}\n\nPlease confirm availability, shipping and final total.`;
  const whatsappUrl = `https://wa.me/${owner}?text=${encodeURIComponent(orderMessage)}`;
  return <div className="commerce-page"><CommerceHeader count={count}/><main className="cart-page"><a className="detail-back" href="/">← CONTINUE SHOPPING</a><div className="cart-heading"><div className="eyebrow">YOUR SELECTION / {String(count).padStart(2, '0')} ITEMS</div><h1>YOUR <em>PANIER.</em></h1></div>{!lines.length ? <div className="cart-empty"><ShoppingBag size={28}/><h2>Your panier is waiting.</h2><p>Find a piece that feels like you.</p><a className="cart-continue" href="/#shop">EXPLORE THE STORE <ArrowRight size={16}/></a></div> : <div className="cart-layout"><section className="cart-lines">{lines.map(({ product, quantity }) => <article className="cart-line" key={product.id}><a href={`/products/${product.id}`} className={`cart-line-image product-visual ${visualOf(product)}`}><Artwork product={product}/></a><div className="cart-line-copy"><span className="eyebrow">{product.category} / {product.type}</span><a href={`/products/${product.id}`}><h2>{product.name}</h2></a><strong>{priceText(product)}</strong><button className="remove-line" onClick={() => update(cart.filter((l) => l.id !== product.id))}>REMOVE</button></div><div className="cart-line-right"><label>QTY <input aria-label={`Quantity for ${product.name}`} type="number" min="1" max={Number.isFinite(stockOf(product)) ? stockOf(product) : undefined} value={quantity} onChange={(e) => update(cart.map((l) => l.id === product.id ? { ...l, quantity: Math.max(1, Math.min(stockOf(product), Math.floor(Number(e.target.value)) || 1)) } : l))}/></label><strong>{priceText(product, quantity)}</strong></div></article>)}</section><aside className="cart-summary"><div className="eyebrow">ORDER SUMMARY</div><div className="summary-row"><span>Subtotal</span><strong>{subtotalText}</strong></div><p>Shipping and final availability will be confirmed by the store.</p><form onSubmit={(e) => { e.preventDefault(); window.open(whatsappUrl, '_blank', 'noopener,noreferrer'); }}><label>YOUR NAME<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Name"/></label><label>YOUR PHONE<input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number"/></label><label>DELIVERY ADDRESS<input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="City and address"/></label><button className="confirm-order" type="submit">CONFIRM ON WHATSAPP <ArrowUpRight size={17}/></button></form><small className="confirm-note">Your order details open in WhatsApp. Tap Send there to message the store.</small></aside></div>}</main></div>;
}
function AdminPage() {
  const [inventory, setInventory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ilos-products')) || products; } catch { return products; }
  });
  useEffect(() => { localStorage.setItem('ilos-products', JSON.stringify(inventory)); }, [inventory]);
  return <Admin products={inventory} setProducts={setInventory}/>;
}
createRoot(document.getElementById('root')).render(<Page/>);
