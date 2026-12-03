import { useState } from 'react'

// Falls back to `children` if the file is missing, so assets can be dropped in later.
export default function Img({ src, alt = '', className, children = null }) {
  const [failed, setFailed] = useState(null)
  if (!src || failed === src) return children
  return <img className={className} src={`${import.meta.env.BASE_URL}${src}`} alt={alt} onError={() => setFailed(src)} />
}
