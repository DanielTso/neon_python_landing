import { ArchitectureSection } from './components/ArchitectureSection';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { QuickstartFooter } from './components/QuickstartFooter';
import { ResourceHub } from './components/ResourceHub';
import { RoadmapSection } from './components/RoadmapSection';
import { TerminalPlaygroundSection } from './components/TerminalPlaygroundSection';

export function App() {
  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content">
        <Hero />
        <RoadmapSection />
        <ArchitectureSection />
        <TerminalPlaygroundSection />
        <ResourceHub />
        <QuickstartFooter />
      </main>
    </div>
  );
}

export default App;
