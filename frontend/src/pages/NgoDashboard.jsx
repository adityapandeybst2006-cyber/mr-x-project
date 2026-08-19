import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { friendlyError } from "../utils/api";
import { ErrorMessage, Loading } from "../components/RequestState";
export default function NgoDashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = () =>
    api
      .get("/api/reports/reports")
      .then((r) => setReports(r.data.reports || []))
      .catch((e) => setError(friendlyError(e)))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);
  const status = async (id, value) => {
    try {
      const r = await api.put(`/api/reports/report/${id}/status`, {
        status: value,
      });
      setReports((all) =>
        all.map((item) => (item.id === id ? r.data.report : item)),
      );
    } catch (e) {
      setError(friendlyError(e));
    }
  };
  return (
    <section className="ngo-dashboard">
      <div className="hero">
        <div>
          <p className="eyebrow">NGO DASHBOARD</p>
          <h1>Rescue requests near you</h1>
          <p>
            Review reports, update their status, and connect directly with
            reporters.
          </p>
        </div>
      </div>
      {loading && <Loading />}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="card-grid">
        {reports.map((r) => (
          <article className="card report-card" key={r.id}>
            {r.photo_url && (
              <img src={r.photo_url} alt={r.animal_name || "Animal"} />
            )}
            <div>
              <div className="report-meta">
                <span className={`badge ${r.status || "pending"}`}>
                  {r.status || "pending"}
                </span>
                <span
                  className={`severity-badge severity-${(r.injury_severity || "other").toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {r.injury_severity || "Other"}
                </span>
              </div>
              <h3>{r.animal_name || "Animal report"}</h3>
              <p>
                <strong>{r.condition}</strong> · {r.injury_part}
              </p>
              <p className="muted">{r.description || r.what_happened}</p>
              <label className="status-control">
                Status
                <select
                  value={r.status || "pending"}
                  onChange={(e) => status(r.id, e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="assigned">Assigned</option>
                  <option value="resolved">Resolved</option>
                </select>
              </label>
              <Link className="button small" to={`/chat/${r.id}`}>
                Chat with reporter
              </Link>
            </div>
          </article>
        ))}
      </div>
      {!loading && !reports.length && (
        <p className="empty">No rescue reports are available right now.</p>
      )}
    </section>
  );
}
