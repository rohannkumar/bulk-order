import { useRef, useState } from 'react'
import { reviewLines, totals } from '../bundle.js'
import { money } from '../format.js'
import Stepper from './Stepper.jsx'
import Price from './Price.jsx'
import Img from './Img.jsx'

export default function ReviewPanel({ catalog, bundle }) {
  const { state, setQty, save } = bundle
  const { currency, shipping, guarantee } = catalog
  const lines = reviewLines(catalog, state)
  const sum = totals(catalog, state)
  const dialog = useRef(null)
  const [status, setStatus] = useState({ for: null, text: '' })

  // The message disappears once the configuration changes after saving.
  const message = status.for === state ? status.text : ''

  // Name the color only when it is needed to tell lines apart.
  function lineName({ product, variant }) {
    if (!variant) return product.name
    const siblings = lines.filter((l) => l.product.id === product.id).length
    return siblings > 1 || variant.id !== product.variants[0].id
      ? `${product.name} (${variant.label})`
      : product.name
  }

  return (
    <aside className="review" aria-labelledby="review-title">
      <p className="eyebrow">Review</p>
      <div className="review-body">
        <div className="summary">
          <header>
            <h2 id="review-title">Your security system</h2>
            <p>Review your personalized protection system designed to keep what matters most safe.</p>
          </header>

          {lines.length === 0 && <p className="empty">Nothing selected yet.</p>}

          {catalog.categories.map((category) => {
            const items = lines.filter((l) => l.product.category === category.id)
            if (!items.length) return null
            return (
              <div className="group" key={category.id}>
                <h3>{category.label}</h3>
                <ul>
                  {items.map((line) => {
                    const { key, product, variant, quantity } = line
                    const name = lineName(line)
                    const price = (
                      <Price
                        price={product.price * quantity}
                        compareAt={product.compareAt && product.compareAt * quantity}
                        unit={product.unit}
                        currency={currency}
                      />
                    )
                    // The plan is a logo and a price, with no stepper, as designed.
                    if (product.wordmark) {
                      return (
                        <li key={key} className="plan-line">
                          <Img src={product.image} alt={product.name} className="wordmark">
                            <strong>{product.name}</strong>
                          </Img>
                          {price}
                        </li>
                      )
                    }
                    return (
                      <li key={key}>
                        <span className="tile">
                          <Img src={variant?.image ?? product.thumbnail ?? product.image} />
                        </span>
                        <span className="line-name">{name}</span>
                        <Stepper value={quantity} label={name} locked={product.required} onChange={(q) => setQty(product.id, variant?.id, q)} />
                        {price}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}

          {lines.length > 0 && (
            <div className="shipping">
              <span className="tile">
                <Img src={shipping.image}><span aria-hidden="true">🚚</span></Img>
              </span>
              <span className="line-name">{shipping.label}</span>
              <Price price={shipping.price} compareAt={shipping.compareAt} currency={currency} />
            </div>
          )}
        </div>

        <div className="checkout-area">
          <div className="returns">
            <h3>{guarantee.title}</h3>
            <p>{guarantee.text}</p>
          </div>
          <div className="seal">
            <Img src={guarantee.image} alt="100% satisfaction guarantee">
              <span className="seal-fallback">100%<br />satisfaction<br />guarantee</span>
            </Img>
          </div>
          <span className="financing">as low as {money(sum.monthly, currency)}/mo</span>
          <p className="total" aria-live="polite">
            <span className="sr-only">Total </span>
            {sum.savings > 0 && <s>{money(sum.compareAt, currency)}</s>}
            <strong>{money(sum.total, currency)}</strong>
          </p>
          {sum.savings > 0 && <p className="savings">Congrats! You’re saving {money(sum.savings, currency)} on your security bundle!</p>}
          <button type="button" className="checkout" disabled={!lines.length} onClick={() => dialog.current.showModal()}>
            Checkout
          </button>
          <div className="save">
            <button
              type="button"
              className="link"
              onClick={() => setStatus({ for: state, text: save() ? 'Your system is saved on this device.' : "Couldn't save: browser storage is unavailable." })}
            >
              Save my system for later
            </button>
            <p role="status" className="status">{message}</p>
          </div>
        </div>
      </div>

      <dialog ref={dialog}>
        <h2>Order summary</h2>
        <p>This is a prototype, so no payment is taken. Your total is {money(sum.total, currency)}.</p>
        <form method="dialog"><button className="checkout">Close</button></form>
      </dialog>
    </aside>
  )
}
