import { useState } from 'react';
import { Camera, Car, BookOpen, Shuffle } from 'lucide-react';
import { CarDatabaseView } from './components/CarDatabaseView';
import { BrandDatabaseView } from './components/BrandDatabaseView';
import { CarSpotter } from './components/CarSpotter';
import { CAR_MODELS } from './data/cars';

type ActiveTab = 'cars' | 'spotter' | 'brands';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cars');
  const [selectedCarId, setSelectedCarId] = useState<string>('porsche-911-gt3');
  const [brandFilterId, setBrandFilterId] = useState<string | null>(null);
  const [highlightedBrandId, setHighlightedBrandId] = useState<string | null>(null);

  const handleOpenCarInDb = (carId: string) => {
    setBrandFilterId(null);
    setSelectedCarId(carId);
    setActiveTab('cars');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseBrandCars = (brandId: string) => {
    setBrandFilterId(brandId);
    const firstMatch = CAR_MODELS.find((c) => c.brandId === brandId);
    if (firstMatch) setSelectedCarId(firstMatch.id);
    setActiveTab('cars');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBrandProfile = (brandId: string) => {
    setHighlightedBrandId(brandId);
    setActiveTab('brands');
    requestAnimationFrame(() => {
      const el = document.getElementById(`brand-card-${brandId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  const handleGlobalRandom = () => {
    const pool = CAR_MODELS.filter((c) => c.id !== selectedCarId);
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (next) {
      setBrandFilterId(null);
      setSelectedCarId(next.id);
      setActiveTab('cars');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => {
              setActiveTab('cars');
              setBrandFilterId(null);
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="22" height="22" fill="none">
                <circle cx="16" cy="16" r="11" stroke="#fff" strokeWidth="2.4" strokeDasharray="48 16" strokeLinecap="round" />
                <circle cx="16" cy="16" r="4" fill="#fff" />
              </svg>
            </span>
            <span className="brand-wordmark">
              <strong>CarSnap</strong>
            </span>
          </button>

          <nav className="main-nav" aria-label="Primary navigation">
            <button
              type="button"
              id="nav-tab-cars"
              className={`nav-tab ${activeTab === 'cars' ? 'active' : ''}`}
              onClick={() => setActiveTab('cars')}
            >
              <Car size={15} />
              <span>Famous Cars</span>
            </button>
            <button
              type="button"
              id="nav-tab-spotter"
              className={`nav-tab ${activeTab === 'spotter' ? 'active' : ''}`}
              onClick={() => setActiveTab('spotter')}
            >
              <Camera size={15} />
              <span>AI Spotter</span>
            </button>
            <button
              type="button"
              id="nav-tab-brands"
              className={`nav-tab ${activeTab === 'brands' ? 'active' : ''}`}
              onClick={() => setActiveTab('brands')}
            >
              <BookOpen size={15} />
              <span>Brands</span>
            </button>
          </nav>

          <button
            type="button"
            id="btn-header-random"
            className="btn-header-random"
            onClick={handleGlobalRandom}
            title="Pick a random car"
          >
            <Shuffle size={14} />
            <span>Random Car</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'cars' && (
          <CarDatabaseView
            selectedCarId={selectedCarId}
            onSelectCar={setSelectedCarId}
            brandFilterId={brandFilterId}
            onClearBrandFilter={() => setBrandFilterId(null)}
            onSelectBrand={handleSelectBrandProfile}
          />
        )}

        {activeTab === 'spotter' && <CarSpotter onOpenCarInDb={handleOpenCarInDb} />}

        {activeTab === 'brands' && (
          <BrandDatabaseView
            highlightedBrandId={highlightedBrandId}
            onBrowseBrandCars={handleBrowseBrandCars}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>CarSnap · Three.js 3D Showroom & Cloudflare Workers AI</span>
          <span>HKD prices are market estimates including Hong Kong First Registration Tax</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
