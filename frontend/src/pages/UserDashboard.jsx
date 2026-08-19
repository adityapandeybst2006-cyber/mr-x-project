import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { friendlyError } from "../utils/api";
import { ErrorMessage, Loading } from "../components/RequestState";

export default function UserDashboard() {
  const [reports, setReports] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api
      .get("/api/reports/my-reports")
      .then((r) => setReports(r.data.reports || []))
      .catch((e) => setError(friendlyError(e)))
      .finally(() => setLoading(false));
  }, []);
  return (
    <section>
      <div className="hero">
        <div>
          <p className="eyebrow">YOUR RESCUE DESK</p>
          <h1>Every report can start a rescue.</h1>
          <p>
            Share an animal's condition and location with nearby rescue
            organisations.
          </p>
        </div>
        <Link className="button" to="/report">
          Report an animal
        </Link>
      </div>
      <div className="action-row">
        <Link className="secondary button" to="/nearby-ngos">
          Find nearby NGOs
        </Link>
      </div>
      <h2>My reports</h2>
      {loading && <Loading />}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!loading && !reports.length && (
        <p className="empty">
          No reports yet. If an animal needs help, create a report.
        </p>
      )}
      <div className="card-grid">
        {reports.map((r) => (
          <ReportCard key={r.id} report={r} />
        ))}
      </div>
    </section>
  );
}
export function ReportCard({ report }) {
  return (
    <article className="card report-card">
      {report.photo_url && (
        <img
          src={report.photo_url}
          alt={report.animal_name || "Reported animal"}
        />
      )}
      <div>
        <span className={`badge ${report.status || "pending"}`}>
          {report.status || "pending"}
        </span>
        <h3>{report.animal_name || "Animal report"}</h3>
        <p>
          <strong>{report.condition}</strong> · {report.injury_severity}
        </p>
        <p className="muted">{report.description || report.what_happened}</p>
        <Link to={`/chat/${report.id}`}>Open chat</Link>
      </div>
    </article>
  );
}
