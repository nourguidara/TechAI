import { useEffect, useRef, useState } from 'react'
import {
  categoryIllustration,
  categoryLabel,
  friendlyStatus,
  money,
  STATUS_TONE,
} from '../constants'
import { Badge, Button, Icon } from './ui'

export function ProductImage({ src, alt, category, className = '' }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  const fallback = categoryIllustration(category)
  return (
    <img
      className={`product-image ${className}`}
      src={!src || failed ? fallback : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

export function StockBadge({ status }) {
  if (!status) return null
  return (
    <Badge tone={STATUS_TONE[status] || 'neutral'} icon={status === 'in_stock' ? 'checkCircle' : status === 'out_of_stock' ? 'x' : 'info'}>
      {friendlyStatus(status)}
    </Badge>
  )
}

export function ProductCard({ product, onDetails, onUse }) {
  return (
    <article className="product-card">
      <div className="product-card__media">
        <ProductImage src={product.image_url} alt={product.name} category={product.category} />
        <div className="product-card__badges">
          {product.is_demo ? <Badge tone="warning">Demo data</Badge> : null}
          <StockBadge status={product.stock_status} />
        </div>
      </div>
      <div className="product-card__body">
        <p className="product-card__category">{categoryLabel(product.category)}</p>
        <h3>{product.name}</h3>
        <p className="product-card__meta">
          {[product.brand, product.model].filter(Boolean).join(' · ') || 'Brand not listed'}
        </p>
        <p className="product-card__price">{money(product.price_tnd)}</p>
        <p className="product-card__supplier">Sold by {product.supplier}</p>
        <div className="product-card__actions">
          <Button variant="secondary" size="sm" onClick={() => onDetails(product)}>Details</Button>
          <Button size="sm" iconAfter="arrowRight" aria-label="Ask about this product" onClick={() => onUse(product)}>Ask</Button>
        </div>
      </div>
    </article>
  )
}

export function RecommendationCard({ offer, best = false, onSelect, busy = false }) {
  const facts = (offer.facts || []).slice(0, 4)
  return (
    <article className={`recommendation ${best ? 'recommendation--best' : ''}`}>
      {best ? (
        <div className="recommendation__ribbon">
          <Icon name="star" size={18} /> Best overall choice
        </div>
      ) : null}
      <div className="recommendation__top">
        <ProductImage src={offer.image_url} alt={offer.name} category={offer.category} className="recommendation__image" />
        <div>
          <p className="product-card__category">{categoryLabel(offer.category)}</p>
          <h3>{offer.name}</h3>
          <p className="product-card__meta">{[offer.brand, offer.model].filter(Boolean).join(' · ')}</p>
          <p className="recommendation__price">{money(offer.price_tnd)}</p>
          <StockBadge status={offer.stock_status} />
        </div>
      </div>
      <p className="recommendation__why">
        <strong>Why this one:</strong> {offer.ranking_reason}
      </p>
      <ul className="fact-list">
        {facts.map((fact) => (
          <li key={fact}><Icon name="check" size={18} /><span>{fact}</span></li>
        ))}
      </ul>
      {offer.tradeoffs?.length ? (
        <div className="tradeoffs">
          <strong>Trade-offs</strong>
          <ul>{offer.tradeoffs.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : null}
      <details className="details-disclosure">
        <summary>What we do not know</summary>
        <ul>{(offer.limitations || []).map((item) => <li key={item}>{item}</li>)}</ul>
        <p className="small-note">Estimated fit score: {Math.round(offer.suitability_score)}/100. This is a comparison aid, not a performance test.</p>
      </details>
      <Button
        size="lg"
        variant={best ? 'primary' : 'secondary'}
        iconAfter="arrowRight"
        disabled={busy || offer.stock_status === 'out_of_stock'}
        onClick={() => onSelect(offer)}
      >
        {offer.stock_status === 'out_of_stock' ? 'Out of stock' : 'Choose this option'}
      </Button>
    </article>
  )
}

export function Carousel({ label, children, className = '' }) {
  const trackRef = useRef(null)
  const [canGoBack, setCanGoBack] = useState(false)
  const [canGoForward, setCanGoForward] = useState(true)

  const update = () => {
    const node = trackRef.current
    if (!node) return
    setCanGoBack(node.scrollLeft > 8)
    setCanGoForward(node.scrollLeft + node.clientWidth < node.scrollWidth - 8)
  }

  useEffect(() => {
    update()
    const node = trackRef.current
    if (!node) return
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [children])

  const scroll = (direction) => {
    const node = trackRef.current
    if (!node) return
    node.scrollBy({ left: direction * Math.max(280, node.clientWidth * 0.8), behavior: 'smooth' })
  }

  return (
    <div className={`carousel ${className}`} aria-label={label} role="region">
      <div className="carousel__controls">
        <button type="button" className="carousel__button" onClick={() => scroll(-1)} aria-label="Scroll left" disabled={!canGoBack}>
          <Icon name="chevronLeft" size={26} />
        </button>
        <button type="button" className="carousel__button" onClick={() => scroll(1)} aria-label="Scroll right" disabled={!canGoForward}>
          <Icon name="chevronRight" size={26} />
        </button>
      </div>
      <div className="carousel__track" ref={trackRef} onScroll={update}>
        {children}
      </div>
    </div>
  )
}

export function CategoryCard({ category, onOpen }) {
  return (
    <button type="button" className="category-card" onClick={() => onOpen(category.id)}>
      <span className="category-card__illustration">
        <img src={category.illustration} alt="" />
      </span>
      <span className="category-card__text">
        <strong>{category.label}</strong>
        <span>{category.blurb}</span>
      </span>
      <Icon name="arrowRight" size={22} />
    </button>
  )
}
