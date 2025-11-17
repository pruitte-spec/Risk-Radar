import { useState } from "react";
import RiskTable, { Risk } from "../components/RiskTable";

export default function RegisterPage() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const txt = await f.text();
    setText(txt);
  }

  async function submit() {
    setError(null);
    if (!text.trim()) {
      setError("Please paste or upload a project charter or scope text.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/extract-risks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || "API error");
      }
      const data = await res.json();
      setRisks(data.risks || []);
    } catch (err: any) {
      setError(err?.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded shadow p-6 mb-6">
          <h2 className="text-2xl font-medium mb-2">Upload or paste a project charter</h2>
          <div className="flex gap-4 mb-4">
            <input type="file" accept=".txt,.md,.docx" onChange={handleFile} />
            <button
              onClick={() => {
                fetch("/sample-charter.txt")
                  .then((r) => r.text())
                  .then((t) => setText(t));
              }}
              className="px-3 py-1 border rounded"
            >
              Use sample
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            className="w-full p-3 border rounded"
            placeholder="Paste charter or scope text here..."
          />
          {error && <div className="text-red-600 mt-2">{error}</div>}
          <div className="mt-4">
            <button
              onClick={submit}
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded"
            >
              {loading ? "Generating risks…" : "Generate risks"}
            </button>
          </div>
        </div>

        <div>
          <RiskTable initialRisks={risks} onChange={setRisks} />
        </div>
      </div>
    </div>
  );
}