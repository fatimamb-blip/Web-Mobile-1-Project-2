import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div>
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>The requested page does not exist.</p>
      <Link to="/">Back to Home</Link>
    </div>
  );
}
