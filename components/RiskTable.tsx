import { useMemo, useState } from "react";
import { downloadCSV, downloadPDF } from "../utils/export";

export type Risk = {
  id: string;
  title: string;
  category: string;
  probability: string; // e.g., High/Medium/Low or percentage
  impact: string;
  description?: string;
  mitigation?: string;
  sourceTextRef?: string;
};

export default function RiskTable({
  initialRisks,
  onChange
}: {
  initialRisks: Risk[];
  onChange?: (r: Risk[]) => void;
}) {
  const [risks, setRisks] = useState<Risk[]>(initialRisks || []);
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [search, setSearch] = useState<string>("");

  // keep parent in sync
  useMemo(() => {
    setRisks(initialRisks || []);
  }, [initialRisks]);

  function update(idx: number, patch: Partial<Risk>) {
    const next = risks.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    setRisks(next);
    onChange?.(next);
  }

  function remove(idx: number) {
    const next = risks.filter((_, i) => i !== idx);
    setRisks(next);
    onChange?.(next);
  }

  function addCustom() {
    const id = "r_" + Date.now();
    const next = [{ id, title: "New risk", category: "Uncategorized", probability: "Medium", impact: "Medium", description: "", mitigation: "" }, ...risks];
    setRisks(next);
    onChange?.(next);
  }

  const categories = Array.from(new Set(risks.map((r) => r.category).filter(Boolean)));
  const filtered = risks.filter((r) => {
    if (filterCategory !== "All" && r.category !== filterCategory) return false;
    if (search && !(`${r.title} ${r.description} ${r.mitigation}`.toLowerCase()).includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="bg-white rounded shadow p-4">
      <div className="flex items-center gap-3 mb-3">
        <button onClick={addCustom} className="px-3 py-1 bg-green-600 text-white rounded">Add custom risk</button>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="border rounded px-2 py-1">
          <option>All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="border rounded px-2 py-1" />
        <div className="ml-auto flex gap-2">
          <button onClick={() => downloadCSV(risks)} className="px-3 py-1 border rounded">Download CSV</button>
          <button onClick={() => downloadPDF(risks)} className="px-3 py-1 border rounded">Download PDF</button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="text-left">
              <th className="px-2 py-1">Title</th>
              <th className="px-2 py-1">Category</th>
              <th className="px-2 py-1">Probability</th>
              <th className="px-2 py-1">Impact</th>
              <th className="px-2 py-1">Mitigation</th>
              <th className="px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r.id} className="border-t">
                <td className="px-2 py-1">
                  <input value={r.title} onChange={(e) => update(i, { title: e.target.value })} className="w-full" />
                </td>
                <td className="px-2 py-1">
                  <input value={r.category} onChange={(e) => update(i, { category: e.target.value })} className="w-full" />
                </td>
                <td className="px-2 py-1">
                  <input value={r.probability} onChange={(e) => update(i, { probability: e.target.value })} className="w-full" />
                </td>
                <td className="px-2 py-1">
                  <input value={r.impact} onChange={(e) => update(i, { impact: e.target.value })} className="w-full" />
                </td>
                <td className="px-2 py-1">
                  <input value={r.mitigation} onChange={(e) => update(i, { mitigation: e.target.value })} className="w-full" />
                </td>
                <td className="px-2 py-1">
                  <button onClick={() => remove(i)} className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={6} className="p-4 text-center text-gray-500">No risks yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}