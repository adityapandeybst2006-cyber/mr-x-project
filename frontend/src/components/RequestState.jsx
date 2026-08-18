export function Loading({ label = "Loading...", slow }) { return <p className="loading">{slow ? "Connecting to server, please wait..." : label}</p>; }
export function ErrorMessage({ children }) { return children ? <p className="error" role="alert">{children}</p> : null; }
