import { money } from '../format.js'

export default function Price({ price, compareAt, unit = '', currency }) {
  return (
    <span className="price">
      {compareAt > price && <s>{money(compareAt, currency)}{unit}</s>}
      <span className="now">{price === 0 ? 'FREE' : `${money(price, currency)}${unit}`}</span>
    </span>
  )
}
