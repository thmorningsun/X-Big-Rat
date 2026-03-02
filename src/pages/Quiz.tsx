import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuizQuestions, useModules } from '@/hooks/useFirestore'

export default function Quiz() {
  const { moduleId } = useParams<{ moduleId: string }>()
  const { questions, loading, error } = useQuizQuestions(moduleId ?? null)
  const { modules } = useModules()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)

  const module = modules.find((m) => m.id === moduleId)
  const question = questions[currentIndex]
  const totalQuestions = questions.length
  const isLastQuestion = currentIndex === totalQuestions - 1

  const handleSelectOption = (optionIndex: number) => {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))
  }

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1)
    }
  }

  const handleSubmit = () => {
    setSubmitted(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
        {error}
        <Link to="/" className="block mt-2 text-indigo-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="rounded-xl bg-slate-100 border border-slate-200 p-8 text-center text-slate-600">
        No quiz questions for this module yet.
        <Link to="/" className="block mt-2 text-indigo-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  if (submitted) {
    const correct = questions.filter(
      (q) => answers[q.id] === q.correctAnswerIndex
    ).length
    const incorrect = totalQuestions - correct
    const percentage = Math.round((correct / totalQuestions) * 100)

    return (
      <div className="space-y-6">
        <Link to="/" className="text-sm text-slate-600 hover:text-slate-800">
          ← Back to Dashboard
        </Link>

        <div className="rounded-xl bg-white border border-slate-200 shadow-sm p-8 text-center">
          <h2 className="text-2xl font-bold text-slate-800">Quiz Results</h2>
          <p className="text-slate-600 mt-2">{module?.title}</p>

          <div className="mt-8 grid grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="rounded-lg bg-green-50 border border-green-200 p-4">
              <span className="text-3xl font-bold text-green-700">{correct}</span>
              <p className="text-sm text-green-600 mt-1">Correct</p>
            </div>
            <div className="rounded-lg bg-red-50 border border-red-200 p-4">
              <span className="text-3xl font-bold text-red-700">{incorrect}</span>
              <p className="text-sm text-red-600 mt-1">Incorrect</p>
            </div>
          </div>

          <p className="mt-6 text-lg font-semibold text-slate-700">
            Score: {percentage}%
          </p>

          <Link
            to="/"
            className="mt-6 inline-block px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/" className="text-sm text-slate-600 hover:text-slate-800">
          ← Back to Dashboard
        </Link>
        <span className="text-sm text-slate-500">
          Question {currentIndex + 1} of {totalQuestions}
        </span>
      </div>

      <h1 className="text-xl font-bold text-slate-800">
        {module?.title} – Quiz
      </h1>

      <div className="rounded-xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
        <h2 className="text-lg font-medium text-slate-800 mb-6">
          {question.question}
        </h2>

        <div className="space-y-3">
          {question.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectOption(idx)}
              className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-colors ${
                answers[question.id] === idx
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                  : 'border-slate-200 hover:border-slate-300 text-slate-700'
              }`}
            >
              <span className="font-medium mr-2">
                {String.fromCharCode(65 + idx)}.
              </span>
              {option}
            </button>
          ))}
        </div>

        <div className="mt-8 flex justify-between">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          {isLastQuestion ? (
            <button
              onClick={handleSubmit}
              className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Submit
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
