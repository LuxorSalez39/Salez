import { useState } from 'react'
import { ArrowRight, Check, Compass, Home, Languages, Map, Store } from 'lucide-react'
import Logo from '../../components/common/Logo/Logo'
import Button from '../../components/ui/Button/Button'
import Badge from '../../components/ui/Badge/Badge'
import Input, { SearchInput, Select } from '../../components/ui/Input/Input'
import FilterChip from '../../components/ui/FilterChip/FilterChip'
import ThemeToggle from '../../components/ui/ThemeToggle/ThemeToggle'
import DealCard from '../../components/deals/DealCard/DealCard'
import StoreCard from '../../components/stores/StoreCard/StoreCard'
import Navigation from '../../components/layout/Navigation/Navigation'
import { useDirection } from '../../hooks/useDirection'
import './DesignSystemShowcase.css'

import deal1 from '../../assets/deals/deal-1.jpg'
import deal2 from '../../assets/deals/deal-2.jpg'
import deal3 from '../../assets/deals/deal-3.jpg'
import deal4 from '../../assets/deals/deal-4.jpg'
import deal5 from '../../assets/deals/deal-5.jpg'
import store1 from '../../assets/stores/store-1.jpg'
import store2 from '../../assets/stores/store-2.jpg'
import store3 from '../../assets/stores/store-3.jpg'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#showcase-top', icon: Home },
  { id: 'explore', label: 'Explore', href: '#deal-cards', icon: Compass },
  { id: 'stores', label: 'Stores', href: '#store-cards', icon: Store },
  { id: 'map', label: 'Map', href: '#navigation', icon: Map },
]

const BRAND_COLORS = [
  { name: 'Espresso', value: '#171614', role: 'Primary text & action' },
  { name: 'Warm Ivory', value: '#F8F6F1', role: 'Page background' },
  { name: 'Soft Sand', value: '#E9E1D5', role: 'Secondary surface' },
  { name: 'Muted Gold', value: '#B89562', role: 'Accent & details' },
  { name: 'Sale Burgundy', value: '#963F43', role: 'Discounts & deals' },
]

const NEUTRAL_COLORS = [
  { name: 'White', value: '#FFFFFF', role: 'Cards & elevated surfaces' },
  { name: 'Black', value: '#000000', role: 'Maximum contrast' },
  { name: 'Gray 100', value: '#F3F2EF', role: 'Subtle fill' },
  { name: 'Gray 200', value: '#E5E2DC', role: 'Hairlines & borders' },
  { name: 'Gray 400', value: '#A8A39A', role: 'Muted text' },
  { name: 'Gray 600', value: '#777168', role: 'Secondary text' },
  { name: 'Gray 800', value: '#37342F', role: 'Deep neutral' },
]

const SEMANTIC_COLORS = [
  { name: 'Success', value: '#47765A', role: 'Positive status' },
  { name: 'Warning', value: '#B98535', role: 'Attention needed' },
  { name: 'Error', value: '#B84A45', role: 'Errors & destructive' },
]

const TYPE_SCALE = [
  {
    name: 'Hero heading',
    size: '56 / 38 px',
    className: 'text-hero',
    sample: 'Warm luxury for local deals.',
  },
  {
    name: 'Page heading',
    size: '40 / 30 px',
    className: 'text-page',
    sample: 'Curated local finds.',
  },
  {
    name: 'Section heading',
    size: '28 / 24 px',
    className: 'text-section',
    sample: 'Stores worth knowing.',
  },
  {
    name: 'Card heading',
    size: '20 / 18 px',
    className: 'text-card',
    sample: 'Linen co-ord set',
  },
  {
    name: 'Body',
    size: '16 / 15 px',
    className: 'text-body',
    sample:
      'SALEZ helps shoppers discover local fashion and footwear offers, explore stores and compare savings before they visit.',
  },
  {
    name: 'Secondary text',
    size: '14 / 13 px',
    className: 'text-secondary',
    sample: 'Updated daily across Luxor, from the Corniche to the West Bank.',
  },
  {
    name: 'Label',
    size: '12 / 12 px',
    className: 'text-label',
    sample: 'New this week',
  },
]

