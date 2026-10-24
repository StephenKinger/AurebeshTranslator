import { useState } from 'react';
import { Link, NavLink } from 'react-router';

export default function NavigationBar() {
  const [expanded, setExpanded] = useState(false);

  return (
    <nav className="navbar navbar-expand-sm bg-primary" data-bs-theme="dark" aria-label="Main navigation">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/" onClick={() => setExpanded(false)}>
          Aurebesh Translator
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="main-navigation"
          aria-expanded={expanded}
          aria-label="Toggle navigation"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div id="main-navigation" className={`collapse navbar-collapse${expanded ? ' show' : ''}`}>
          <div className="navbar-nav ms-auto">
            <NavLink className="nav-link" to="/" end onClick={() => setExpanded(false)}>Home</NavLink>
            <NavLink className="nav-link" to="/about" onClick={() => setExpanded(false)}>About</NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
