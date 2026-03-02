import { Link } from 'react-router-dom'
import { useModules, useAllLessons, useUserProgress } from '@/hooks/useFirestore'
import type { Lesson } from '@/types'

function getNextLesson(
  lessons: Lesson[],
  completedIds: string[]
): Lesson | null {
  for (const lesson of lessons) {
    if (!completedIds.includes(lesson.id)) return lesson
  }
  return null
}

function getModuleProgress(
  moduleLessons: Lesson[],
  completedIds: string[]
): { completed: number; total: number; percentage: number } {
  const total = moduleLessons.length
  const completed = moduleLessons.filter((l) => completedIds.includes(l.id)).length
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0
  return { completed, total, percentage }
}

export default function Dashboard() {
  const { modules, loading: modulesLoading, error: modulesError } = useModules()
  const { lessons, loading: lessonsLoading } = useAllLessons()
  const { progress, loading: progressLoading } = useUserProgress()

  const isLoading = modulesLoading || lessonsLoading || progressLoading
  const completedIds = progress.completedLessons
  const nextLesson = getNextLesson(lessons, completedIds)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  if (modulesError) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
        {modulesError}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-600 mt-1">Your learning progress at a glance</p>
      </div>

      {nextLesson && (
        <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-6">
          <h2 className="text-sm font-semibold text-indigo-800 uppercase tracking-wide">
            Continue Studying
          </h2>
          <Link
            to={`/lesson/${nextLesson.id}`}
            className="mt-2 block group"
          >
            <span className="text-lg font-semibold text-indigo-900 group-hover:text-indigo-700">
              {nextLesson.title}
            </span>
            <span className="block text-sm text-indigo-600 mt-1">
              {nextLesson.type === 'video' ? 'Video lesson' : 'PDF material'}
            </span>
          </Link>
          <Link
            to={`/lesson/${nextLesson.id}`}
            className="mt-4 inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Continue
          </Link>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Modules</h2>
        <div className="space-y-4">
          {modules.map((module) => {
            const moduleLessons = lessons.filter((l) => l.moduleId === module.id)
            const { completed, total, percentage } = getModuleProgress(
              moduleLessons,
              completedIds
            )
            const hasQuiz = true

            return (
              <div
                key={module.id}
                className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <h3 className="font-semibold text-slate-800">{module.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{module.description}</p>

                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">
                          {completed}/{total} lessons completed
                        </span>
                        <span className="font-medium text-slate-700">
                          {percentage}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-3">
                    {moduleLessons.length > 0 && (
                      <Link
                        to={`/lesson/${
                          moduleLessons.find((l) => !completedIds.includes(l.id))
                            ?.id ?? moduleLessons[0].id
                        }`}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        {completed === total ? 'Review lessons' : 'Continue lessons'}
                      </Link>
                    )}
                    {hasQuiz && (
                      <Link
                        to={`/quiz/${module.id}`}
                        className="text-sm font-medium text-slate-600 hover:text-slate-800"
                      >
                        Take quiz
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {modules.length === 0 && (
        <div className="rounded-xl bg-slate-100 border border-slate-200 p-8 text-center text-slate-600">
          No modules yet. Add modules to Firestore to get started.
        </div>
      )}
    </div>
  )
}
