import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Contact from './components/Contact';
import Projects from './components/Projects';
import ProjectsGallery from './components/ProjectsGallery';
import Testimonials from './components/Testimonials';
import './SASS/main.scss';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Hero />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projectsgallery" element={<ProjectsGallery />} />
            <Route path="/testimonials" element={<Testimonials />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;