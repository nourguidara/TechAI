import { CATEGORIES } from '../constants'
import { Carousel, CategoryCard } from '../components/product'
import { Button, Icon, SectionHeading } from '../components/ui'

const STEPS = [
  { icon: 'chat', title: 'Tell us what you need', text: 'Pick a product type and a budget. Use plain words if you prefer.' },
  { icon: 'search', title: 'We compare the offers', text: 'See prices, stock and the details the retailer published.' },
  { icon: 'eye', title: 'You choose one option', text: 'Read the reason and the trade-offs. Choosing is not ordering.' },
  { icon: 'shield', title: 'You confirm separately', text: 'Check the exact summary. Nothing is ordered until you say yes.' },
]

const TRUST = [
  { icon: 'wallet', title: 'No surprise charges', text: 'The total and the budget are shown together before you confirm.' },
  { icon: 'shield', title: 'A human decides', text: 'The assistant never buys anything on its own.' },
  { icon: 'info', title: 'Honest limits', text: 'Missing specifications are labelled, not invented.' },
]

export default function Home({ onNavigate, onCategory, onHelp }) {
  return (
    <>
      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow">Simple, careful shopping help</p>
          <h1>Find the right appliance without the guesswork.</h1>
          <p className="hero__lead">
            Compare offers from Tunisian retailers, keep your budget in view, and confirm an exact
            summary before any practice order is created.
          </p>
          <div className="hero__actions">
            <Button size="lg" iconAfter="arrowRight" onClick={() => onNavigate('assistant')}>
              Find a product
            </Button>
            <Button size="lg" variant="secondary" icon="grid" onClick={() => onNavigate('catalog')}>
              Browse catalog
            </Button>
          </div>
          <ul className="hero__trust">
            <li><Icon name="checkCircle" size={20} /> Large buttons and clear labels</li>
            <li><Icon name="checkCircle" size={20} /> Plain language, no jargon</li>
            <li><Icon name="checkCircle" size={20} /> Help is always one tap away</li>
          </ul>
        </div>
        <div className="hero__art">
          <img src="/illustrations/hero.svg" alt="A shopping bag with a checked list and a star." />
        </div>
      </section>

      <section className="section" aria-labelledby="categories-title">
        <SectionHeading
          eyebrow="Start here"
          title="What would you like to find?"
          description="Choose a category and we will prepare a short, guided request."
        />
        <Carousel label="Product categories">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} onOpen={onCategory} />
          ))}
        </Carousel>
      </section>

      <section className="section section--tint" aria-labelledby="how-title">
        <SectionHeading
          eyebrow="Four calm steps"
          title="You stay in control"
          description="There are two separate checkpoints: choosing a product, then confirming the purchase summary."
        />
        <ol className="steps-grid" id="how-title">
          {STEPS.map((step, index) => (
            <li key={step.title} className="step-card">
              <span className="step-card__number">{index + 1}</span>
              <span className="step-card__icon"><Icon name={step.icon} size={28} /></span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="trust-title">
        <SectionHeading eyebrow="Why it feels safer" title="Built for careful decisions" />
        <div className="trust-grid" id="trust-title">
          {TRUST.map((item) => (
            <article key={item.title} className="trust-card">
              <span className="trust-card__icon"><Icon name={item.icon} size={26} /></span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-band" aria-labelledby="cta-title">
        <div>
          <p className="eyebrow">No account needed</p>
          <h2 id="cta-title">Ready to compare a few options?</h2>
          <p>Start with a category, or tell us what you need in a sentence.</p>
        </div>
        <div className="cta-band__actions">
          <Button size="lg" iconAfter="arrowRight" onClick={() => onNavigate('assistant')}>
            Start a request
          </Button>
          <Button size="lg" variant="ghost" icon="help" onClick={onHelp}>
            Read the guide
          </Button>
        </div>
      </section>
    </>
  )
}
