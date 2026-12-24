import { useState } from 'react';
import { Camera, Car, BookOpen, Shuffle } from 'lucide-react';
import { CarDatabaseView } from './components/CarDatabaseView';
import { BrandDatabaseView } from './components/BrandDatabaseView';
import { CarSpotter } from './components/CarSpotter';
import { CAR_MODELS } from './data/cars';
import { CAR_BRANDS } from './data/brands';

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
              車
            </span>
            <span className="brand-wordmark">
              <strong>車迷誌</strong>
              <small>CARSNAP</small>
            </span>
          </button>

          <nav className="main-nav" aria-label="Primary navigation">
            <button
              type="button"
              id="nav-tab-cars"
              className={`nav-tab ${activeTab === 'cars' ? 'active' : ''}`}
              onClick={() => setActiveTab('cars')}
            >
              <Car size={16} />
              <span>Famous Cars 名車庫</span>
            </button>
            <button
              type="button"
              id="nav-tab-spotter"
              className={`nav-tab ${activeTab === 'spotter' ? 'active' : ''}`}
              onClick={() => setActiveTab('spotter')}
            >
              <Camera size={16} />
              <span>AI Spotter 影相認車</span>
            </button>
            <button
              type="button"
              id="nav-tab-brands"
              className={`nav-tab ${activeTab === 'brands' ? 'active' : ''}`}
              onClick={() => setActiveTab('brands')}
            >
              <BookOpen size={16} />
              <span>Brands 品牌圖鑑</span>
            </button>
          </nav>

          <button
            type="button"
            id="btn-header-random"
            className="btn-header-random"
            onClick={handleGlobalRandom}
            title="Pick a random iconic car to read"
          >
            <Shuffle size={15} />
            <span>Random 隨機</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="hero-banner">
          <div className="hero-copy">
            <h1>CarSnap — Automotive Encyclopedia & AI Car Spotter</h1>
            <p>
              Snap a car on the street to uncover its brand, HKD price & rarity — or unwind by exploring{' '}
              <strong>{CAR_MODELS.length} iconic models spotted in Hong Kong</strong> and{' '}
              <strong>{CAR_BRANDS.length} global marques</strong> with Cantonese nicknames, factory origins, and a
              live Three.js 3D turning-circle showroom.
            </p>
          </div>
          <div className="hero-cta-pair">
            <button
              type="button"
              className="btn-primary"
              onClick={() => setActiveTab('spotter')}
            >
              <Camera size={17} />
              <span>Identify a Car Photo 影相認車</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleGlobalRandom}
            >
              <Shuffle size={17} />
              <span>Read Random Car 悶悶地隨機睇</span>
            </button>
          </div>
        </section>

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
          <span>車迷誌 CarSnap · Built with React, Three.js & Cloudflare Workers AI</span>
          <span>HKD reference prices reflect Hong Kong market estimates & First Registration Tax context</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
