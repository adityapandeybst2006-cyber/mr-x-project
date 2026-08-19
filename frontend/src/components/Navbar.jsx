import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const auth = useAuth();
  const navigate = useNavigate();
  const isNgo = auth?.userType === "ngo";
  const logout = () => {
    auth.logout();
    navigate("/");
  };
  return (
    <header className="nav">
      <Link
        className="brand"
        to={auth?.token ? (isNgo ? "/ngo/dashboard" : "/dashboard") : "/"}
      >
        Mr.X <span>Rescue</span>
      </Link>
      <nav>
        {auth?.token ? (
          <>
            <Link to={isNgo ? "/ngo/dashboard" : "/dashboard"}>Dashboard</Link>
            {!isNgo && <Link to="/report">Report an animal</Link>}
            <button className="link-button" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Sign in</Link>
            <Link className="button small" to="/ngo/login">
              For NGOs
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
