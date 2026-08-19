import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { friendlyError } from "../utils/api";
import { ErrorMessage, Loading } from "../components/RequestState";
export default function NearbyNgos() {
  const [params] = useSearchParams();
  const [ngos, setNgos] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const find = () => {
    if (!navigator.geolocation)
      return setError("Geolocation is not supported in this browser.");
    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        try {
          const r = await api.get("/api/location/nearby-ngos", {
            params: { lat: p.coords.latitude, lng: p.coords.longitude },
          });
          setNgos(r.data.ngos || []);
        } catch (e) {
          setError(friendlyError(e));
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError("Location permission is required to find nearby NGOs.");
        setLoading(false);
      },
    );
  };
  useEffect(() => {
    find();
  }, []);
  const reportId = params.get("reportId") || "1";
  return (
    <section className="nearby-page">
      <p className="eyebrow">LOCAL HELP</p>
      <h1>Nearby rescue organisations</h1>
      <p className="page-intro">
        Trusted help, close to where you found an animal in need.
      </p>
      <button onClick={find} disabled={loading}>
        Refresh location
      </button>
      {loading && <Loading label="Finding nearby NGOs..." />}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="ngo-grid">
        {ngos.map((ngo) => (
          <article className="card ngo-card" key={ngo.id}>
            <div className="ngo-card-top">
              <span className="ngo-mark">NGO</span>
              <span className="verified-badge">Available</span>
            </div>
            <h3>{ngo.org_name}</h3>
            <p>{ngo.address || "Address not provided"}</p>
            <div className="ngo-metrics">
              <span className="metric-badge distance-badge">
                {ngo.distance_km} km <small>away</small>
              </span>
              <span className="metric-badge eta-badge">
                {ngo.eta_minutes} min <small>ETA</small>
              </span>
            </div>
            <p className="helpline">
              Helpline{" "}
              <a href={`tel:${ngo.helpline_no}`}>
                {ngo.helpline_no || "Not available"}
              </a>
            </p>
            <Link className="button chat-button" to={`/chat/${reportId}`}>
              Chat with NGO
            </Link>
          </article>
        ))}
      </div>
      {!loading && !error && !ngos.length && (
        <p className="empty">No NGOs found in the current search radius.</p>
      )}
    </section>
  );
}
