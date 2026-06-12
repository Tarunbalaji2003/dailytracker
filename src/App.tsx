import { Routes, Route } from 'react-router-dom'
import { BottomNav } from '@/components/layout/bottom-nav'
import TodayPage from '@/pages/today'
import ProjectsPage from '@/pages/projects'
import LearningPage from '@/pages/learning'
import MoneyPage from '@/pages/money'
import LibraryPage from '@/pages/library'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<TodayPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/learning" element={<LearningPage />} />
        <Route path="/money" element={<MoneyPage />} />
        <Route path="/library" element={<LibraryPage />} />
      </Routes>
      <BottomNav />
    </>
  )
}
