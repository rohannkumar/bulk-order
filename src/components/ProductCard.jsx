import { lineKey } from '../bundle.js'
import Stepper from './Stepper.jsx'
import Price from './Price.jsx'
import Img from './Img.jsx'

export default function ProductCard({ product, bundle, currency, single }) {
  const { state, setQty, setVariant } = bundle
  const variants = product.variants ?? []
  const active = variants.find((v) => v.id === state.activeVariants[product.id]) ?? variants[0]
  const quantity = state.quantities[lineKey(product.id, active?.id)] ?? 0
  // The card is highlighted if any of its variants is in the system.
  const selected = (variants.length ? variants : [null]).some(
    (v) => state.quantities[lineKey(product.id, v?.id)] > 0,
  )

  return (
    <article className={`card${selected ? ' selected' : ''}`}>
      <div className="media">
        {product.badge && <span className="badge">{product.badge}</span>}
        <Img src={active?.image ?? product.image} className={product.wordmark ? 'wordmark' : undefined} />
      </div>
      <div className="card-body">
        <h3>{product.name}</h3>
        {product.description && (
          <p>
            {product.description}{' '}
            {product.learnMore && <a href={product.learnMore}>Learn More</a>}
          </p>
        )}
        {variants.length > 0 && (
          <div className="chips" role="group" aria-label={`${product.name} color`}>
            {variants.map((v) => (
              <button
                type="button"
                key={v.id}
                className="chip"
                aria-pressed={v.id === active.id}
                onClick={() => setVariant(product.id, v.id)}
              >
                <Img src={v.swatch} className="swatch">
                  <span className="swatch dot" style={{ background: v.color }} />
                </Img>
                {v.label}
              </button>
            ))}
          </div>
        )}
        <div className="card-footer">
          <Stepper
            value={quantity}
            max={single ? 1 : undefined}
            locked={product.required}
            label={active ? `${product.name}, ${active.label}` : product.name}
            onChange={(q) => setQty(product.id, active?.id, q)}
          />
          <Price price={product.cardPrice ?? product.price} compareAt={product.cardCompareAt ?? product.compareAt} unit={product.unit} currency={currency} />
        </div>
      </div>
    </article>
  )
}
