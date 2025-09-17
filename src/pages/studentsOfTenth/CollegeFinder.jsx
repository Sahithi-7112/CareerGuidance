import { useState, useEffect } from 'react'
import fallbackColleges from '../../data/colleges.json'

export default function CollegeFinder({ selectedStream, onBack }) {
  const [pincode, setPincode] = useState('')
  const [collegesData, setCollegesData] = useState(fallbackColleges)
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  useEffect(() => {
    // Try to fetch CSV from /colleges.csv; if not found, keep JSON fallback
    const loadCsv = async () => {
      try {
        const res = await fetch('/colleges.csv', { cache: 'no-store' })
        if (!res.ok) return
        const text = await res.text()
        const rows = text.split(/\r?\n/).filter(Boolean)
        if (rows.length < 2) return
        const header = rows[0]
          .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
          .map(h => h.trim().replace(/^"|"$/g, ''))
        const idxName = header.findIndex(h => h.toLowerCase().includes('college name'))
        const idxArea = header.findIndex(h => h.toLowerCase().includes('area'))
        const idxCity = header.findIndex(h => h.toLowerCase().includes('city'))
        const idxPin = header.findIndex(h => h.toLowerCase().includes('pincode'))
        const idxStream = header.findIndex(h => h.toLowerCase().includes('stream'))
        const parsed = rows.slice(1).map(line => {
          const cols = line
            .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
            .map(s => s.trim().replace(/^"|"$/g, ''))
          return {
            name: cols[idxName] || '',
            area: cols[idxArea] || cols[idxCity] || '',
            pincode: (cols[idxPin] || '').padStart(6, '0'),
            streams: [(cols[idxStream] || '').toLowerCase().includes('voc') ? 'Vocational' : 'General']
          }
        }).filter(x => x.name && x.pincode)
        if (parsed.length) setCollegesData(parsed)
      } catch {}
    }
    loadCsv()
  }, [])

  const getStreamCategory = (stream) => {
    const general = ['MPC', 'BiPC', 'CEC', 'MEC', 'HEC']
    const vocational = ['ITI', 'Diploma', 'Vocational']
    if (general.includes(stream)) return 'General'
    if (vocational.includes(stream)) return 'Vocational'
    return null
  }

  const searchColleges = () => {
    const pin = pincode.trim()
    if (!pin || pin.length < 6) return

    setLoading(true)

    setTimeout(() => {
      const category = getStreamCategory(selectedStream)
      const target = Number(pin)
      const withDistance = collegesData
        .map(college => {
          const cp = Number(college.pincode)
          return { ...college, _dist: Number.isFinite(cp) ? Math.abs(cp - target) : Number.POSITIVE_INFINITY }
        })
        .filter(c => (category ? (c.streams || []).includes(category) : true))
        .sort((a, b) => a._dist - b._dist)
      setColleges(withDistance)
      setLoading(false)
    }, 400)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setHasSearched(true)
    searchColleges()
  }

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <button onClick={onBack} style={{ padding: '8px 12px' }}>
          ← Back
        </button>
        <h3>Find Colleges for {selectedStream}</h3>
      </div>

      <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <label style={{ fontWeight: 'bold' }}>Enter Pincode:</label>
          <input
            type="text"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="e.g., 500001"
            style={{
              padding: '8px 12px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              width: '150px'
            }}
          />
          <button 
            type="submit" 
            disabled={loading || pincode.trim().length < 6}
            style={{
              padding: '8px 16px',
              background: '#646cff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {colleges.length > 0 && (
        <div>
          <h4>Nearby colleges (sorted by proximity):</h4>
          <div style={{ marginTop: 12 }}>
            {colleges.map((college, idx) => (
              <div 
                key={idx}
                style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '16px',
                  marginBottom: '12px',
                  background: '#f9f9f9'
                }}
              >
                <h5 style={{ margin: '0 0 8px 0', color: '#333' }}>{college.name}</h5>
                <p style={{ margin: '4px 0', color: '#666' }}>
                  <strong>Area:</strong> {college.area}
                </p>
                <p style={{ margin: '4px 0', color: '#666' }}>
                  <strong>Pincode:</strong> {college.pincode}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasSearched && colleges.length === 0 && !loading && (
        <div style={{ color: '#666', fontStyle: 'italic' }}>
          No nearby colleges found for {selectedStream} around pincode {pincode}
        </div>
      )}
    </div>
  )
}
