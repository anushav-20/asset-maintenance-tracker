import React, { useEffect, useState } from "react";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:4001/api" });

interface WorklistItem {
  asset_id: number;
  asset_name: string;
  priority: "critical" | "high" | "medium" | "low";
  score: number;
  reasons: string[];
}

interface Asset {
  id: number;
  asset_tag: string;
  name: string;
  category: string;
  status: string;
}

export default function App() {
  const [worklist, setWorklist] = useState<WorklistItem[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [search, setSearch] = useState("");

  const loadWorklist = async () => {
    const res = await api.get("/maintenance/priority-worklist");
    setWorklist(res.data);
  };

  const loadAssets = async () => {
    const res = await api.get("/assets", { params: search ? { search } : {} });
    setAssets(res.data);
  };

  useEffect(() => { loadWorklist(); }, []);
  useEffect(() => { loadAssets(); }, [search]);

  const priorityColor: Record<string, string> = {
    critical: "#ef4444", high: "#f97316", medium: "#f59e0b", low: "#10b981",
  };

  return (
    <div className="app">
      <header>
        <h1>Engineering Asset and Maintenance Tracker</h1>
      </header>

      <section>
        <h2>Maintenance Priority Worklist</h2>
        <div className="worklist">
          {worklist.map((item) => (
            <div key={item.asset_id} className="worklist-item" style={{ borderLeftColor: priorityColor[item.priority] }}>
              <div className="worklist-header">
                <strong>{item.asset_name}</strong>
                <span className="priority-badge" style={{ background: priorityColor[item.priority] }}>
                  {item.priority.toUpperCase()}
                </span>
              </div>
              <ul>{item.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Asset Search</h2>
        <input placeholder="Search by name or tag..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <table>
          <thead><tr><th>Tag</th><th>Name</th><th>Category</th><th>Status</th></tr></thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id}>
                <td>{a.asset_tag}</td>
                <td>{a.name}</td>
                <td>{a.category}</td>
                <td>{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
