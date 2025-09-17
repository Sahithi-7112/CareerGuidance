import { useEffect, useState } from 'react'
import CollegeFinder from './CollegeFinder.jsx'

export default function SuggestedStreams() {
  const [prediction, setPrediction] = useState(null)
  const [selectedStream, setSelectedStream] = useState(null)

  useEffect(() => {
    try {
      const str = localStorage.getItem('tenthPrediction')
      if (str) setPrediction(JSON.parse(str))
    } catch {}
  }, [])

  if (!prediction) {
    return (
      <div>
        <h2>Suggested Streams</h2>
        <p>No prediction found. Finish the quiz to generate suggestions.</p>
      </div>
    )
  }

  const { prediction: primary, top3 = [] } = prediction

  if (selectedStream) {
    return (
      <div>
        <h2>Suggested Streams</h2>
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 18, fontWeight: 'bold' }}>Selected: {selectedStream}</div>
        </div>
        <CollegeFinder selectedStream={selectedStream} onBack={() => setSelectedStream(null)} />
      </div>
    )
  }

  return (
    <div>
      <h2>Suggested Streams</h2>
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 18, fontWeight: 'bold' }}>Primary Recommendation: {primary || 'N/A'}</div>
      </div>
      <div style={{ marginTop: 12 }}>
        <div style={{ fontWeight: 'bold' }}>Top 3 Suggestions</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
          {top3.map((t, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedStream(t.label)}
              style={{
                padding: '12px 16px',
                border: '1px solid #646cff',
                borderRadius: '8px',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              {t.label} {typeof t.prob === 'number' ? `(${(t.prob * 100).toFixed(1)}%)` : ''}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}


