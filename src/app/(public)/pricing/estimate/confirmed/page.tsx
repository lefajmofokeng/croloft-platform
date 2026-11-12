export default async function CombinedQuoteConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>
}) {
  const { ref } = await searchParams

  return (
    <div className="mx-auto max-w-md p-8 text-center">
      <h1 className="mb-2 text-2xl font-bold">Quote Generated</h1>
      <p className="mb-6 text-gray-500">Reference: {ref}</p>
      <a href="/pricing" className="text-blue-600 hover:underline">Back to Pricing</a>
    </div>
  )
}