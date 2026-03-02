export interface Module {
  id: string
  title: string
  description: string
  totalLessons: number
}

export interface Lesson {
  id: string
  moduleId: string
  title: string
  type: 'video' | 'pdf'
  mediaUrl: string
  orderIndex: number
}

export interface QuizQuestion {
  id: string
  moduleId: string
  question: string
  options: string[]
  correctAnswerIndex: number
}

export interface UserProgress {
  completedLessons: string[]
  lastAccessedLesson: string | null
}
