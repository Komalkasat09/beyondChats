export default function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
        <h2 className="text-red-800 font-semibold text-lg mb-2">Error</h2>
        <p className="text-red-700">{message}</p>
      </div>
    </div>
  )
}
