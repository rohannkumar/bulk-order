import { MAX_QTY } from '../bundle.js'

export default function Stepper({ value, onChange, label, max = MAX_QTY, locked = false }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" className="minus" onClick={() => onChange(value - 1)} disabled={locked || value <= 0} aria-label={`Decrease ${label}`} />
      <output>{value}</output>
      <button type="button" className="plus" onClick={() => onChange(value + 1)} disabled={locked || value >= max} aria-label={`Increase ${label}`} />
    </div>
  )
}
