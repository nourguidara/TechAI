import { Icon } from './ui'

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'assistant', label: 'Find a product', icon: 'chat' },
  { id: 'catalog', label: 'Catalog', icon: 'grid' },
  { id: 'orders', label: 'Orders', icon: 'receipt' },
  { id: 'monitoring', label: 'Activity', icon: 'activity' },
]

export function Header({ page, onNavigate, onHelp }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button type="button" className="brand" onClick={() => onNavigate('home')} aria-label="TechStock AI home">
          <span className="brand__mark" aria-hidden="true"><Icon name="cart" size={26} /></span>
          <span className="brand__text">
            <strong>TechStock AI</strong>
            <small>Simple shopping help</small>
          </span>
        </button>

        <nav className="main-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={page === item.id ? 'is-active' : ''}
              aria-current={page === item.id ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              <Icon name={item.icon} size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <button type="button" className="help-button" onClick={onHelp}>
          <Icon name="help" size={22} />
          <span>Help</span>
        </button>
      </div>
    </header>
  )
}

export function Footer({ onNavigate, onHelp }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <strong>TechStock AI</strong>
          <p>Practice shopping for Tunisia. Prices are observations, not live quotations.</p>
        </div>
        <div className="site-footer__links">
          <button type="button" onClick={() => onNavigate('assistant')}>Find a product</button>
          <button type="button" onClick={() => onNavigate('catalog')}>Browse catalog</button>
          <button type="button" onClick={onHelp}>How it works</button>
        </div>
        <p className="site-footer__note">Sandbox orders only. No payments are taken and no retailer is contacted.</p>
      </div>
    </footer>
  )
}
