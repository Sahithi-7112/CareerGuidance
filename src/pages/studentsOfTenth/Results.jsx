import { useEffect, useState } from 'react'

export default function Results({ onContinue }) {
  const [encoded, setEncoded] = useState(null)
  const [raw, setRaw] = useState(null)

  useEffect(() => {
    try {
      const encStr = typeof window !== 'undefined' ? localStorage.getItem('tenthQuizResultEncoded') : null
      const rawStr = typeof window !== 'undefined' ? localStorage.getItem('tenthQuizResult') : null
      if (encStr) setEncoded(JSON.parse(encStr))
      if (rawStr) setRaw(JSON.parse(rawStr))
    } catch {}
  }, [])

  const download = (obj, filename) => {
    try {
      const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {}
  }

  return (
    <div>
      <h1>Results</h1>
      <p>Here is your encoded result for the AI model.</p>

      <div style={{ marginTop: 16 }}>
        <pre style={{ background: '#111', color: '#eee', padding: 16, borderRadius: 8, overflowX: 'auto' }}>
{encoded ? JSON.stringify(encoded, null, 2) : 'No encoded result found. Please finish the quiz to generate it.'}
        </pre>
      </div>

      <div style={{ marginTop: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button disabled={!raw} onClick={() => download(raw, 'tenth_quiz_result.json')}>Download Raw</button>
        <button disabled={!encoded} onClick={() => download(encoded, 'encoded_tenth_quiz_result.json')}>Download Encoded</button>
        <button onClick={onContinue}>Continue to Nearby Colleges</button>
      </div>
    </div>
  )
}
