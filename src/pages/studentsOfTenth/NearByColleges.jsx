export default function NearByColleges() {
  const downloadFromLocalStorage = (key, filename) => {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return
      const blob = new Blob([raw], { type: 'application/json' })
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

  const hasRaw = typeof window !== 'undefined' && !!localStorage.getItem('tenthQuizResult')

  return (
    <div>
      <h1>Nearby Colleges</h1>
      <p>Thanks for completing the quiz. Here are nearby colleges for 10th students.</p>
      <ul>
        <li>Example Junior College A</li>
        <li>Example Junior College B</li>
        <li>Example Junior College C</li>
      </ul>

      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <button disabled={!hasRaw} onClick={() => downloadFromLocalStorage('tenthQuizResult', 'tenth_quiz_result.json')}>Download Raw Result</button>
      </div>
    </div>
  )
}

