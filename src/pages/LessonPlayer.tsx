import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useLesson, useLessons, useUserProgress } from '@/hooks/useFirestore'

export default function LessonPlayer() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const { lesson, loading, error } = useLesson(lessonId ?? null)
  const { lessons } = useLessons(lesson?.moduleId ?? null)
  const { progress, markLessonComplete, setLastAccessedLesson } = useUserProgress()
  const [markedComplete, setMarkedComplete] = useState(false)

  const isCompleted = lessonId ? progress.completedLessons.includes(lessonId) : false
  const showCompleteButton = !isCompleted && !markedComplete

  useEffect(() => {
    if (lessonId) {
      setLastAccessedLesson(lessonId)
    }
  }, [lessonId, setLastAccessedLesson])

  const currentIndex = lessons.findIndex((l) => l.id === lessonId)
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null
  const nextLesson =
    currentIndex >= 0 && currentIndex < lessons.length - 1
      ? lessons[currentIndex + 1]
      : null

  const handleMarkComplete = async () => {
    if (!lessonId) return
    await markLessonComplete(lessonId)
    setMarkedComplete(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  if (error || !lesson) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
        {error || 'Lesson not found'}
        <Link to="/" className="block mt-2 text-indigo-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="text-sm text-slate-600 hover:text-slate-800"
        >
          ← Back to Dashboard
        </Link>
        {lesson.moduleId && (
          <Link
            to={`/quiz/${lesson.moduleId}`}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Take Quiz
          </Link>
        )}
      </div>

      <h1 className="text-2xl font-bold text-slate-800">{lesson.title}</h1>

      <div className="rounded-xl bg-slate-900 overflow-hidden">
        {lesson.type === 'video' && (
          <video
            src={lesson.mediaUrl}
            controls
            className="w-full aspect-video"
            playsInline
          >
            Your browser does not support the video tag.
          </video>
        )}
        {lesson.type === 'pdf' && (
          <div className="aspect-[4/3] bg-slate-800 flex items-center justify-center p-8">
            <div className="text-center">
              <a
                href={lesson.mediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-slate-800 font-medium rounded-lg hover:bg-slate-100 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                View / Download PDF
              </a>
              <p className="text-slate-400 text-sm mt-2">
                Opens in a new tab
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between pt-4 border-t border-slate-200">
        <div className="flex gap-3">
          {prevLesson && (
            <Link
              to={`/lesson/${prevLesson.id}`}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              ← Previous
            </Link>
          )}
          {nextLesson && (
            <Link
              to={`/lesson/${nextLesson.id}`}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Next →
            </Link>
          )}
        </div>

        <div>
          {(isCompleted || markedComplete) ? (
            <span className="inline-flex items-center gap-2 text-green-600 font-medium">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              Completed
            </span>
          ) : (
            showCompleteButton && (
              <button
                onClick={handleMarkComplete}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
              >
                Mark as Completed
              </button>
            )
          )}
        </div>
      </div>

      {!nextLesson && !prevLesson && lessons.length > 1 && (
        <Link
          to="/"
          className="block text-center text-indigo-600 hover:text-indigo-700 font-medium"
        >
          Back to Dashboard
        </Link>
      )}
    </div>
  )
}
