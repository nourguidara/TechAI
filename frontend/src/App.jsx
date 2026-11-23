import { useEffect, useState } from 'react'
import { Footer, Header } from './components/layout'
import { HelpDrawer } from './components/guide'
import { ToastProvider } from './components/ui'
import Home from './pages/Home'
import Assistant from './pages/Assistant'
import Catalog from './pages/Catalog'
import Orders from './pages/Orders'
import Monitoring from './pages/Monitoring'

const PAGES = ['home', 'assistant', 'catalog', 'orders', 'monitoring']

function pageFromHash() {
  const value = window.location.hash.replace(/^#\/?/, '')
  return PAGES.includes(value) ? value : 'home'
}

function savedPreference(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [page, setPage] = useState(pageFromHash)
  const [helpOpen, setHelpOpen] = useState(false)
  const [prefill, setPrefill] = useState(null)
  const [textSize, setTextSize] = useState(() => savedPreference('techstock_text_size', 'normal'))
  const [contrast, setContrast] = useState(() => savedPreference('techstock_contrast', 'false') === 'true')

  useEffect(() => {
    const onHash = () => {
      const next = pageFromHash()
      setPage(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize
    localStorage.setItem('techstock_text_size', textSize)
  }, [textSize])

  useEffect(() => {
    document.documentElement.dataset.contrast = String(contrast)
    localStorage.setItem('techstock_contrast', String(contrast))
  }, [contrast])

  useEffect(() => {
    const titles = {
      home: 'TechStock AI — simple shopping help',
      assistant: 'Find a product · TechStock AI',
      catalog: 'Catalog · TechStock AI',
      orders: 'Orders · TechStock AI',
      monitoring: 'Activity · TechStock AI',
    }
    document.title = titles[page] || titles.home
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [page])

  function navigate(next) {
    if (next === 'help') {
      setHelpOpen(true)
      return
    }
    if (!PAGES.includes(next)) next = 'home'
    setPage(next)
    window.location.hash = `#/${next}`
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openCategory(category) {
    setPrefill({ category, nonce: Date.now() })
    navigate('assistant')
  }

  function useProduct(product) {
    setPrefill({
      category: product.category,
      budget: Math.max(100, Math.ceil(Number(product.price_tnd) / 100) * 100),
      nonce: Date.now(),
    })
    navigate('assistant')
  }

  return (
    <ToastProvider>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header page={page} onNavigate={navigate} onHelp={() => setHelpOpen(true)} />
      <main id="main" tabIndex={-1}>
        {page === 'home' ? (
          <Home onNavigate={navigate} onCategory={openCategory} onHelp={() => setHelpOpen(true)} />
        ) : null}
        {page === 'assistant' ? (
          <Assistant prefill={prefill} onNavigate={navigate} />
        ) : null}
        {page === 'catalog' ? (
          <Catalog onUseProduct={useProduct} />
        ) : null}
        {page === 'orders' ? (
          <Orders onNavigate={navigate} />
        ) : null}
        {page === 'monitoring' ? (
          <Monitoring />
        ) : null}
      </main>
      <Footer onNavigate={navigate} onHelp={() => setHelpOpen(true)} />
      <HelpDrawer
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        onStart={() => { setHelpOpen(false); navigate('assistant') }}
        textSize={textSize}
        setTextSize={setTextSize}
        contrast={contrast}
        setContrast={setContrast}
      />
    </ToastProvider>
  )
}
