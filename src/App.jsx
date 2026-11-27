import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import './i18n';
import Navbar from './components/Navbar';
import Hero from './components/Hero';

const Agitation = lazy(() => import('./components/Agitation'));
const Solution = lazy(() => import('./components/Solution'));
const LiveDemo = lazy(() => import('./components/LiveDemo'));
const Personas = lazy(() => import('./components/Personas'));
const TechSpecs = lazy(() => import('./components/TechSpecs'));
const Footer = lazy(() => import('./components/Footer'));

function SectionLoader() {
  return (
    <div className="flex items-center justify-center py-24" role="progressbar" aria-label="Loading section">
      <div className="h-6 w-6 animate-spin rounded-full border-[1.5px] border-line-strong border-t-ink-2" />
    </div>
  );
}

export default function App() {
  const { ready } = useTranslation();

  if (!ready) return null;

  return (
    <div className="min-h-screen bg-page text-ink antialiased">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <Suspense fallback={<SectionLoader />}>
          <Agitation />
        </Suspense>
        <Suspense fallback={<SectionLoader />}>
          <Solution />
        </Suspense>
        <Suspense fallback={<SectionLoader />}>
          <LiveDemo />
        </Suspense>
        <Suspense fallback={<SectionLoader />}>
          <Personas />
        </Suspense>
        <Suspense fallback={<SectionLoader />}>
          <TechSpecs />
        </Suspense>
      </main>
      <Suspense fallback={<SectionLoader />}>
        <Footer />
      </Suspense>
    </div>
  );
}
