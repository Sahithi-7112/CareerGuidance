import { useMemo, useState } from 'react'

export default function Welcome({ selectedGrade, onSelectGrade, onStartQuiz, onViewTwelfth }) {
  const [marks, setMarks] = useState({ maths: '', physics: '', chemistry: '', biology: '', social: '' })

  const updateMark = (key, value) => {
    setMarks(prev => ({ ...prev, [key]: value }))
  }

  const { isValid, errors } = useMemo(() => {
    const errs = {}
    const fields = [
      ['maths', 'Maths'],
      ['physics', 'Physics'],
      ['chemistry', 'Chemistry'],
      ['biology', 'Biology'],
      ['social', 'Social']
    ]
    for (const [key, label] of fields) {
      const raw = marks[key]
      if (raw === '' || raw === null || raw === undefined) {
        errs[key] = `${label} is required`
        continue
      }
      const num = Number(raw)
      if (Number.isNaN(num)) {
        errs[key] = `${label} must be a number`
        continue
      }
      if (num < 0 || num > 100) {
        errs[key] = `${label} must be between 0 and 100`
      }
    }
    return { isValid: Object.keys(errs).length === 0, errors: errs }
  }, [marks])

  const startQuizIfValid = () => {
    if (!isValid) return
    const normalized = {
      maths: Number(marks.maths),
      physics: Number(marks.physics),
      chemistry: Number(marks.chemistry),
      biology: Number(marks.biology),
      social: Number(marks.social)
    }
    onStartQuiz(normalized)
  }

  return (
    <div>
      <h1>Welcome</h1>
      <p>Please choose your current class:</p>
      <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
        <button
          onClick={() => onSelectGrade('10th')}
          style={{
            borderColor: selectedGrade === '10th' ? '#646cff' : 'transparent'
          }}
        >
          10th
        </button>
        <button
          onClick={() => onSelectGrade('12th')}
          style={{
            borderColor: selectedGrade === '12th' ? '#646cff' : 'transparent'
          }}
        >
          12th
        </button>
      </div>

      {selectedGrade === '10th' && (
        <div style={{ marginTop: 24 }}>
          <h3>Enter your 10th class marks (0 - 100)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxWidth: 600 }}>
            <div>
              <label>Maths</label>
              <input
                type="number"
                min={0}
                max={100}
                value={marks.maths}
                onChange={(e) => updateMark('maths', e.target.value)}
                style={{ display: 'block', padding: 8, width: '100%' }}
              />
              {errors.maths && <small style={{ color: 'tomato' }}>{errors.maths}</small>}
            </div>
            <div>
              <label>Physics</label>
              <input
                type="number"
                min={0}
                max={100}
                value={marks.physics}
                onChange={(e) => updateMark('physics', e.target.value)}
                style={{ display: 'block', padding: 8, width: '100%' }}
              />
              {errors.physics && <small style={{ color: 'tomato' }}>{errors.physics}</small>}
            </div>
            <div>
              <label>Chemistry</label>
              <input
                type="number"
                min={0}
                max={100}
                value={marks.chemistry}
                onChange={(e) => updateMark('chemistry', e.target.value)}
                style={{ display: 'block', padding: 8, width: '100%' }}
              />
              {errors.chemistry && <small style={{ color: 'tomato' }}>{errors.chemistry}</small>}
            </div>
            <div>
              <label>Biology</label>
              <input
                type="number"
                min={0}
                max={100}
                value={marks.biology}
                onChange={(e) => updateMark('biology', e.target.value)}
                style={{ display: 'block', padding: 8, width: '100%' }}
              />
              {errors.biology && <small style={{ color: 'tomato' }}>{errors.biology}</small>}
            </div>
            <div>
              <label>Social</label>
              <input
                type="number"
                min={0}
                max={100}
                value={marks.social}
                onChange={(e) => updateMark('social', e.target.value)}
                style={{ display: 'block', padding: 8, width: '100%' }}
              />
              {errors.social && <small style={{ color: 'tomato' }}>{errors.social}</small>}
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <button disabled={!isValid} onClick={startQuizIfValid}>Start the Quiz</button>
          </div>
        </div>
      )}

      {selectedGrade === '12th' && (
        <div style={{ marginTop: 24 }}>
          <button onClick={onViewTwelfth}>View Courses & Careers (Charts)</button>
        </div>
      )}
    </div>
  )
}

