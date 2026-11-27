import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, BarChart3, ChevronDown, Droplets, Factory, Globe2,
  Mail, Menu, Phone, Search, ShieldCheck, Sprout, X,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { apiRequest } from './api'
import './App.css'

const copyrightYear = new Date().getFullYear()

const products = [
  {
    slug: 'anti-termite-porous-pipe',
    name: 'Anti-Termite Porous Pipe',
    type: 'TermiPore',
    size: '9–22 mm',
    category: 'Pest Control',
    accent: 'orange',
    image: '/images/anti-termite-pipe.jpg',
    gallery: ['/images/anti-termite-pipe.jpg', '/images/anti-termite-pipe-2.jpg', '/images/porous-pipe-16mm.webp', '/images/porous-pipe-22mm.webp'],
    description: 'High-quality elastomeric porous pipe designed for pre- and post-construction anti-termite reticulation systems.',
    details: 'Made from an elastomeric compound with a micro-porous honeycomb structure for uniform termiticide distribution under concrete slabs or flooring.',
    specifications: [
      ['Available sizes', '9 mm to 22 mm; confirm exact sizes with the team'],
      ['Working pressure', 'Low pressure, approximately 0.2–0.4 kg/cm²'],
      ['Installation depth', '2–6 inches below flooring or slab'],
      ['Available lengths', '50 m, 100 m and 125 m; custom lengths on request'],
      ['Common fittings', 'Tees, elbows, joiners, end caps and junction boxes'],
    ],
  },
  {
    slug: 'porous-irrigation-pipe',
    name: 'Porous Irrigation Pipe',
    type: 'Water-Saving Pipe',
    size: '14, 16, 19 mm and custom',
    category: 'Agriculture',
    accent: 'green',
    image: '/images/porous-pipe-16mm.webp',
    gallery: ['/images/porous-pipe-16mm.webp', '/images/porous-pipe-22mm.webp', '/images/irrigation.jpg'],
    description: 'Water-saving porous irrigation pipe available in 14 mm, 16 mm, 19 mm and custom sizes.',
    details: 'Designed for efficient and uniform water distribution to help reduce water waste in agriculture and landscape applications.',
    specifications: [
      ['Available sizes', '14 mm, 16 mm, 19 mm and custom sizes'],
      ['Primary application', 'Porous irrigation and water distribution'],
      ['Configuration', 'Application-specific installation'],
      ['Customisation', 'Custom lengths and configurations available'],
    ],
  },
  {
    slug: 'epdm-irrigation-tubing',
    name: 'EPDM Irrigation Tubing',
    type: 'EPDM',
    size: 'Application-specific',
    category: 'Landscape',
    accent: 'blue',
    image: '/images/edm.png',
    gallery: ['/images/edm.png', '/images/product-image.png'],
    description: 'Flexible, weather-resistant EPDM tubing for reliable water flow across agricultural and landscaping systems.',
    details: 'EPDM irrigation tubing designed for dependable water delivery in outdoor and agricultural environments.',
    specifications: [
      ['Material', 'EPDM'],
      ['Key property', 'Flexible and weather-resistant'],
      ['Applications', 'Agriculture and landscaping'],
      ['Configuration', 'Size and length confirmed by application'],
    ],
  },
  {
    slug: 'aeration-tube',
    name: 'Aeration Tube',
    type: 'AquaAir',
    size: 'Application-specific',
    category: 'Aquaculture',
    accent: 'cyan',
    image: '/images/aeration-tube.jpg',
    gallery: ['/images/aeration-tube.jpg', '/images/edm.png'],
    description: 'Flexible and durable aeration tubing for oxygen transfer in aquaculture, water treatment and industrial applications.',
    details: 'Aeration solution for applications requiring uniform air distribution in aquaculture, wastewater treatment and related environments.',
    specifications: [
      ['Primary applications', 'Aquaculture, wastewater and industrial aeration'],
      ['Key property', 'Flexible and durable'],
      ['Performance', 'Application and system-pressure dependent'],
      ['Configuration', 'Application-specific'],
    ],
  },
  {
    slug: 'termite-bait-station',
    name: 'Termite Bait Station',
    type: 'Baiting system',
    size: 'Contact for configuration',
    category: 'Pest Control',
    accent: 'green',
    image: '/images/termite-bait.webp',
    description: 'Termite bait station product listed in the Irrigate Porous product resources.',
    details: 'A termite bait station is included among the company’s pest-control product offerings. Contact the team to confirm product configuration and suitability for your project.',
    specifications: [
      ['Product category', 'Termite bait station'],
      ['Application', 'Pest control; confirm suitability with a qualified professional'],
      ['Configuration', 'Contact Irrigate Porous for current product details'],
    ],
  },
  {
    slug: 'pipe-fittings-accessories',
    name: 'Pipe Fittings & Accessories',
    type: 'System accessories',
    size: 'Project-specific',
    category: 'Accessories',
    accent: 'blue',
    image: '/images/product-image.png',
    description: 'Connectors and accessories for porous pipe system layouts.',
    details: 'Fittings listed for porous pipe systems include tees, elbows, joiners, end caps and junction boxes.',
    specifications: [
      ['Available fittings', 'Tees, elbows, joiners, end caps and junction boxes'],
      ['Compatibility', 'Confirm fit with the selected pipe size'],
      ['Ordering', 'Contact the team with project requirements'],
    ],
  },
]

