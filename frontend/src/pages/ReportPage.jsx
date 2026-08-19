import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { friendlyError } from "../utils/api";
import { ErrorMessage, Loading } from "../components/RequestState";

const blank = {
  animal_name: "",
  condition: "Injured",
  what_happened: "",
  injury_part: "Leg",
  injury_severity: "Minor cut",
  description: "",
  photo_url: "",
  lat: "",
  lng: "",
};
export default function ReportPage() {
  const [form, setForm] = useState(blank);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.append("photo", file);
      const res = await api.post("/api/media/upload", data);
      setForm((old) => ({ ...old, photo_url: res.data.photo_url }));
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setUploading(false);
    }
  };
  const locate = () => {
    if (!navigator.geolocation)
      return setError("Geolocation is not supported by this browser.");
    navigator.geolocation.getCurrentPosition(
      (p) =>
        setForm((old) => ({
          ...old,
          lat: p.coords.latitude,
          lng: p.coords.longitude,
        })),
      () =>
        setError(
          "Location permission was denied. Please allow it or try again.",
        ),
    );
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!form.lat || !form.lng)
      return setError("Please add your location before submitting.");
    setError("");
    setLoading(true);
    const timer = setTimeout(() => setSlow(true), 5000);
    try {
      await api.post("/api/reports/report", form);
      navigate("/dashboard", {
        state: {
          message: "Report submitted successfully. Thank you for helping.",
        },
      });
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      clearTimeout(timer);
      setLoading(false);
      setSlow(false);
    }
  };
  return (
    <section className="form-page report-form-page">
      <p className="eyebrow">NEW REPORT</p>
      <h1>Report an animal in need</h1>
      <p className="form-intro">
        A few details help the right people act quickly.
      </p>
      <form onSubmit={submit}>
        <div className="report-section">
          <div className="section-heading">
            <span className="section-icon">01</span>
            <div>
              <h2>What is happening?</h2>
              <p>Tell us what you can see right now.</p>
            </div>
          </div>
          <div className="field-grid">
            <label>
              Animal name / type
              <input
                name="animal_name"
                value={form.animal_name}
                onChange={change}
                placeholder="e.g. Street dog"
              />
            </label>
            <label>
              Condition
              <select name="condition" value={form.condition} onChange={change}>
                <option>Injured</option>
                <option>Sick</option>
                <option>Stray in danger</option>
              </select>
            </label>
          </div>
          <label>
            What happened?
            <textarea
              name="what_happened"
              value={form.what_happened}
              onChange={change}
              required
              placeholder="Describe the situation and what the animal needs..."
            />
          </label>
          <div className="field-grid">
            <label>
              Injury part
              <select
                name="injury_part"
                value={form.injury_part}
                onChange={change}
              >
                {["Leg", "Head", "Tail", "Body", "Other"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Severity
              <select
                name="injury_severity"
                value={form.injury_severity}
                onChange={change}
              >
                {["Bleeding", "Fracture", "Minor cut", "Other"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="report-section">
          <div className="section-heading">
            <span className="section-icon">02</span>
            <div>
              <h2>Add context</h2>
              <p>Extra detail can make a rescue response safer.</p>
            </div>
          </div>
          <label>
            Additional details
            <textarea
              name="description"
              value={form.description}
              onChange={change}
              placeholder="Anything else the rescue team should know?"
            />
          </label>
          <label className="upload-zone">
            <span className="upload-icon">+</span>
            <strong>Add a photo</strong>
            <span>Drag and drop an image here, or browse your device</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={upload}
            />
          </label>
          {preview && (
            <img className="preview" src={preview} alt="Selected animal" />
          )}
          {uploading && <Loading label="Uploading photo..." />}
        </div>
        <div className="report-section">
          <div className="section-heading">
            <span className="section-icon">03</span>
            <div>
              <h2>Pin the location</h2>
              <p>Rescuers need a precise place to find the animal.</p>
            </div>
          </div>
          <div className="location-box">
            <strong>Location</strong>
            <span>
              {form.lat && form.lng
                ? "Location captured ✓"
                : "Location required"}
            </span>
            <button className="secondary" type="button" onClick={locate}>
              Use my current location
            </button>
          </div>
        </div>
        <ErrorMessage>{error}</ErrorMessage>
        {loading && <Loading slow={slow} />}
        <button className="submit-report" disabled={loading || uploading}>
          {loading ? "Submitting..." : "Submit rescue report"}
        </button>
      </form>
    </section>
  );
}
