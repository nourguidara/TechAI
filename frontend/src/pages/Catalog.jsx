import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  categoryLabel,
  friendlyStatus,
  money,
} from '../constants'
import { ProductCard, ProductImage, StockBadge } from '../components/product'
import { Badge, Button, EmptyState, LoadingPanel, Modal, SectionHeading, useToast } from '../components/ui'

const PAGE_SIZE = 12

function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

export default function Catalog({ onUseProduct }) {
  const notify = useToast()
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [maxPrice, setMaxPrice] = useState('')
  const [brand, setBrand] = useState('All')
  const [supplier, setSupplier] = useState('All')
  const [showDemo, setShowDemo] = useState(false)
  const [sort, setSort] = useState('recommended')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [details, setDetails] = useState(null)

  useEffect(() => {
    let alive = true
    api('/catalog')
      .then((data) => {
        if (alive) setProducts(data)
      })
      .catch((err) => {
        if (alive) setError(err.message)
      })
    return () => {
      alive = false
    }
  }, [])

  const brands = useMemo(() => unique((products || []).map((item) => item.brand)), [products])
  const suppliers = useMemo(() => unique((products || []).map((item) => item.supplier)), [products])

  const filtered = useMemo(() => {
    const text = search.trim().toLowerCase()
    const list = (products || []).filter((item) => {
      if (!showDemo && item.is_demo) return false
      if (category !== 'All' && item.category !== category) return false
      if (brand !== 'All' && item.brand !== brand) return false
      if (supplier !== 'All' && item.supplier !== supplier) return false
      if (maxPrice && Number(item.price_tnd) > Number(maxPrice)) return false
      if (text && !`${item.name} ${item.brand || ''} ${item.model || ''}`.toLowerCase().includes(text)) return false
      return true
    })
    if (sort === 'price-asc') list.sort((a, b) => Number(a.price_tnd) - Number(b.price_tnd))
    if (sort === 'price-desc') list.sort((a, b) => Number(b.price_tnd) - Number(a.price_tnd))
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [products, search, category, maxPrice, brand, supplier, showDemo, sort])

  useEffect(() => setVisible(PAGE_SIZE), [search, category, maxPrice, brand, supplier, showDemo, sort])

  function clearFilters() {
    setSearch('')
    setCategory('All')
    setMaxPrice('')
    setBrand('All')
    setSupplier('All')
    setShowDemo(false)
    setSort('recommended')
  }

  function useProduct(product) {
    setDetails(null)
    onUseProduct(product)
  }

  if (error) {
    return (
      <div className="page">
        <EmptyState
          title="The catalog could not load"
          message={error}
          action={<Button onClick={() => window.location.reload()}>Try again</Button>}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-intro">
        <div>
          <p className="eyebrow">Product catalog</p>
          <h1>Browse what is available.</h1>
          <p className="lead">Prices are observations with a collection date. They are not live quotations.</p>
        </div>
        <Badge tone="info" icon="info">Demo products are labelled</Badge>
      </div>

      <section className="catalog-tools card" aria-label="Catalog filters">
        <div className="search-row">
          <label className="search-box">
            <span className="sr-only">Search products</span>
            <span className="search-box__icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search by product, brand or model"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="compact-field">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="recommended">Recommended order</option>
              <option value="price-asc">Lowest price first</option>
              <option value="price-desc">Highest price first</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>

        <div className="chip-row" role="group" aria-label="Filter by category">
          <button type="button" className={category === 'All' ? 'is-active' : ''} aria-pressed={category === 'All'} onClick={() => setCategory('All')}>All</button>
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={category === item.id ? 'is-active' : ''}
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="filter-grid">
          <label className="compact-field">
            <span>Maximum price (TND)</span>
            <input type="number" min="0" step="100" placeholder="Any price" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
          </label>
          <label className="compact-field">
            <span>Brand</span>
            <select value={brand} onChange={(event) => setBrand(event.target.value)}>
              <option>All</option>
              {brands.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="compact-field">
            <span>Supplier</span>
            <select value={supplier} onChange={(event) => setSupplier(event.target.value)}>
              <option>All</option>
              {suppliers.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="check check--boxed">
            <input type="checkbox" checked={showDemo} onChange={(event) => setShowDemo(event.target.checked)} />
            <span>Show demo products</span>
          </label>
        </div>

        <div className="catalog-tools__foot">
          <p><strong>{filtered.length}</strong> product{filtered.length === 1 ? '' : 's'} found</p>
          <Button variant="ghost" size="sm" icon="refresh" onClick={clearFilters}>Clear filters</Button>
        </div>
      </section>

      {products === null ? (
        <LoadingPanel title="Loading the catalog" message="Fetching the latest collected offers." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No products match those filters"
          message="Try clearing a filter or raising the maximum price."
          action={<Button onClick={clearFilters}>Clear all filters</Button>}
        />
      ) : (
        <>
          <div className="product-grid">
            {filtered.slice(0, visible).map((product) => (
              <ProductCard key={product.id} product={product} onDetails={setDetails} onUse={useProduct} />
            ))}
          </div>
          {visible < filtered.length ? (
            <div className="center-action">
              <Button variant="secondary" size="lg" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
                Show more products
              </Button>
            </div>
          ) : null}
        </>
      )}

      <Modal
        open={Boolean(details)}
        onClose={() => setDetails(null)}
        eyebrow={details ? categoryLabel(details.category) : ''}
        title={details?.name || 'Product details'}
        footer={
          details ? (
            <>
              <Button variant="ghost" onClick={() => setDetails(null)}>Close</Button>
              {details.product_url ? (
                <Button as="a" href={details.product_url} target="_blank" rel="noreferrer" variant="secondary" iconAfter="external">
                  Retailer page
                </Button>
              ) : null}
              <Button iconAfter="arrowRight" onClick={() => useProduct(details)}>Ask about this</Button>
            </>
          ) : null
        }
      >
        {details ? <ProductDetails product={details} /> : null}
      </Modal>
    </div>
  )
}

function ProductDetails({ product }) {
  const specs = Object.entries(product.specifications || {})
  const keyFacts = [
    ['Brand', product.brand],
    ['Model', product.model],
    ['Supplier', product.supplier],
    ['Stock', friendlyStatus(product.stock_status)],
    ['Collected', product.scraped_at?.slice(0, 10)],
  ].filter(([, value]) => value)
  return (
    <div className="product-details">
      <div className="product-details__head">
        <ProductImage src={product.image_url} alt={product.name} category={product.category} />
        <div>
          <p className="product-details__price">{money(product.price_tnd)}</p>
          <StockBadge status={product.stock_status} />
          {product.is_demo ? <Badge tone="warning">Demo data</Badge> : null}
        </div>
      </div>
      <dl className="summary-list">
        {keyFacts.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {specs.length ? (
        <>
          <h3>Listed details</h3>
          <dl className="spec-list">
            {specs.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{String(value)}</dd></div>
            ))}
          </dl>
        </>
      ) : <p className="small-note">The retailer did not publish technical details for this product.</p>}
      <p className="notice notice--info">Prices and availability can change. Recheck the retailer page before relying on them.</p>
    </div>
  )
}
