import { useMemo, useState } from 'react'
import questionsJson from '../../data/tenth_questions.json'

export default function Quiz({ marks, onComplete }) {
  const questions = useMemo(() => questionsJson.questions, [])

  const [answers, setAnswers] = useState({})
  const [currentIndex, setCurrentIndex] = useState(0)

  const current = questions[currentIndex]

  const setAnswer = (value) => {
    setAnswers(prev => ({ ...prev, [current.id]: value }))
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      const payload = { marks, answers }
      try {
        localStorage.setItem('tenthQuizResult', JSON.stringify(payload))
      } catch {}

      // Send to backend for prediction (if running)
      try {
        fetch('http://127.0.0.1:8000/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then((r) => r.json())
          .then((data) => {
            try { localStorage.setItem('tenthPrediction', JSON.stringify(data)) } catch {}
          })
          .catch(() => {})
      } catch {}
      
      // Only navigate; downloads happen from explicit buttons elsewhere
      onComplete && onComplete(payload)
    }
  }

  const renderInput = () => {
    if (!current) return null
    switch (current.type) {
      case 'scale': {
        const min = current.scale_min ?? 1
        const max = current.scale_max ?? 5
        const selected = answers[current.id]
        const options = Array.from({ length: max - min + 1 }, (_, i) => i + min)
        return (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {options.map((v) => (
              <button
                key={v}
                onClick={() => setAnswer(v)}
                style={{ borderColor: selected === v ? '#646cff' : 'transparent' }}
              >
                {v}
              </button>
            ))}
          </div>
        )
      }
      case 'mcq': {
        const selected = answers[current.id]
        return (
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {current.options?.map((opt) => (
              <button
                key={opt}
                onClick={() => setAnswer(opt)}
                style={{ borderColor: selected === opt ? '#646cff' : 'transparent' }}
              >
                {opt}
              </button>
            ))}
          </div>
        )
      }
      case 'numeric': {
        const value = answers[current.id] ?? ''
        const min = current.min ?? 0
        const max = current.max ?? 100
        return (
          <input
            type="number"
            min={min}
            max={max}
            value={value}
            onChange={(e) => {
              const v = e.target.value === '' ? '' : Number(e.target.value)
              setAnswer(v)
            }}
            style={{ padding: 8, width: 200 }}
            placeholder={`Enter a number (${min}-${max})`}
          />
        )
      }
      case 'yesno_maybe': {
        const options = current.options ?? ['Yes', 'No', 'Maybe']
        const selected = answers[current.id]
        return (
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {options.map((opt) => (
              <button
                key={opt}
                onClick={() => setAnswer(opt)}
                style={{ borderColor: selected === opt ? '#646cff' : 'transparent' }}
              >
                {opt}
              </button>
            ))}
          </div>
        )
      }
      default:
        return null
    }
  }

  const canProceed = useMemo(() => {
    if (!current) return false
    const value = answers[current.id]
    if (current.type === 'numeric') {
      if (value === '' || value === undefined || value === null || Number.isNaN(value)) return false
      const min = current.min ?? -Infinity
      const max = current.max ?? Infinity
      return typeof value === 'number' && value >= min && value <= max
    }
    return value !== undefined && value !== null && value !== ''
  }, [answers, current])

  return (
    <div>
      <h1>Quiz</h1>
      <p>Question {currentIndex + 1} of {questions.length}</p>
      {current?.section && (
        <div style={{ marginTop: 8, color: '#888' }}>{current.section}</div>
      )}

      <div style={{ marginTop: 16 }}>
        <div style={{ fontWeight: 'bold', marginBottom: 12 }}>{current?.question}</div>
        {renderInput()}
      </div>

      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <button
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
        >
          Back
        </button>
        <button disabled={!canProceed} onClick={handleNext}>
          {currentIndex < questions.length - 1 ? 'Next' : 'Finish'}
        </button>
      </div>
    </div>
  )
}