const DEALS = [
  {
    image: deal1,
    imageAlt: 'Red performance sneaker photographed against a warm neutral background',
    title: 'Air Runner sneakers',
    store: 'Nile Runners',
    location: 'Corniche',
    price: 'EGP 2,450',
    oldPrice: 'EGP 3,900',
    savings: 'EGP 1,450',
    discount: '−37%',
    featured: true,
  },
  {
    image: deal2,
    imageAlt: 'Brown leather loafer styled on a neutral surface',
    title: 'Leather loafers',
    store: 'Atelier Luxor',
    location: 'Karnak',
    price: 'EGP 1,850',
    oldPrice: 'EGP 2,600',
    savings: 'EGP 750',
    discount: '−29%',
  },
  {
    image: deal3,
    imageAlt: 'Black leather biker jacket hanging in a studio',
    title: 'Suede biker jacket',
    store: 'Maison Obelisk',
    location: 'Downtown',
    price: 'EGP 4,200',
    oldPrice: 'EGP 6,500',
    savings: 'EGP 2,300',
    discount: '−35%',
  },
  {
    image: deal4,
    imageAlt: 'Tan structured leather tote bag',
    title: 'Structured tote',
    store: 'The Edit',
    location: 'New Luxor',
    price: 'EGP 2,900',
    oldPrice: 'EGP 4,100',
    savings: 'EGP 1,200',
    discount: '−29%',
  },
  {
    image: deal5,
    imageAlt: 'Curated rail of neutral clothing in a boutique',
    title: 'The neutral wardrobe edit',
    store: 'Studio Habu',
    location: 'West Bank',
    price: 'EGP 1,650',
    oldPrice: 'EGP 2,400',
    savings: 'EGP 750',
    discount: '−31%',
  },
]

const STORES = [
  {
    image: store1,
    imageAlt: 'Warmly lit boutique interior with curated clothing rails',
    name: 'Maison Obelisk',
    category: 'Fashion & tailoring',
    location: 'Downtown, Luxor',
    dealsCount: 9,
    featured: true,
  },
  {
    image: store2,
    imageAlt: 'Minimal fashion store interior with neutral displays',
    name: 'Nile Runners',
    category: 'Shoes & sneakers',
    location: 'Corniche, Luxor',
    dealsCount: 14,
  },
  {
    image: store3,
    imageAlt: 'Clothing rack with a neutral edit of garments',
    name: 'The Edit',
    category: 'Accessories',
    location: 'New Luxor',
    dealsCount: 6,
  },
]

const FILTERS = [
  { id: 'dresses', label: 'Dresses', count: 8 },
  { id: 'shoes', label: 'Shoes', count: 12 },
  { id: 'bags', label: 'Bags', count: 5 },
  { id: 'tailoring', label: 'Tailoring', count: 3 },
]

