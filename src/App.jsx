import { useState } from 'react'
import './App.css'

// Page components
import Welcome from './pages/Welcome.jsx'
import Quiz from './pages/studentsOfTenth/Quiz.jsx'
import NearByColleges from './pages/studentsOfTenth/NearByColleges.jsx'

function App() {
  const [step, setStep] = useState('welcome') // 'welcome' | 'quiz' | 'nearby'
  const [selectedGrade, setSelectedGrade] = useState(null) // '10th' | '12th' | null
  const [marks, setMarks] = useState(null)

  const handleSelectGrade = (grade) => {
    setSelectedGrade(grade)
  }

  const handleStartQuiz = (marksInput) => {
    setMarks(marksInput)
    setStep('quiz')
  }

  const handleQuizComplete = () => {
    setStep('nearby')
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      {step === 'welcome' && (
        <Welcome
          selectedGrade={selectedGrade}
          onSelectGrade={handleSelectGrade}
          onStartQuiz={handleStartQuiz}
        />
      )}

      {step === 'quiz' && (
        <Quiz marks={marks} onComplete={handleQuizComplete} />
      )}

      {step === 'nearby' && (
        <NearByColleges />
      )}
    </div>
  )
}

export default App
