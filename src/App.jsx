import catalog from './data/catalog.json'
import { useBundle } from './useBundle.js'
import Builder from './components/Builder.jsx'
import ReviewPanel from './components/ReviewPanel.jsx'

export default function App() {
  const bundle = useBundle(catalog)
  return (
    <main className="layout">
      <Builder catalog={catalog} bundle={bundle} />
      <ReviewPanel catalog={catalog} bundle={bundle} />
    </main>
  )
}
