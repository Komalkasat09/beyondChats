import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <Link to="/">
          <h1 className="text-3xl font-bold text-gray-900">
            BeyondChats Articles
          </h1>
        </Link>
      </div>
    </header>
  )
}
