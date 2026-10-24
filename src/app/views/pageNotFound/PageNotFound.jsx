import { Link } from 'react-router';

export default function PageNotFound() {
  return (
    <section className="translator-panel p-5 rounded">
      <h1>Sorry, this page does not exist…</h1>
      <Link to="/">Return to the translator</Link>
    </section>
  );
}
