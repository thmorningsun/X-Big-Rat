import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import LessonPlayer from './pages/LessonPlayer'
import Quiz from './pages/Quiz'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/lesson/:lessonId" element={<LessonPlayer />} />
        <Route path="/quiz/:moduleId" element={<Quiz />} />
      </Routes>
    </Layout>
  )
}

export default App
