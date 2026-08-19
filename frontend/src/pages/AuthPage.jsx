import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ErrorMessage, Loading } from "../components/RequestState";
import { friendlyError } from "../utils/api";

const initial = {
  name: "",
  occupation: "",
  email: "",
  password: "",
  org_name: "",
  registration_no: "",
  address: "",
  lat: "",
  lng: "",
  helpline_no: "",
  description: "",
};

export default function AuthPage({ mode }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const ngo = mode.startsWith("ngo");
  const signup = mode === "signup" || mode === "ngoSignup";
  const title = ngo
    ? signup
      ? "Register your NGO"
      : "NGO login"
    : signup
      ? "Create your account"
      : "Welcome back";
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const getLocation = () =>
    navigator.geolocation?.getCurrentPosition(
      (p) =>
        setForm({
          ...form,
          lat: p.coords.latitude.toFixed(6),
          lng: p.coords.longitude.toFixed(6),
        }),
      () =>
        setError("Location could not be accessed. Enter coordinates manually."),
    );
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const timer = setTimeout(() => setSlow(true), 5000);
    try {
      if (ngo) {
        signup ? await auth.ngoSignup(form) : await auth.ngoLogin(form);
        navigate("/ngo/dashboard");
      } else {
        signup ? await auth.signup(form) : await auth.login(form);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      clearTimeout(timer);
      setLoading(false);
      setSlow(false);
    }
  };
  return (
    <section className="auth-card">
      <p className="eyebrow">MR.X ANIMAL RESCUE</p>
      <h1>{title}</h1>
      <p className="muted">
        {ngo
          ? "Help coordinate rescue responses in your area."
          : "Turn a moment of concern into a real rescue response."}
      </p>
      <form onSubmit={submit}>
        {signup && !ngo && (
          <>
            <Field
              label="Full name"
              name="name"
              value={form.name}
              onChange={change}
            />
            <Field
              label="Occupation"
              name="occupation"
              value={form.occupation}
              onChange={change}
              required={false}
            />
          </>
        )}
        {signup && ngo && (
          <>
            <Field
              label="Organisation name"
              name="org_name"
              value={form.org_name}
              onChange={change}
            />
            <Field
              label="Registration number"
              name="registration_no"
              value={form.registration_no}
              onChange={change}
              required={false}
            />
            <Field
              label="Address"
              name="address"
              value={form.address}
              onChange={change}
              required={false}
            />
            <Field
              label="Helpline number"
              name="helpline_no"
              value={form.helpline_no}
              onChange={change}
              required={false}
            />
            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={change}
              />
            </label>
            <div className="location-row">
              <Field
                label="Latitude"
                name="lat"
                value={form.lat}
                onChange={change}
                type="number"
                required={false}
              />
              <Field
                label="Longitude"
                name="lng"
                value={form.lng}
                onChange={change}
                type="number"
                required={false}
              />
            </div>
            <button className="secondary" type="button" onClick={getLocation}>
              Use my current location
            </button>
          </>
        )}
        <Field
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={change}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          minLength="6"
          value={form.password}
          onChange={change}
        />
        <ErrorMessage>{error}</ErrorMessage>
        {loading && <Loading slow={slow} />}
        <button disabled={loading}>
          {loading ? "Please wait..." : signup ? "Create account" : "Login"}
        </button>
      </form>
      <p className="form-switch">
        {signup ? "Already registered?" : "New here?"}{" "}
        <Link
          to={
            signup
              ? ngo
                ? "/ngo/login"
                : "/login"
              : ngo
                ? "/ngo/signup"
                : "/signup"
          }
        >
          {signup ? "Login" : "Sign up"}
        </Link>
      </p>
      {!ngo && (
        <p className="form-switch">
          <Link to="/ngo/login">Are you an NGO?</Link>
        </p>
      )}
    </section>
  );
}
function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = true,
  ...rest
}) {
  return (
    <label>
      {label}
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        {...rest}
      />
    </label>
  );
}
