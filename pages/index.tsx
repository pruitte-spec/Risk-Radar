import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-3xl w-full bg-white rounded shadow p-8">
        <h1 className="text-3xl font-semibold mb-4">Risk Radar</h1>
        <p className="text-gray-700 mb-6">
          Upload a project charter / scope document and auto-generate a risk register (probability, impact, mitigation).
        </p>
        <div className="flex gap-4">
          <Link href="/register">
            <a className="px-4 py-2 bg-indigo-600 text-white rounded">Create a new risk register</a>
          </Link>
          <a
            href="/sample-charter.txt"
            className="px-4 py-2 border border-indigo-600 text-indigo-600 rounded"
            download
          >
            Download sample charter
          </a>
        </div>
      </div>
    </div>
  );
}
