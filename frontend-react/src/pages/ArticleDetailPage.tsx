import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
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
  sourceUrl: string
  references: string | null
  originalArticle?: Article
  updatedVersions?: Article[]
}

export default function ArticleDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      fetchArticle(id)
    }
  }, [id])

  const fetchArticle = async (articleId: string) => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/articles/${articleId}`)
      setArticle(response.data)
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch article')
      console.error('Error fetching article:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} />
  if (!article) return <ErrorMessage message="Article not found" />

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate('/')}
        className="mb-6 text-blue-600 hover:text-blue-800 font-medium"
      >
        ← Back to all articles
      </button>

      <article className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {article.title}
        </h1>

        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-6">
          {article.author && <span>By {article.author}</span>}
          {article.publishDate && (
            <span>{new Date(article.publishDate).toLocaleDateString()}</span>
          )}
          {article.isUpdated && (
            <span className="bg-green-100 text-green-800 font-semibold px-2.5 py-0.5 rounded">
              AI Enhanced
            </span>
          )}
        </div>

        <div className="prose max-w-none mb-6">
          <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
            {article.content}
          </div>
        </div>

        {article.sourceUrl && (
          <div className="border-t pt-4 mt-6">
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800"
            >
              View Original Source →
            </a>
          </div>
        )}

        {article.references && (
          <div className="border-t pt-4 mt-6">
            <h3 className="text-lg font-semibold mb-2">References</h3>
            <div className="text-sm text-gray-700">
              {JSON.parse(article.references).map((ref: any, idx: number) => (
                <div key={idx} className="mb-2">
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {ref.title}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {article.originalArticle && (
          <div className="border-t pt-4 mt-6">
            <h3 className="text-lg font-semibold mb-2">Original Version</h3>
            <button
              onClick={() => navigate(`/article/${article.originalArticle!.id}`)}
              className="text-blue-600 hover:text-blue-800"
            >
              View Original Article →
            </button>
          </div>
        )}

        {article.updatedVersions && article.updatedVersions.length > 0 && (
          <div className="border-t pt-4 mt-6">
            <h3 className="text-lg font-semibold mb-2">AI Enhanced Version</h3>
            {article.updatedVersions.map((version) => (
              <button
                key={version.id}
                onClick={() => navigate(`/article/${version.id}`)}
                className="text-blue-600 hover:text-blue-800 block mb-2"
              >
                {version.title} →
              </button>
            ))}
          </div>
        )}
      </article>
    </main>
  )
}
