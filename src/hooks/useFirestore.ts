import { useState, useEffect } from 'react'
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  query,
  where,
  orderBy,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Module, Lesson, QuizQuestion, UserProgress } from '@/types'

const USER_PROGRESS_DOC_ID = 'single-user'

export function useModules() {
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchModules() {
      try {
        const snapshot = await getDocs(collection(db, 'modules'))
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Module[]
        setModules(data.sort((a, b) => a.title.localeCompare(b.title)))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch modules')
      } finally {
        setLoading(false)
      }
    }
    fetchModules()
  }, [])

  return { modules, loading, error }
}

export function useLessons(moduleId: string | null) {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!moduleId) {
      setLessons([])
      setLoading(false)
      return
    }

    async function fetchLessons() {
      try {
        const q = query(
          collection(db, 'lessons'),
          where('moduleId', '==', moduleId),
          orderBy('orderIndex', 'asc')
        )
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Lesson[]
        setLessons(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch lessons')
      } finally {
        setLoading(false)
      }
    }
    fetchLessons()
  }, [moduleId])

  return { lessons, loading, error }
}

export function useAllLessons() {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchLessons() {
      try {
        const q = query(collection(db, 'lessons'), orderBy('orderIndex', 'asc'))
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Lesson[]
        setLessons(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch lessons')
      } finally {
        setLoading(false)
      }
    }
    fetchLessons()
  }, [])

  return { lessons, loading, error }
}

export function useLesson(lessonId: string | null) {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!lessonId) {
      setLesson(null)
      setLoading(false)
      return
    }

    const id = lessonId
    async function fetchLesson() {
      try {
        const docRef = doc(db, 'lessons', id)
        const docSnap = await getDoc(docRef)
        if (docSnap.exists()) {
          setLesson({ id: docSnap.id, ...docSnap.data() } as Lesson)
        } else {
          setLesson(null)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch lesson')
      } finally {
        setLoading(false)
      }
    }
    fetchLesson()
  }, [lessonId])

  return { lesson, loading, error }
}

export function useQuizQuestions(moduleId: string | null) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!moduleId) {
      setQuestions([])
      setLoading(false)
      return
    }

    async function fetchQuestions() {
      try {
        const q = query(
          collection(db, 'quizzes'),
          where('moduleId', '==', moduleId)
        )
        const snapshot = await getDocs(q)
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as QuizQuestion[]
        setQuestions(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch quiz')
      } finally {
        setLoading(false)
      }
    }
    fetchQuestions()
  }, [moduleId])

  return { questions, loading, error }
}

export function useUserProgress() {
  const [progress, setProgress] = useState<UserProgress>({
    completedLessons: [],
    lastAccessedLesson: null,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchProgress() {
      try {
        const docRef = doc(db, 'userProgress', USER_PROGRESS_DOC_ID)
        const docSnap = await getDoc(docRef)
        if (docSnap.exists()) {
          setProgress(docSnap.data() as UserProgress)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch progress')
      } finally {
        setLoading(false)
      }
    }
    fetchProgress()
  }, [])

  const updateProgress = async (updates: Partial<UserProgress>) => {
    try {
      const docRef = doc(db, 'userProgress', USER_PROGRESS_DOC_ID)
      const current = { ...progress, ...updates }
      await setDoc(docRef, current)
      setProgress(current)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update progress')
    }
  }

  const markLessonComplete = async (lessonId: string) => {
    if (progress.completedLessons.includes(lessonId)) return
    await updateProgress({
      completedLessons: [...progress.completedLessons, lessonId],
      lastAccessedLesson: lessonId,
    })
  }

  const setLastAccessedLesson = async (lessonId: string) => {
    await updateProgress({ lastAccessedLesson: lessonId })
  }

  return {
    progress,
    loading,
    error,
    markLessonComplete,
    setLastAccessedLesson,
    updateProgress,
  }
}
