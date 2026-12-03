import { selectedCount } from '../bundle.js'
import Img from './Img.jsx'
import ProductCard from './ProductCard.jsx'

export default function Builder({ catalog, bundle }) {
  const { state, setOpenStep } = bundle
  const { steps } = catalog

  function goTo(id) {
    setOpenStep(id)
    // Wait for the layout to update, then bring the new step into view.
    requestAnimationFrame(() => {
      const header = document.getElementById(`header-${id}`)
      header?.focus({ preventScroll: true })
      header?.scrollIntoView({ block: 'nearest' })
    })
  }

  return (
    <section className="builder" aria-label="Build your system">
      <h1 className="intro">Let’s get started!</h1>
      {steps.map((step, i) => {
        const open = state.openStep === step.id
        const next = steps[i + 1]
        return (
          <div className={`step${open ? ' open' : ''}`} key={step.id}>
            <p className="eyebrow">Step {i + 1} of {steps.length}</p>
            <h2>
              <button
                type="button"
                id={`header-${step.id}`}
                className="step-header"
                aria-expanded={open}
                aria-controls={`panel-${step.id}`}
                onClick={() => setOpenStep(open ? null : step.id)}
              >
                <span className="step-icon" aria-hidden="true">
                  <Img src={step.icon} />
                </span>
                <span className="step-title">{step.title}</span>
                <span className="count">{selectedCount(catalog, state, step.id)} selected</span>
                <span className={`chevron ${open ? 'up' : 'down'}`} aria-hidden="true" />
              </button>
            </h2>
            <div id={`panel-${step.id}`} role="region" aria-labelledby={`header-${step.id}`} hidden={!open}>
              <div className="cards">
                {catalog.products.filter((p) => p.step === step.id).map((p) => (
                  <ProductCard key={p.id} product={p} bundle={bundle} currency={catalog.currency} single={step.single} />
                ))}
              </div>
              {next && (
                <button type="button" className="next" onClick={() => goTo(next.id)}>
                  Next: {next.title}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}
