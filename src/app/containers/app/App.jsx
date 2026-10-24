import { Route, Routes } from 'react-router';
import NavigationBar from '../../components/navigation/NavigationBar.jsx';
import BackToTop from '../../components/backToTop/BackToTop.jsx';
import Home from '../../views/home/Home.jsx';
import About from '../../views/about/About.jsx';
import PageNotFound from '../../views/pageNotFound/PageNotFound.jsx';

export default function App() {
  return (
    <div id="appContainer">
      <a
        className="visually-hidden-focusable"
        href="#main-content"
        onClick={event => {
          // Keep this local anchor from being interpreted as a HashRouter route.
          event.preventDefault();
          document.getElementById('main-content').focus();
        }}
      >
        Skip to content
      </a>
      <NavigationBar />
      <main id="main-content" tabIndex={-1} className="container-fluid py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </main>
      <BackToTop />
    </div>
  );
}
