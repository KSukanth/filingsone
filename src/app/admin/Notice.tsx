/** Status banner driven by ?saved / ?deleted / ?error query parameters. */
export function Notice({ params }: { params: { saved?: string; deleted?: string; error?: string } }) {
  if (params.error) return <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{params.error}</p>;
  if (params.saved) return <p role="status" className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">Saved. Changes appear on the website within a few seconds.</p>;
  if (params.deleted) return <p role="status" className="mb-6 rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-navy-900">Deleted.</p>;
  return null;
}
