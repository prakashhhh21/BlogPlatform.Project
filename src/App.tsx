import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { AuthPage } from '@/pages/AuthPage'
import { BlogFeedPage } from '@/pages/BlogFeedPage'
import { PostDetailPage } from '@/pages/PostDetailPage'
import { PostEditorPage } from '@/pages/PostEditorPage'
import { Spinner } from '@/components/ui/Spinner'
import { useAuth } from '@/context/auth-context'

export default function App() {
  const { loading } = useAuth()

  return (
    <Layout>
      {loading ? (
        <Spinner label="Starting up" />
      ) : (
        <Routes>
          <Route path="/" element={<BlogFeedPage />} />
          <Route path="/post/:id" element={<PostDetailPage />} />
          <Route path="/editor" element={<PostEditorPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </Layout>
  )
}
