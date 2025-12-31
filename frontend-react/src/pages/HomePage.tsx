import { useEffect, useState } from 'react'
import axios from 'axios'
import ArticleCard from '../components/ArticleCard'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

interface Article {
  id: number
  title: string
  author: string | null
  publishDate: string | null
  content: string
  isUpdated: boolean
}

export default function HomePage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchArticles()
  }, [])

  const fetchArticles = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/articles`)
      setArticles(response.data)
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch articles')
      console.error('Error fetching articles:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} />

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {articles.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            No articles yet
          </h2>
          <p className="text-gray-600 mb-6">
            Run the scraper to fetch articles from BeyondChats blog
          </p>
          <code className="bg-gray-100 px-4 py-2 rounded text-sm">
            cd backend-nodejs && npm run scrape
          </code>
        </div>
      ) : (
        <>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            All Articles ({articles.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}