function SwatchGrid({ items }) {
  return (
    <ul className="swatch-grid">
      {items.map((color) => (
        <li className="swatch" key={color.name}>
          <span
            className="swatch__color"
            style={{ backgroundColor: color.value }}
            aria-hidden="true"
          />
          <span className="swatch__body">
            <span className="swatch__name">{color.name}</span>
            <code className="swatch__hex">{color.value}</code>
            <span className="swatch__role">{color.role}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

export default function DesignSystemShowcase() {
  const [activeNav, setActiveNav] = useState('home')
  const [activeFilters, setActiveFilters] = useState(['shoes'])
  const { direction, toggleDirection } = useDirection()

  const handleNavigate = (id) => {
    setActiveNav(id)
    const item = NAV_ITEMS.find((navItem) => navItem.id === id)
    const target = item ? document.querySelector(item.href) : null
    target?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const handleSearch = () => {
    const input = document.getElementById('showcase-search')
    input?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    })
    input?.focus({ preventScroll: true })
  }

  const toggleFilter = (id) => {
    setActiveFilters((current) =>
      current.includes(id) ? current.filter((filter) => filter !== id) : [...current, id],
    )
  }

  const directionLabel = direction === 'rtl' ? 'English (LTR)' : 'العربية (RTL)'

  return (
    <>
      <a className="skip-link" href="#showcase-main">
        Skip to content
      </a>

      <Navigation
        items={NAV_ITEMS}
        activeItem={activeNav}
        logoHref="#showcase-top"
        onNavigate={handleNavigate}
        onSearch={handleSearch}
      />

      <main className="showcase" id="showcase-main">
        <header className="showcase__hero" id="showcase-top">
          <div className="container">
            <div className="showcase__topline">
              <span className="eyebrow">Phase 2 · Brand &amp; design system</span>

              <div className="showcase__controls">
                <ThemeToggle />
                <Button
                  variant="secondary"
                  size="small"
                  onClick={toggleDirection}
                  aria-label={`Switch to ${directionLabel}`}
                  iconLeft={<Languages size={16} strokeWidth={1.8} />}
                >
                  <span
                    lang={direction === 'rtl' ? 'en' : 'ar'}
                    dir={direction === 'rtl' ? 'ltr' : 'rtl'}
                  >
                    {directionLabel}
                  </span>
                </Button>
              </div>
            </div>

            <div className="showcase__hero-grid">
              <div className="showcase__hero-copy">
                <h1 className="text-hero">Warm luxury, built for local discovery.</h1>

                <p className="showcase__lead">
                  SALEZ is a premium discovery layer for fashion and footwear deals in
                  Luxor. This is the Phase 2 identity and component foundation — editorial,
                  spacious, and deliberately not a discount bin.
                </p>

                <p className="showcase__tagline" dir="auto">
                  Find it. Love it. Save on it.
                </p>

                <div className="showcase__hero-actions">
                  <Button
                    as="a"
                    href="#colors"
                    variant="primary"
                    iconRight={<ArrowRight className="icon--directional" size={16} />}
                  >
                    Explore tokens
                  </Button>
                  <Button as="a" href="#deal-cards" variant="secondary">
                    View components
                  </Button>
                </div>

                <p className="showcase__note">
                  <Check size={15} strokeWidth={2} aria-hidden="true" />
                  Light &amp; dark themes · LTR &amp; RTL ready · Pure CSS + BEM
                </p>
              </div>

              <aside className="showcase__brand-panel" aria-label="SALEZ brand marks">
                <div className="showcase__logo-tile showcase__logo-tile--light">
                  <Logo variant="default" size="large" href="#showcase-top" />
                  <span>On warm ivory</span>
                </div>
                <div className="showcase__logo-tile showcase__logo-tile--dark">
                  <Logo variant="inverse" size="large" href="#showcase-top" />
                  <span>On espresso</span>
                </div>

                <div className="showcase__palette-strip" aria-hidden="true">
                  <span style={{ background: 'var(--color-espresso)' }} />
                  <span style={{ background: 'var(--color-ivory)' }} />
                  <span style={{ background: 'var(--color-sand)' }} />
                  <span style={{ background: 'var(--color-gold)' }} />
                  <span style={{ background: 'var(--color-burgundy)' }} />
                </div>

                <p className="showcase__panel-caption">
                  The supplied wordmark is used exactly as provided. Only its colour variant
                  changes for contrast; proportion and shape are preserved.
                </p>
              </aside>
            </div>
          </div>
        </header>

        <section className="showcase__section" id="colors" aria-labelledby="colors-title">
          <div className="container">
            <div className="showcase__section-head">
              <span className="eyebrow">01 · Palette</span>
              <h2 id="colors-title">A restrained warm palette.</h2>
              <p className="showcase__section-lead">
                Espresso carries the interface, ivory gives it air, and gold is used
                sparingly for detail. Burgundy is reserved for savings and deal status.
              </p>
            </div>

            <div className="showcase__palette-group">
              <h3 className="showcase__group-title">Brand colours</h3>
              <SwatchGrid items={BRAND_COLORS} />
            </div>

            <div className="showcase__palette-columns">
              <div className="showcase__palette-group">
                <h3 className="showcase__group-title">Neutrals</h3>
                <SwatchGrid items={NEUTRAL_COLORS} />
              </div>
              <div className="showcase__palette-group">
                <h3 className="showcase__group-title">Semantic</h3>
                <SwatchGrid items={SEMANTIC_COLORS} />
              </div>
            </div>
          </div>
        </section>

        <section
          className="showcase__section"
          id="typography"
          aria-labelledby="typography-title"
        >
          <div className="container">
            <div className="showcase__section-head">
              <span className="eyebrow">02 · Typography</span>
              <h2 id="typography-title">Editorial headings. Quiet, readable UI.</h2>
              <p className="showcase__section-lead">
                Instrument Sans gives headings their confident, editorial voice. Manrope
                keeps body copy and controls highly legible. Alexandria carries Arabic.
              </p>
            </div>

            <div className="showcase__type-list">
              {TYPE_SCALE.map((type) => (
                <div className="showcase__type-row" key={type.name}>
                  <div className="showcase__type-meta">
                    <span className="showcase__type-name">{type.name}</span>
                    <span className="showcase__type-size">{type.size}</span>
                  </div>
                  <p className={`showcase__type-sample ${type.className}`}>{type.sample}</p>
                </div>
              ))}
            </div>

            <div className="showcase__rtl-sample" lang="ar" dir="rtl">
              <span className="text-label">Alexandria · العربية</span>
              <p className="text-section">اكتشف. أحبب. وفّر.</p>
              <p className="text-body">
                عروض مختارة من أفضل متاجر الملابس والأحذية في الأقصر، مع أسعار واضحة
                وتفاصيل المتجر قبل الزيارة.
              </p>
              <p className="showcase__rtl-price" dir="ltr" lang="en">
                EGP 2,450 <span className="showcase__rtl-old">EGP 3,900</span>
              </p>
            </div>
          </div>
        </section>

        <section className="showcase__section" id="buttons" aria-labelledby="buttons-title">
          <div className="container">
            <div className="showcase__section-head">
              <span className="eyebrow">03 · Actions &amp; status</span>
              <h2 id="buttons-title">Buttons that feel considered.</h2>
              <p className="showcase__section-lead">
                A compact radius keeps the interface editorial rather than playful. Every
                button has a clear hover, active, focus and disabled state.
              </p>
            </div>

            <div className="showcase__panel">
              <h3 className="showcase__panel-title">Variants</h3>
              <div className="showcase__row">
                <Button
                  variant="primary"
                  iconRight={<ArrowRight className="icon--directional" size={16} />}
                >
                  View deal
                </Button>
                <Button variant="secondary">Save for later</Button>
                <Button variant="accent">Featured stores</Button>
                <Button variant="text">Browse all deals</Button>
              </div>

              <div className="showcase__row showcase__row--spaced">
                <Button size="small" variant="secondary">
                  Small action
                </Button>
                <Button size="large" variant="primary">
                  Discover Luxor
                </Button>
                <Button disabled>Sold out</Button>
              </div>
            </div>

            <div className="showcase__panel">
              <h3 className="showcase__panel-title">Deal badges</h3>
              <div className="showcase__row">
                <Badge variant="discount">−40%</Badge>
                <Badge variant="featured">Featured</Badge>
                <Badge variant="new">New</Badge>
                <Badge variant="bundle">Bundle</Badge>
                <Badge variant="ending">Ends soon</Badge>
              </div>
              <p className="showcase__panel-caption">
                Status is always written as well as coloured, so it never relies on colour
                alone.
              </p>
            </div>
          </div>
        </section>

        <section className="showcase__section" id="inputs" aria-labelledby="inputs-title">
          <div className="container">
            <div className="showcase__section-head">
              <span className="eyebrow">04 · Inputs &amp; filters</span>
              <h2 id="inputs-title">Finding things should feel effortless.</h2>
              <p className="showcase__section-lead">
                Inputs share a 48px height, visible focus treatment and a quiet surface.
                Filter chips expose their state with aria-pressed.
              </p>
            </div>

            <div className="showcase__panel">
              <div className="showcase__field-grid">
                <SearchInput
                  id="showcase-search"
                  className="showcase__search-field"
                  label="Search SALEZ"
                  placeholder="Search stores, shoes, dresses…"
                  hint="Try “linen”, “sneakers” or a store name."
                />
                <Input
                  label="Phone number"
                  placeholder="+20 100 000 0000"
                  inputMode="tel"
                  dir="ltr"
                  hint="Contact details and prices always stay LTR."
                />
                <Input
                  label="Email address"
                  placeholder="name@example.com"
                  defaultValue="hello@"
                  dir="ltr"
                  error="Enter a valid email address."
                />
                <Select
                  label="Category"
                  defaultValue="fashion"
                  options={[
                    { value: 'fashion', label: 'Fashion & clothing' },
                    { value: 'shoes', label: 'Shoes & sneakers' },
                    { value: 'accessories', label: 'Bags & accessories' },
                    { value: 'tailoring', label: 'Tailoring' },
                  ]}
                />
              </div>

              <div
                className="showcase__filters"
                role="group"
                aria-label="Filter deals by category"
              >
                <FilterChip
                  active={activeFilters.length === 0}
                  count={24}
                  onClick={() => setActiveFilters([])}
                >
                  All
                </FilterChip>
                {FILTERS.map((filter) => (
                  <FilterChip
                    key={filter.id}
                    active={activeFilters.includes(filter.id)}
                    count={filter.count}
                    onClick={() => toggleFilter(filter.id)}
                  >
                    {filter.label}
                  </FilterChip>
                ))}
                {activeFilters.length > 0 ? (
                  <FilterChip
                    className="chip--clear"
                    onClick={() => setActiveFilters([])}
                  >
                    Clear all
                  </FilterChip>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section
          className="showcase__section"
          id="deal-cards"
          aria-labelledby="deals-title"
        >
          <div className="container">
            <div className="showcase__section-head">
              <span className="eyebrow">05 · Deal cards</span>
              <h2 id="deals-title">Product photography leads.</h2>
              <p className="showcase__section-lead">
                A 4:5 frame, a compact discount badge and a restrained price row. The grid
                moves from two columns on mobile to five on large desktops.
              </p>
            </div>

            <div className="deal-grid">
              {DEALS.map((deal) => (
                <DealCard key={deal.title} {...deal} href="#deal-cards" />
              ))}
            </div>
          </div>
        </section>

        <section
          className="showcase__section"
          id="store-cards"
          aria-labelledby="stores-title"
        >
          <div className="container">
            <div className="showcase__section-head">
              <span className="eyebrow">06 · Store cards</span>
              <h2 id="stores-title">Local stores, given presence.</h2>
              <p className="showcase__section-lead">
                Store identity, category, neighbourhood and active deal count at a glance —
                enough to decide whether a visit is worth it.
              </p>
            </div>

            <div className="showcase__store-grid">
              {STORES.map((store) => (
                <StoreCard key={store.name} {...store} href="#store-cards" />
              ))}
            </div>
          </div>
        </section>

        <section
          className="showcase__section"
          id="navigation"
          aria-labelledby="navigation-title"
        >
          <div className="container">
            <div className="showcase__section-head">
              <span className="eyebrow">07 · Navigation</span>
              <h2 id="navigation-title">Four destinations. No clutter.</h2>
              <p className="showcase__section-lead">
                Desktop navigation is live at the top of this page. Below 1024px it becomes
                a fixed bottom bar with Home, Explore, Stores and Map. There is no customer
                profile tab in the MVP.
              </p>
            </div>

            <div className="showcase__nav-preview">
              <div className="showcase__nav-preview-head">
                <span className="text-label">Mobile bottom navigation</span>
                <span className="showcase__nav-preview-meta">44px targets · safe-area aware</span>
              </div>
              <nav className="bottom-nav bottom-nav--preview" aria-label="Mobile navigation preview">
                <div className="bottom-nav__inner">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon

                    return (
                      <a
                        key={item.id}
                        className="bottom-nav__item"
                        href={item.href}
                        aria-current={activeNav === item.id ? 'page' : undefined}
                        onClick={(event) => {
                          event.preventDefault()
                          handleNavigate(item.id)
                        }}
                      >
                        <Icon
                          className="bottom-nav__icon"
                          aria-hidden="true"
                          size={21}
                          strokeWidth={1.7}
                        />
                        <span className="bottom-nav__label">{item.label}</span>
                      </a>
                    )
                  })}
                </div>
              </nav>
            </div>
          </div>
        </section>

        <section className="showcase__section" id="tokens" aria-labelledby="tokens-title">
          <div className="container">
            <div className="showcase__section-head">
              <span className="eyebrow">08 · Tokens</span>
              <h2 id="tokens-title">One system, consistently applied.</h2>
              <p className="showcase__section-lead">
                Spacing, radii and elevation are centralised as CSS variables so screens can
                stay consistent as the product grows.
              </p>
            </div>

            <div className="showcase__token-grid">
              <div className="showcase__panel">
                <h3 className="showcase__panel-title">Spacing scale</h3>
                <ul className="showcase__space-list">
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20].map((token) => (
                    <li className="showcase__space-row" key={token}>
                      <code className="showcase__token-name">--space-{token}</code>
                      <span
                        className="showcase__space-bar"
                        style={{ inlineSize: `var(--space-${token})` }}
                        aria-hidden="true"
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="showcase__panel">
                <h3 className="showcase__panel-title">Radii</h3>
                <ul className="showcase__radius-list">
                  {['sm', 'md', 'lg', 'xl', 'full'].map((radius) => (
                    <li className="showcase__radius-item" key={radius}>
                      <span
                        className="showcase__radius-sample"
                        style={{ borderRadius: `var(--radius-${radius})` }}
                        aria-hidden="true"
                      />
                      <code className="showcase__token-name">--radius-{radius}</code>
                    </li>
                  ))}
                </ul>

                <h3 className="showcase__panel-title showcase__panel-title--spaced">
                  Elevation
                </h3>
                <ul className="showcase__shadow-list">
                  {['sm', 'md', 'lg', 'hover'].map((shadow) => (
                    <li className="showcase__shadow-item" key={shadow}>
                      <span
                        className="showcase__shadow-sample"
                        style={{ boxShadow: `var(--shadow-${shadow})` }}
                        aria-hidden="true"
                      />
                      <code className="showcase__token-name">--shadow-{shadow}</code>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="showcase__footer">
        <div className="container showcase__footer-inner">
          <Logo href="#showcase-top" />
          <p className="showcase__footer-note">
            Phase 2 · Brand identity &amp; design system. Ready for review before Phase 3.
          </p>
          <p className="showcase__footer-tagline">Find it. Love it. Save on it.</p>
        </div>
      </footer>
    </>
  )
}
