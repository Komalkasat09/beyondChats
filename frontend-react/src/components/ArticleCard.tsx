import { Link } from 'react-router-dom'

interface Article {
  id: number
  title: string
  author: string | null
  publishDate: string | null
  content: string
  isUpdated: boolean
}

export default function ArticleCard({ article }: { article: Article }) {
  return (
    <Link to={`/article/${article.id}`}>
      <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
        <h2 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
          {article.title}
        </h2>
        {article.author && (
          <p className="text-sm text-gray-600 mb-2">By {article.author}</p>
        )}
        {article.publishDate && (
          <p className="text-sm text-gray-500 mb-3">
            {new Date(article.publishDate).toLocaleDateString()}
          </p>
        )}
        <p className="text-gray-700 line-clamp-3 mb-4">
          {article.content.substring(0, 150)}...
        </p>
        {article.isUpdated && (
          <span className="inline-block bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded">
            AI Enhanced
          </span>
        )}
      </div>
    </Link>
  )
}