const industries = [
  { slug: 'pest-control', title: 'Pest Control', icon: ShieldCheck, image: '/images/commercial.webp', text: 'Porous pipe reticulation for planned termite treatment access around buildings.' },
  { slug: 'agriculture', title: 'Agriculture', icon: Sprout, image: '/images/irrigation.jpg', text: 'Porous pipe irrigation developed for agricultural water distribution.' },
  { slug: 'landscape-irrigation', title: 'Landscape Irrigation', icon: Droplets, image: '/images/irrigation.jpg', text: 'Flexible configurations for gardens, green spaces and landscape projects.' },
  { slug: 'aquaculture', title: 'Aquaculture', icon: Globe2, image: '/images/aeration-tube.jpg', text: 'Aeration tube applications for aquaculture and water treatment.' },
  { slug: 'wastewater', title: 'Wastewater Treatment', icon: Droplets, image: '/images/aeration-tube.jpg', text: 'Aeration tubes for wastewater treatment and related applications.' },
  { slug: 'industrial', title: 'Industrial Applications', icon: Factory, image: '/images/edm.png', text: 'Porous tubing and aeration solutions for selected industrial applications.' },
]

function Logo({ light = false }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="Irrigate Porous home">
      <img className="brand-logo" src="/images/logo.svg" alt="" />
      <span>
        <strong>IRRIGATE</strong>
        <small>POROUS</small>
      </span>
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="header-inner">
        <Logo light={!scrolled && location.pathname === '/'} />
        <nav className={`main-nav ${open ? 'open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)}>About</NavLink>
          <div className="nav-dropdown">
            <NavLink to="/products" onClick={() => setOpen(false)}>Products <ChevronDown size={14} /></NavLink>
            <div className="mega-menu">
              {products.map((product) => (
                <Link key={product.name} to={`/products/${product.slug}`} onClick={() => setOpen(false)}>
                  <span className={`menu-dot ${product.accent}`} />
                  <span><b>{product.name}</b><small>{product.category}</small></span>
                </Link>
              ))}
            </div>
          </div>
          <NavLink to="/industries" onClick={() => setOpen(false)}>Industries</NavLink>
          <NavLink to="/technology" onClick={() => setOpen(false)}>Technology</NavLink>
          <NavLink to="/resources" onClick={() => setOpen(false)}>Resources</NavLink>
          <NavLink to="/contact" onClick={() => setOpen(false)}>Contact</NavLink>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><Search size={19} /></button>
          <Link className="quote-button" to="/quote">Get a Quote <ArrowRight size={16} /></Link>
          <button className="menu-button" aria-label="Toggle menu" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {searchOpen && (
        <div className="search-panel">
          <div className="search-inner">
            <Search size={19} />
            <input autoFocus aria-label="Search products" placeholder="Search products and applications..." value={search} onChange={(event) => setSearch(event.target.value)} />
            <button type="button" aria-label="Close search" onClick={() => { setSearchOpen(false); setSearch('') }}><X size={20} /></button>
          </div>
          {search && <div className="search-results">
            {products.filter((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(search.toLowerCase())).map((product) => (
              <Link key={product.slug} to={`/products/${product.slug}`} onClick={() => setSearchOpen(false)}><span>{product.name}</span><small>{product.category}</small></Link>
            ))}
            {!products.some((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(search.toLowerCase())) && <p>No matching products. Try “pipe”, “aeration” or “termite”.</p>}
          </div>}
        </div>
      )}
    </header>
  )
}

function Footer() {
  const [newsletterMessage, setNewsletterMessage] = useState('')
  async function subscribe(event) {
    event.preventDefault()
    const form = event.currentTarget
    try {
      await apiRequest('/subscribers', { method: 'POST', body: { email: new FormData(form).get('email') } })
      setNewsletterMessage('Thanks. You are subscribed.')
      form.reset()
    } catch (error) {
      setNewsletterMessage(error.message || 'Subscription service is unavailable. Please try again later.')
    }
  }
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>Porous pipe technologies for termite protection, irrigation, aquaculture and industrial applications.</p>
          <a href="mailto:info@irrigatesolution.com" className="footer-contact"><Mail size={16} /> info@irrigatesolution.com</a>
          <a href="tel:+919016134803" className="footer-contact"><Phone size={16} /> +91 90161 34803</a>
        </div>
        <div><h4>Company</h4><Link to="/about">About Us</Link><Link to="/technology">Our Technology</Link><Link to="/industries">Industries</Link><Link to="/contact">Contact</Link></div>
        <div><h4>Solutions</h4><Link to="/products">Porous Pipes</Link><Link to="/products">Aeration Tubes</Link><Link to="/industries">Anti-Termite Systems</Link><Link to="/quote">Become a Distributor</Link></div>
        <div><h4>Stay informed</h4><p>Get product updates and industry information.</p><form className="newsletter" onSubmit={subscribe}><input name="email" aria-label="Email address" type="email" required placeholder="Email address" /><button aria-label="Subscribe"><ArrowRight size={18} /></button></form><small className="newsletter-message" aria-live="polite">{newsletterMessage}</small></div>
      </div>
      <div className="footer-bottom"><span>© {copyrightYear} Irrigate Porous Pvt. Ltd.</span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div></div>
    </footer>
  )
}

function PipeVisual({ compact = false }) {
  return (
    <div className={`pipe-visual ${compact ? 'compact' : ''}`} aria-label="Technical illustration of a porous pipe">
      <div className="pipe-grid" />
      <div className="pipe-shadow" />
      <div className="pipe-body">
        <div className="pipe-highlight" />
        {[...Array(12)].map((_, i) => <span key={i} style={{ '--i': i }} />)}
      </div>
      <div className="flow-dot dot-a" /><div className="flow-dot dot-b" /><div className="flow-dot dot-c" />
    </div>
  )
}

function Home() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-grid" />
        <div className="orb orb-one" /><div className="orb orb-two" />
        <div className="container hero-layout">
          <div className="hero-copy" data-reveal>
            <div className="eyebrow"><span /> Porous technology engineering</div>
            <h1>Engineering porous solutions for a <em>sustainable future.</em></h1>
            <p>Advanced porous pipe and aeration technologies engineered for smarter irrigation, effective termite management and efficient industrial applications.</p>
            <div className="hero-buttons">
              <Link className="button primary" to="/products">Explore Our Products <ArrowRight size={18} /></Link>
              <Link className="button ghost" to="/contact">Talk to Our Experts</Link>
            </div>
          </div>
          <div className="hero-product-photo" aria-label="Irrigate Porous pipe installation">
            <img src="/images/builders.webp" alt="Irrigate Porous pipe reticulation system for builders" />
            <div className="photo-tag"><ShieldCheck size={16} /> Porous pipe systems</div>
          </div>
        </div>
        <div className="hero-proof">
          <div><strong>2021</strong><span>Established<small>As listed by the company</small></span></div>
          <div><strong>100+</strong><span>Dealers and distributors<small>Published on the official website</small></span></div>
          <div><strong>26</strong><span>States served across India<small>Published on the official website</small></span></div>
        </div>
      </section>

      <section className="section intro-section" data-reveal>
        <div className="container intro-grid">
          <div className="section-heading">
            <div className="eyebrow dark"><span /> Built around application</div>
            <h2>Precision porous technology.<br />Smarter distribution.</h2>
          </div>
          <div className="intro-copy">
            <p>Irrigate Porous develops elastomeric porous pipe solutions with a micro-porous structure for controlled distribution in pest control, irrigation and aeration environments.</p>
            <Link className="text-link" to="/technology">Discover our technology <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <section className="section products-section" data-reveal>
        <div className="container">
          <div className="section-row">
            <div className="section-heading"><div className="eyebrow dark"><span /> Product range</div><h2>Solutions engineered<br />for every application.</h2></div>
            <Link className="text-link" to="/products">View all products <ArrowRight size={17} /></Link>
          </div>
          <div className="product-grid">
            {products.map((product, index) => (
              <article className="product-card" key={product.name} data-reveal>
                <div className={`product-image ${product.accent}`}>
                  <span className="product-index">0{index + 1}</span>
                  <img src={product.image} alt={product.name} />
                </div>
                <div className="product-content">
                    <small>{product.category}</small><h3><Link to={`/products/${product.slug}`}>{product.name}</Link></h3><p>{product.description}</p>
                  <div className="product-meta"><span>Size range</span><strong>{product.size}</strong></div>
                  <Link to="/quote" className="product-link">Request specifications <ArrowRight size={16} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section industries-section" data-reveal>
        <div className="container">
          <div className="section-row">
            <div className="section-heading"><div className="eyebrow dark"><span /> Industries</div><h2>One technology.<br />Multiple applications.</h2></div>
            <p className="section-aside">From sub-slab termite protection to irrigation and aeration, porous pipe systems can be configured around the needs of each application.</p>
          </div>
          <div className="industry-grid">
            {industries.map(({ slug, title, icon: Icon, image, text }) => (
              <Link className="industry-card" to={`/industries/${slug}`} key={title} data-reveal>
                <img className="industry-image" src={image} alt={`${title} porous pipe application`} loading="lazy" />
                <Icon size={26} /><span>Explore solution</span><h3>{title}</h3><p>{text}</p><ArrowRight className="industry-arrow" size={20} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="technology-band" data-reveal>
        <div className="container technology-layout">
          <div>
            <div className="eyebrow"><span /> Micro-porous engineering</div>
            <h2>Designed for controlled movement through porous structure.</h2>
            <p>The material and pipe configuration work together to support uniform distribution in the intended application.</p>
          </div>
          <div className="process-track">
            {['Connection', 'Pressure', 'Porous structure', 'Controlled release'].map((step, i) => (
              <div className="process-step" key={step}><span>0{i + 1}</span><b>{step}</b></div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section" data-reveal>
        <div className="container cta-inner">
          <div><small>PROJECT SUPPORT</small><h2>Have a project in mind?</h2><p>Let’s find the right porous pipe solution for your application.</p></div>
          <div className="cta-actions"><Link className="button primary" to="/quote">Request a Quote <ArrowRight size={18} /></Link><Link className="button navy" to="/contact">Contact Our Team</Link></div>
        </div>
      </section>
    </>
  )
}

function Page({ title, eyebrow, children }) {
  return (
    <main>
      <section className="page-hero" data-reveal><div className="container"><div className="eyebrow"><span /> {eyebrow}</div><h1>{title}</h1></div></section>
      <section className="section" data-reveal><div className="container">{children}</div></section>
    </main>
  )
}

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [query, setQuery] = useState(searchParams.get('search') || '')
  const categories = ['All', ...new Set(products.map((product) => product.category))]
  const visibleProducts = [...products]
    .filter((product) => category === 'All' || product.category === category)
    .filter((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === 'name-asc' ? a.name.localeCompare(b.name) : sort === 'name-desc' ? b.name.localeCompare(a.name) : 0)

  function updateSearch(value) {
    setQuery(value)
    if (value) setSearchParams({ search: value }, { replace: true })
    else setSearchParams({}, { replace: true })
  }

  return (
    <Page title="Product solutions" eyebrow="Our products">
      <div className="catalog-tools">
        <label className="catalog-search"><Search size={18} /><input value={query} onChange={(event) => updateSearch(event.target.value)} placeholder="Search products..." aria-label="Search products" /></label>
        <label className="catalog-category"><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter products by category">{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="catalog-category"><span>Sort</span><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="name-asc">Name A–Z</option><option value="name-desc">Name Z–A</option></select></label>
        <span className="catalog-count">{visibleProducts.length} products</span>
      </div>
      <div className="catalog-grid">
        {visibleProducts.map((product) => {
          const index = products.indexOf(product)
          return (
          <article className="catalog-card" key={product.name}>
            <div className={`catalog-image ${product.accent}`}><span className="product-index">0{index + 1}</span><img src={product.image} alt={product.name} /></div>
            <div className="catalog-content">
              <small>{product.category}</small>
              <h2><Link to={`/products/${product.slug}`}>{product.name}</Link></h2>
              <p>{product.details}</p>
              <dl className="spec-list">
                {product.specifications.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
              <Link to="/quote" className="product-link">Request a quotation <ArrowRight size={16} /></Link>
            </div>
          </article>
          )
        })}
      </div>
      {visibleProducts.length === 0 && <div className="empty-state"><Search size={24} /><h3>No matching products</h3><p>Try a different search term or category.</p><button className="button navy" onClick={() => { updateSearch(''); setCategory('All') }}>Clear filters</button></div>}
    </Page>
  )
}

function ProductDetailPage() {
  const { slug } = useParams()
  const [selectedImage, setSelectedImage] = useState(0)
  const product = products.find((item) => item.slug === slug)
  if (!product) return <NotFound />
  const gallery = product.gallery || [product.image]
  const displayImage = gallery[selectedImage % gallery.length]
  return (
    <Page title={product.name} eyebrow={product.category}>
      <div className="detail-layout">
        <div>
          <div className="detail-photo"><img src={displayImage} alt={`${product.name} product view ${selectedImage + 1}`} /></div>
          {gallery.length > 1 && <div className="detail-thumbnails" aria-label="Product image gallery">{gallery.map((image, index) => <button key={image} className={index === selectedImage ? 'active' : ''} onClick={() => setSelectedImage(index)} aria-label={`Show product image ${index + 1}`}><img src={image} alt="" /></button>)}</div>}
        </div>
        <div className="detail-copy">
          <span className="detail-type">{product.type}</span>
          <h2>{product.name}</h2>
          <p>{product.details}</p>
          <dl className="spec-list">{product.specifications.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <div className="detail-actions"><Link className="button primary" to={`/quote?product=${encodeURIComponent(product.name)}`}>Request a Quote <ArrowRight size={17} /></Link><Link className="text-link" to="/products">Back to products</Link></div>
          <p className="technical-note">Specifications and configuration should be confirmed for your application with Irrigate Porous before ordering or installation.</p>
        </div>
      </div>
      <div className="detail-related"><div className="section-heading"><div className="eyebrow dark"><span /> Related products</div><h2>Explore the range</h2></div><div className="product-grid">{products.filter((item) => item.slug !== slug).slice(0, 3).map((item) => <article className="product-card" key={item.slug}><Link className="product-image" to={`/products/${item.slug}`}><img src={item.image} alt={item.name} loading="lazy" /></Link><div className="product-content"><small>{item.category}</small><h3><Link to={`/products/${item.slug}`}>{item.name}</Link></h3><p>{item.description}</p><Link className="product-link" to={`/products/${item.slug}`}>View details <ArrowRight size={16} /></Link></div></article>)}</div></div>
    </Page>
  )
}

function QuotePage() {
  const [sent, setSent] = useState(false)
  const [enquiryNumber, setEnquiryNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchParams] = useSearchParams()
  const selectedProduct = searchParams.get('product') || ''
  const selectedIndustry = searchParams.get('industry') || ''
  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const form = e.currentTarget
    try {
      const result = await apiRequest('/enquiries', {
        method: 'POST',
        body: Object.fromEntries(new FormData(form)),
      })
      setEnquiryNumber(result.data.enquiryNumber)
      setSent(true)
      setError('')
      form.reset()
    } catch (submitError) {
      setError(submitError.message === 'Failed to fetch'
        ? 'The enquiry service is currently unavailable. Please contact us by phone or email.'
        : submitError.message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <Page title="Request a quote" eyebrow="Project enquiry">
      <div className="form-layout">
        <div className="form-intro"><h2>Tell us about your project.</h2><p>Our team can help identify a suitable porous pipe or aeration solution based on your application.</p><div className="form-detail"><Factory /><span><small>Response approach</small><b>Application-based guidance</b></span></div></div>
        {sent ? <div className="success-card"><ShieldCheck size={38} /><h3>Enquiry received</h3><p>Thank you. A member of our team can follow up to understand your project requirements.</p><p className="enquiry-reference">Reference: <strong>{enquiryNumber}</strong></p><button className="button navy" onClick={() => setSent(false)}>Send another enquiry</button></div> :
        <form className="quote-form" onSubmit={submit}>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="field-grid">
            <label>Full name *<input name="customerName" required placeholder="Your name" /></label>
            <label>Company name<input name="companyName" placeholder="Company" /></label>
            <label>Email address *<input name="email" type="email" required placeholder="name@company.com" /></label>
            <label>Phone number *<input name="phone" required placeholder="+91" /></label>
            <label>Country<select name="country" defaultValue="India"><option>India</option><option>Other</option></select></label>
            <label>Industry<select name="industry" defaultValue={selectedIndustry}><option value="">Select an industry</option><option>Pest Control</option><option>Agriculture</option><option>Landscape Irrigation</option><option>Aquaculture</option><option>Wastewater</option><option>Industrial</option><option>Distributor</option></select></label>
            <label>Product category<select name="product" defaultValue={selectedProduct}><option value="">Select a product</option>{products.map((product) => <option key={product.slug}>{product.name}</option>)}</select></label>
            <label>Required quantity<input name="quantity" placeholder="e.g. 500 metres" /></label>
          </div>
          <label>Project details<textarea name="message" rows="5" placeholder="Application, location, project size or technical requirement" /></label>
          <button className="button primary submit-button" disabled={loading}>{loading ? 'Submitting…' : 'Submit Enquiry'} <ArrowRight size={18} /></button>
        </form>}
      </div>
    </Page>
  )
}

function AboutPage() {
  return (
    <Page title="Porous pipe solutions, built around real applications." eyebrow="About Irrigate Porous">
      <div className="about-feature">
        <div className="about-image"><img src="/images/installation.webp" alt="Irrigate Porous pipe installation for termite treatment" /></div>
        <div className="about-copy"><h2>Specialised porous pipe manufacturing from Surat, Gujarat.</h2><p>Irrigate Porous Pvt. Ltd. manufactures porous pipe solutions for termite control, agriculture, landscape irrigation and aquaculture applications.</p><p>The company describes its focus as practical product development, application support and customer-focused service for project-specific pipe requirements.</p><Link className="button primary" to="/contact">Talk to the team <ArrowRight size={17} /></Link></div>
      </div>
      <div className="values-grid">
        <article><span>01</span><h3>Our mission</h3><p>Provide reliable porous pipe products and technical support for the applications the company serves.</p></article>
        <article><span>02</span><h3>Our vision</h3><p>Grow as a provider of porous pipe solutions recognised for innovation, quality and sustainability.</p></article>
        <article><span>03</span><h3>Our approach</h3><p>Work with customers and project professionals to understand requirements and confirm suitable product configurations.</p></article>
      </div>
      <div className="verified-note"><ShieldCheck size={20} /><p>We use official company information and avoid publishing unverified factory, certification or project claims. Request current technical documents from the company for project submittals.</p></div>
    </Page>
  )
}

function IndustriesPage() {
  return (
    <Page title="Solutions for diverse applications." eyebrow="Industries">
      <p className="page-lead">Irrigate Porous products are positioned for pest control, agriculture, landscape irrigation, aquaculture, wastewater treatment and industrial applications. Explore each application and confirm requirements with the team.</p>
      <div className="industry-list-grid">
        {industries.map(({ slug, title, image, text }) => <Link className="industry-list-card" key={slug} to={`/industries/${slug}`}><img src={image} alt={`${title} porous pipe application`} loading="lazy" /><div><small>APPLICATION</small><h2>{title}</h2><p>{text}</p><span>Explore application <ArrowRight size={16} /></span></div></Link>)}
      </div>
    </Page>
  )
}

function IndustryDetailPage({ slug: slugOverride }) {
  const { slug: routeSlug } = useParams()
  const slug = slugOverride || routeSlug
  const industry = industries.find((item) => item.slug === slug)
  if (!industry) return <NotFound />
  const application = {
    'pest-control': {
      headline: 'Plan termite treatment access around the building.',
      copy: 'The anti-termite porous pipe is intended for reticulation systems used in pre- and post-construction termite management. A qualified pest-control professional should determine treatment products, system layout and maintenance.',
      image: '/images/commercial.webp',
      products: ['Anti-Termite Porous Pipe', 'Termite Bait Station', 'Pipe Fittings & Accessories'],
    },
    agriculture: {
      headline: 'Porous pipe irrigation for agricultural use.',
      copy: 'The company lists porous irrigation pipes in 14 mm, 16 mm, 19 mm and custom sizes, with water distribution configurations selected to suit the application.',
      image: '/images/irrigation.jpg',
      products: ['Porous Irrigation Pipe', 'EPDM Irrigation Tubing'],
    },
    'landscape-irrigation': {
      headline: 'Flexible irrigation options for landscape projects.',
      copy: 'Porous pipe and EPDM irrigation tubing are listed for landscaping applications. Share site conditions, layout and irrigation requirements to confirm a suitable product configuration.',
      image: '/images/irrigation.jpg',
      products: ['Porous Irrigation Pipe', 'EPDM Irrigation Tubing'],
    },
    aquaculture: {
      headline: 'Aeration tubing for aquatic applications.',
      copy: 'Irrigate Porous lists aeration tubes for aquaculture. Required layout and operating conditions should be reviewed with the project designer and product supplier.',
      image: '/images/aeration-tube.jpg',
      products: ['Aeration Tube'],
    },
    wastewater: {
      headline: 'Aeration for wastewater applications.',
      copy: 'Aeration tube applications are listed for water and wastewater treatment. Confirm equipment compatibility, required operating pressure and system design with a qualified engineer.',
      image: '/images/aeration-tube.jpg',
      products: ['Aeration Tube'],
    },
    industrial: {
      headline: 'Porous pipe applications for industrial requirements.',
      copy: 'The company lists industrial use among its applications for aeration and porous tubing. Contact the team to discuss process conditions and confirm fit for purpose.',
      image: '/images/edm.png',
      products: ['Aeration Tube', 'EPDM Irrigation Tubing'],
    },
  }[slug]
  return (
    <Page title={industry.title} eyebrow="Application">
      <div className="application-feature"><div className="application-copy"><span className="detail-type">IRRIGATE POROUS APPLICATION</span><h2>{application.headline}</h2><p>{application.copy}</p><Link className="button primary" to="/quote">Discuss your application <ArrowRight size={17} /></Link></div><img src={application.image} alt={`${industry.title} application`} /></div>
      <section className="application-products"><div className="section-heading"><div className="eyebrow dark"><span /> Related products</div><h2>Relevant solutions</h2></div><div className="related-chips">{application.products.map((name) => { const product = products.find((item) => item.name === name); return product ? <Link key={product.slug} to={`/products/${product.slug}`}><img src={product.image} alt="" /><span>{product.name}</span><ArrowRight size={16} /></Link> : null })}</div></section>
      <p className="technical-note">Application suitability, system design and installation requirements depend on the project. Consult the relevant qualified professional and confirm technical specifications with Irrigate Porous.</p>
    </Page>
  )
}

function TechnologyPage() {
  const [activeStep, setActiveStep] = useState(0)
  const steps = [
    { title: 'Input connection', detail: 'The system connects to the relevant liquid or air supply using fittings appropriate to the selected application.' },
    { title: 'Pressure distribution', detail: 'The application and system design determine operating conditions; confirm suitable pressure with the product and system provider.' },
    { title: 'Porous structure', detail: 'Irrigate Porous describes its porous pipe as an elastomeric compound with a honeycomb micro-porous structure.' },
    { title: 'Application environment', detail: 'The pipe is configured for the intended use, such as termite treatment, irrigation or aeration.' },
  ]
  return (
    <Page title="Porous technology, explained." eyebrow="Technology">
      <div className="technology-intro"><div><h2>Precision porous technology.<br />Smarter distribution.</h2><p>Porous pipe construction allows liquid or air to move through a porous wall. The intended medium, project conditions and product configuration determine how a system is applied.</p></div><div className="technology-photo"><img src="/images/porous-pipe-22mm.webp" alt="Irrigate Porous 22 mm porous pipe product" /></div></div>
      <div className="tech-explainer"><div className="tech-tabs" role="tablist" aria-label="Technology steps">{steps.map((step, index) => <button key={step.title} className={index === activeStep ? 'active' : ''} role="tab" aria-selected={index === activeStep} onClick={() => setActiveStep(index)}><span>0{index + 1}</span>{step.title}</button>)}</div><div className="tech-detail" role="tabpanel"><span>STEP 0{activeStep + 1}</span><h3>{steps[activeStep].title}</h3><p>{steps[activeStep].detail}</p><PipeVisual compact /></div></div>
      <p className="technical-note">Illustration is explanatory and not a design drawing. Follow the product data and project-specific guidance provided by the manufacturer and qualified installer.</p>
    </Page>
  )
}

const articles = [
  { title: 'Irrigate Porous Pipe Reticulation Systems: What Builders Need to Know', category: 'Building & pest control', image: '/images/builders.webp', url: 'https://irrigateporous.com/irrigate-porous-pipe-reticulation-system-builders/', summary: 'Planning a reticulation layout early helps coordinate access points and treatment requirements with the building team.' },
  { title: 'Choosing an Irrigate Porous Pipe Supplier for Termite Treatment Projects', category: 'Buying guide', image: '/images/choose-irrigate-porous-pipe-supplier-termite-treatment.webp', url: 'https://irrigateporous.com/choose-irrigate-porous-pipe-supplier-termite-treatment/', summary: 'Review intended use, product specifications, installation needs and project support before ordering.' },
  { title: 'How Often Should a Termite Treatment System Be Checked?', category: 'Maintenance', image: '/images/irrigate-porous-pipe-termite-system-inspection.webp', url: 'https://irrigateporous.com/irrigate-porous-pipe-termite-system-inspection/', summary: 'Inspection schedules depend on the building, local risk, system design and professional recommendations.' },
  { title: 'Can Porous Pipe Be Used for Existing Buildings?', category: 'Application guide', image: '/images/existing-buildings.webp', url: 'https://irrigateporous.com/irrigate-porous-pipe-existing-buildings/', summary: 'Existing-building treatment approaches differ from systems planned during construction; consult a pest-control professional.' },
]

function ResourcesPage() {
  return (
    <Page title="Product guidance and application resources." eyebrow="Resources">
      <p className="page-lead">Read product and application articles published by Irrigate Porous. Links open the original article on the official company website.</p>
      <div className="resource-grid">{articles.map((article) => <article className="resource-card" key={article.url}><a href={article.url} target="_blank" rel="noreferrer"><img src={article.image} alt={article.title} loading="lazy" /></a><div><small>{article.category}</small><h2><a href={article.url} target="_blank" rel="noreferrer">{article.title}</a></h2><p>{article.summary}</p><a className="product-link" href={article.url} target="_blank" rel="noreferrer">Read on official site <ArrowRight size={16} /></a></div></article>)}</div>
    </Page>
  )
}

function ContactPage() {
  return (
    <Page title="Let’s talk about your project." eyebrow="Contact">
      <p className="page-lead">Reach Irrigate Porous for product information, technical guidance, pricing and project enquiries.</p>
      <div className="contact-grid">
        <a href="tel:+919016134803"><Phone size={22} /><small>PHONE</small><strong>+91 90161 34803</strong><span>Call the team</span></a>
        <a href="mailto:info@irrigatesolution.com"><Mail size={22} /><small>EMAIL</small><strong>info@irrigatesolution.com</strong><span>Email your enquiry</span></a>
        <a href="https://maps.google.com/?q=Om+Textile+Park+Parab+Gam+Surat+Gujarat+394310" target="_blank" rel="noreferrer"><Globe2 size={22} /><small>ADDRESS</small><strong>Om Textile Park, Parab Gam</strong><span>Kamrej, Surat, Gujarat 394310, India</span></a>
      </div>
      <div className="contact-cta"><div><h2>Need product specifications?</h2><p>Share your application and quantity so the team can guide you to the relevant product information.</p></div><Link className="button primary" to="/quote">Request a quote <ArrowRight size={17} /></Link></div>
    </Page>
  )
}

function ManufacturingPage() {
  return (
    <Page title="Manufacturing and product quality." eyebrow="Manufacturing">
      <div className="about-feature"><div className="about-image"><img src="/images/choose-irrigate-porous-pipe-supplier-termite-treatment.webp" alt="Irrigate Porous pipe product application" /></div><div className="about-copy"><h2>Manufacturing porous pipe solutions for multiple applications.</h2><p>Irrigate Porous identifies itself as a porous pipe manufacturer and supplies products for pest control, irrigation, aquaculture and industrial applications.</p><p>For a project submittal, request current product data, material details, quality documentation and any applicable certificates directly from the company.</p><Link className="button primary" to="/contact">Request product documents <ArrowRight size={17} /></Link></div></div>
      <div className="verified-note"><ShieldCheck size={20} /><p>Certification status and manufacturing specifications should be checked against current documents issued by Irrigate Porous. This website does not make unverified certification claims.</p></div>
    </Page>
  )
}

function CaseStudiesPage() {
  return (
    <Page title="Applications, documented responsibly." eyebrow="Case studies">
      <div className="case-studies-note">
        <ShieldCheck size={30} />
        <div><h2>Customer projects are shared only with approval.</h2><p>We do not currently have customer case studies or project photographs approved for publication in this website. Contact the team to discuss relevant applications and request references that can be shared.</p><Link className="button navy" to="/contact">Ask about applications <ArrowRight size={17} /></Link></div>
      </div>
    </Page>
  )
}

function DistributorPage() {
  return (
    <Page title="Partner with Irrigate Porous." eyebrow="Distributor enquiries">
      <div className="generic-copy"><h2>Interested in distribution?</h2><p>The official company website invites dealer and distributor enquiries. Share your location, business profile and the applications you serve so the team can discuss next steps.</p><ul className="distributor-checklist"><li>Business name and location</li><li>Markets and customer types served</li><li>Product categories of interest</li><li>Expected order requirements</li></ul><Link className="button primary" to="/quote?industry=Distributor">Start a distributor enquiry <ArrowRight size={17} /></Link></div>
    </Page>
  )
}

function GenericPage({ title, eyebrow, copy }) {
  return <Page title={title} eyebrow={eyebrow}><div className="generic-copy"><h2>{copy}</h2><p>Verified company and product information is published on our official website. Detailed technical requirements should be confirmed with our team before specification or installation.</p><Link className="button navy" to="/quote">Discuss a Project <ArrowRight size={18} /></Link></div></Page>
}

function NotFound() {
  return <GenericPage title="Page not found" eyebrow="404" copy="The page you are looking for could not be found." />
}

function AdminLogin() {
  const [error, setError] = useState('')
  useEffect(() => { document.title = 'Administrator Sign In | Irrigate Porous' }, [])
  async function login(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    try {
      await apiRequest('/auth/login', { method: 'POST', credentials: 'include', body: data })
      window.location.href = '/admin/dashboard'
    } catch (loginError) {
      setError(loginError.message)
    }
  }
  return (
    <main className="admin-login">
      <form className="login-card" onSubmit={login}>
        <Logo />
        <h1>Admin console</h1><p>Sign in to manage your website.</p>
        {error && <div className="login-error">{error}</div>}
        <label>Email address<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required /></label>
        <button className="button primary">Sign in <ArrowRight size={17} /></button>
        <Link to="/" className="back-link">Back to website</Link>
      </form>
    </main>
  )
}

function AdminRoute({ children }) {
  const [state, setState] = useState('checking')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/auth/me', { credentials: 'include' })
      .then(() => { if (active) setState('authenticated') })
      .catch((authError) => {
        if (!active) return
        if (authError.status === 401) setState('unauthenticated')
        else {
          setError(authError.message === 'Failed to fetch' ? 'The secure API is unavailable. Try again when the service is online.' : authError.message)
          setState('error')
        }
      })
    return () => { active = false }
  }, [])

  if (state === 'checking') return <main className="admin-login"><p role="status">Verifying administrator session…</p></main>
  if (state === 'unauthenticated') return <Navigate to="/admin/login" replace />
  if (state === 'error') {
    return <main className="admin-login"><section className="login-card"><h1>Session verification failed</h1><p role="alert">{error}</p><Link className="button navy" to="/admin/login">Return to sign in</Link></section></main>
  }
  return children
}

function AdminShell({ title, children }) {
  const [error, setError] = useState('')
  useEffect(() => { document.title = `${title} | Irrigate Porous Admin` }, [title])
  async function logout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST', credentials: 'include' })
      window.location.href = '/admin/login'
    } catch (logoutError) {
      setError(logoutError.message === 'Failed to fetch' ? 'Unable to contact the API to end this session.' : logoutError.message)
    }
  }
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar"><Logo light /><nav>
        <NavLink to="/admin/dashboard" className={({ isActive }) => isActive ? 'active' : ''}><BarChart3 size={18} /> Dashboard</NavLink>
        <NavLink to="/admin/enquiries" className={({ isActive }) => isActive ? 'active' : ''}><Mail size={18} /> Enquiries</NavLink>
      </nav></aside>
      <section className="admin-main">
        <header className="admin-topbar"><div><small>WORKSPACE</small><h1>{title}</h1></div><div className="admin-profile"><span>IP</span><div><b>Administrator</b><small>Secure workspace</small></div><button className="admin-logout" onClick={logout}>Sign out</button></div></header>
        {error && <div className="form-error" role="alert">{error}</div>}
        {children}
      </section>
    </main>
  )
}

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [chartData, setChartData] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    async function loadDashboard() {
      try {
        const [statsResult, chartResult] = await Promise.all([
          apiRequest('/admin/dashboard/stats', { credentials: 'include' }),
          apiRequest('/admin/dashboard/enquiry-chart', { credentials: 'include' }),
        ])
        if (active) {
          setStats(statsResult.data)
          setChartData(chartResult.data)
        }
      } catch (loadError) {
        if (active) setError(loadError.message === 'Failed to fetch' ? 'Dashboard data is unavailable. Start the API and sign in again.' : loadError.message)
      }
    }
    loadDashboard()
    return () => { active = false }
  }, [])
  return (
    <AdminShell title="Dashboard">
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="metric-grid">
          {[
            ['Total Products', stats?.products ?? '—'], ['Total Enquiries', stats?.enquiries ?? '—'],
            ['New Leads', stats?.newLeads ?? '—'], ['Converted Leads', stats?.convertedLeads ?? '—'],
          ].map(([label, value]) => <article key={label}><small>{label}</small><strong>{value}</strong><span>Live data</span></article>)}
        </div>
        <div className="admin-chart-card"><div className="chart-heading"><div><small>PERFORMANCE</small><h2>Monthly enquiry trends</h2></div></div>
          <div className="chart-wrap">{chartData.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="enquiryFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#1687c9" stopOpacity={0.35}/><stop offset="95%" stopColor="#1687c9" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month"/><YAxis allowDecimals={false}/><Tooltip/><Area type="monotone" dataKey="enquiries" stroke="#1687c9" fill="url(#enquiryFill)" strokeWidth={3}/></AreaChart></ResponsiveContainer> : <p className="chart-empty">{error ? 'Chart unavailable until the API responds.' : 'Loading enquiry trends…'}</p>}</div>
        </div>
    </AdminShell>
  )
}

function AdminEnquiries() {
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0, limit: 25 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loadedPage, setLoadedPage] = useState(0)
  const [requestError, setRequestError] = useState({ page: 0, message: '' })
  const loading = loadedPage !== page
  const error = requestError.page === page ? requestError.message : ''

  useEffect(() => {
    let active = true
    apiRequest(`/enquiries?page=${page}&limit=25`, { credentials: 'include' })
      .then((result) => {
        if (!active) return
        setItems(result.data)
        setPagination(result.pagination)
        setRequestError({ page: 0, message: '' })
        setLoadedPage(page)
      })
      .catch((loadError) => {
        if (!active) return
        setItems([])
        setRequestError({ page, message: loadError.message === 'Failed to fetch' ? 'Enquiries are unavailable while the API is offline.' : loadError.message })
        setLoadedPage(page)
      })
    return () => { active = false }
  }, [page])

  const visibleItems = items.filter((item) =>
    `${item.customerName} ${item.email} ${item.enquiryNumber}`.toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <AdminShell title="Enquiries">
      <div className="admin-list-toolbar">
        <div><h2>Project enquiries</h2><p>Private customer submissions stored in MongoDB.</p></div>
        <label><Search size={17} /><input aria-label="Search enquiries" placeholder="Search name, email or reference" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      </div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Customer</th><th>Contact</th><th>Application</th><th>Status</th><th>Received</th><th>Details</th></tr></thead>
          <tbody>
            {!loading && visibleItems.map((item) => (
              <tr key={item.enquiryNumber}>
                <td><strong>{item.customerName}</strong><small>{item.enquiryNumber}</small>{item.companyName && <small>{item.companyName}</small>}</td>
                <td><a href={`mailto:${item.email}`}>{item.email}</a><small>{item.phone}</small></td>
                <td><strong>{item.industry || '—'}</strong><small>{item.product || item.quantity || 'No product specified'}</small></td>
                <td><span className="admin-status">{item.status}</span></td>
                <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                <td><details className="enquiry-details"><summary>View</summary><p>{item.message || 'No additional project details.'}</p>{item.country && <small>Country: {item.country}</small>}</details></td>
              </tr>
            ))}
            {!loading && visibleItems.length === 0 && <tr><td className="admin-empty" colSpan="6">{search ? 'No enquiries match this search.' : 'No enquiries have been received yet.'}</td></tr>}
            {loading && <tr><td className="admin-empty" colSpan="6">Loading enquiries…</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="admin-pagination"><span>{pagination.total} total submissions</span><div><button disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</button><span>Page {page} of {Math.max(1, pagination.pages)}</span><button disabled={loading || page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>
    </AdminShell>
  )
}

function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    const titles = {
      '/': 'Irrigate Porous | Porous Pipe Solutions',
      '/about': 'About Irrigate Porous | Company',
      '/about-us': 'About Irrigate Porous | Company',
      '/products': 'Porous Pipes & Aeration Products | Irrigate Porous',
      '/industries': 'Industries & Applications | Irrigate Porous',
      '/technology': 'Porous Pipe Technology | Irrigate Porous',
      '/resources': 'Product Resources | Irrigate Porous',
      '/contact': 'Contact Irrigate Porous',
      '/quote': 'Request a Quote | Irrigate Porous',
      '/case-studies': 'Applications & Case Studies | Irrigate Porous',
      '/manufacturing': 'Manufacturing | Irrigate Porous',
      '/quality': 'Product Quality | Irrigate Porous',
      '/become-a-distributor': 'Become a Distributor | Irrigate Porous',
    }
    const pageName = pathname.split('/').filter(Boolean).pop()?.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) || 'Irrigate Porous'
    document.title = titles[pathname] || `${pageName} | Irrigate Porous`
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', 'Porous pipe, irrigation, termite reticulation and aeration solutions from Irrigate Porous Pvt. Ltd., Surat, Gujarat.')
  }, [pathname])
  useEffect(() => {
    const elements = [...document.querySelectorAll('[data-reveal]')]
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })

    elements.forEach((element, index) => {
      element.classList.add('reveal-ready')
      element.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 55}ms`)
      observer.observe(element)
    })
    return () => observer.disconnect()
  }, [pathname])
  return <><Header /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/about-us" element={<AboutPage />} />
    <Route path="/products" element={<ProductsPage />} />
    <Route path="/products/:slug" element={<ProductDetailPage />} />
    <Route path="/industries" element={<IndustriesPage />} />
    <Route path="/industries/:slug" element={<IndustryDetailPage />} />
    <Route path="/pest-control" element={<IndustryDetailPage slug="pest-control" />} />
    <Route path="/agriculture" element={<IndustryDetailPage slug="agriculture" />} />
    <Route path="/landscape-irrigation" element={<IndustryDetailPage slug="landscape-irrigation" />} />
    <Route path="/aquaculture" element={<IndustryDetailPage slug="aquaculture" />} />
    <Route path="/acquaculture" element={<IndustryDetailPage slug="aquaculture" />} />
    <Route path="/wastewater" element={<IndustryDetailPage slug="wastewater" />} />
    <Route path="/industrial" element={<IndustryDetailPage slug="industrial" />} />
    <Route path="/technology" element={<TechnologyPage />} />
    <Route path="/resources" element={<ResourcesPage />} />
    <Route path="/blog" element={<ResourcesPage />} />
    <Route path="/manufacturing" element={<ManufacturingPage />} />
    <Route path="/quality" element={<ManufacturingPage />} />
    <Route path="/case-studies" element={<CaseStudiesPage />} />
    <Route path="/become-a-distributor" element={<DistributorPage />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/quote" element={<QuotePage />} />
    <Route path="/privacy" element={<GenericPage title="Privacy information" eyebrow="Legal" copy="For information about how enquiry data is handled, contact Irrigate Porous directly." />} />
    <Route path="/terms" element={<GenericPage title="Website terms" eyebrow="Legal" copy="Product descriptions are informational. Confirm current specifications, availability and suitability with Irrigate Porous before ordering or installation." />} />
    <Route path="*" element={<NotFound />} />
  </Routes><Footer /></>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/enquiries" element={<AdminRoute><AdminEnquiries /></AdminRoute>} />
        <Route path="*" element={<Layout />} />
      </Routes>
    </BrowserRouter>
  )
}
