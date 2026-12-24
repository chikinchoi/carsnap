import { useMemo, useRef, useState } from 'react';
import {
  Search,
  Shuffle,
  MapPin,
  Factory,
  Coins,
  Gem,
  Gauge,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import { CarShowroom3D } from './CarShowroom3D';
import { BrandLogo } from './BrandLogo';
import { CAR_MODELS } from '../data/cars';
import type { CarCategory, CarModel } from '../types';

interface CarDatabaseViewProps {
  selectedCarId: string;
  onSelectCar: (id: string) => void;
  brandFilterId: string | null;
  onClearBrandFilter: () => void;
  onSelectBrand: (brandId: string) => void;
}

const CATEGORIES: Array<'All' | CarCategory> = [
  'All',
  'HK Street Icons',
  'JDM Legends',
  'Supercars',
  'Luxury & Executive',
  'Daily & EV',
];

type SortKey = 'featured' | 'rarity-desc' | 'name-asc';

export function CarDatabaseView({
  selectedCarId,
  onSelectCar,
  brandFilterId,
  onClearBrandFilter,
  onSelectBrand,
}: CarDatabaseViewProps) {
  const showroomRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | CarCategory>('All');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [showTrivia, setShowTrivia] = useState(false);

  const selectedCar: CarModel = useMemo(
    () => CAR_MODELS.find((c) => c.id === selectedCarId) ?? CAR_MODELS[0],
    [selectedCarId]
  );

  const filteredCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = CAR_MODELS.filter((car) => {
      if (brandFilterId && car.brandId !== brandFilterId) return false;
      if (category !== 'All' && car.category !== category) return false;
      if (!q) return true;
      const haystack = [
        car.englishName,
        car.brandEnglish,
        car.cantoneseName,
        car.jyutping,
        ...car.nicknames,
        car.brandOrigin.country,
        car.brandOrigin.countryZh,
        car.manufacturedIn.country,
        car.manufacturedIn.countryZh,
        car.manufacturedIn.plant,
        ...car.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortBy === 'rarity-desc') {
      list = [...list].sort((a, b) => b.rarity.score - a.rarity.score);
    } else if (sortBy === 'name-asc') {
      list = [...list].sort((a, b) => a.englishName.localeCompare(b.englishName));
    }
    return list;
  }, [query, category, sortBy, brandFilterId]);

  const handleCardSelect = (id: string) => {
    onSelectCar(id);
    setShowTrivia(false);
    showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRandomCar = () => {
    const pool = CAR_MODELS.filter((c) => c.id !== selectedCar.id);
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (next) {
      onSelectCar(next.id);
      setShowTrivia(false);
      showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Keep a concise first sentence for quick street reading
  const shortSummary = useMemo(() => {
    const first = selectedCar.story.split(/(?<=\.)\s+/)[0];
    return first || selectedCar.story;
  }, [selectedCar.story]);

  return (
    <div className="db-layout">
      {/* 3D Showroom + Compact Selected Car Details */}
      <section ref={showroomRef} className="featured-dossier" aria-label="Featured 3D Car Showroom">
        <div className="dossier-3d-col">
          <CarShowroom3D
            bodyType={selectedCar.bodyType}
            color={selectedCar.defaultColor}
            carName={selectedCar.englishName}
            cantoneseName={selectedCar.cantoneseName}
            turningRadiusM={selectedCar.specs.turningRadiusM}
            swatches={selectedCar.swatches}
          />
        </div>

        <article className="dossier-info-col dossier-compact">
          <div className="dossier-top-bar">
            <button
              type="button"
              className="dossier-brand-pill"
              onClick={() => onSelectBrand(selectedCar.brandId)}
              title={`View ${selectedCar.brandEnglish} brand profile`}
            >
              <BrandLogo brandId={selectedCar.brandId} brandName={selectedCar.brandEnglish} size={24} />
              <span>{selectedCar.brandEnglish}</span>
              <span className="dossier-category-sep">·</span>
              <span className="dossier-category">{selectedCar.category}</span>
            </button>

            <button
              type="button"
              id="btn-surprise-car"
              className="btn-surprise"
              onClick={handleRandomCar}
            >
              <Shuffle size={13} />
              <span>Random Car</span>
            </button>
          </div>

          <h1 className="dossier-title">{selectedCar.englishName}</h1>
          <div className="dossier-cantonese-line">
            <span className="cantonese-name">{selectedCar.cantoneseName}</span>
            <div className="inline-nicknames">
              {selectedCar.nicknames.slice(0, 3).map((nick) => (
                <span key={nick} className="nickname-tag">
                  {nick}
                </span>
              ))}
            </div>
          </div>

          {/* Compact Origin -> Made In */}
          <div className="origin-compare-box">
            <div className="origin-cell">
              <span className="origin-kicker">
                <MapPin size={12} /> Brand From
              </span>
              <strong>
                {selectedCar.brandOrigin.flag} {selectedCar.brandOrigin.country}
              </strong>
              <small>{selectedCar.brandOrigin.city}</small>
            </div>

            <div className="origin-arrow" aria-hidden="true">
              <ArrowRight size={14} />
            </div>

            <div className="origin-cell">
              <span className="origin-kicker">
                <Factory size={12} /> Made In
              </span>
              <strong>
                {selectedCar.manufacturedIn.flag} {selectedCar.manufacturedIn.country}
              </strong>
              <small>{selectedCar.manufacturedIn.plant}</small>
            </div>
          </div>

          {/* Compact Price & Rarity Row */}
          <div className="dossier-stats-pair">
            <div className="stat-panel">
              <div className="stat-head">
                <Coins size={13} />
                <span>Price (HKD)</span>
              </div>
              <div className="stat-primary">{selectedCar.priceHKD.newRange}</div>
              <div className="stat-secondary">Used: {selectedCar.priceHKD.usedRange}</div>
            </div>

            <div className="stat-panel">
              <div className="stat-head">
                <Gem size={13} />
                <span>
                  {selectedCar.rarity.tier} · {selectedCar.rarity.score}/100
                </span>
              </div>
              <div className="rarity-bar-track">
                <div
                  className="rarity-bar-fill"
                  style={{ width: `${Math.max(8, selectedCar.rarity.score)}%` }}
                />
              </div>
              <div className="stat-secondary">{selectedCar.rarity.tierZh}</div>
            </div>
          </div>

          {/* Compact 0-100 km/h + Quick Toggle for Trivia */}
          <div className="single-spec-bar">
            <div className="single-spec-item">
              <Gauge size={14} />
              <span className="single-spec-label">0–100 km/h</span>
              <strong>{selectedCar.specs.zeroToHundred}</strong>
            </div>
            <button
              type="button"
              id="btn-toggle-trivia"
              className="btn-trivia-toggle"
              onClick={() => setShowTrivia((v) => !v)}
            >
              <Sparkles size={13} />
              <span>{showTrivia ? 'Hide Trivia' : 'More Trivia'}</span>
              {showTrivia ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>

          <p className="dossier-story dossier-story-short">{shortSummary}</p>

          {showTrivia && (
            <div className="trivia-block">
              <ul>
                <li>Where to spot: {selectedCar.rarity.hkSightingSpot}</li>
                {selectedCar.hkTrivia.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </section>

      {/* Search, Filter & Full Database Grid */}
      <section className="catalog-section" aria-label="Famous Cars Database">
        <div className="catalog-header">
          <div>
            <h2 className="section-heading">Famous Cars ({CAR_MODELS.length})</h2>
          </div>

          <div className="catalog-controls">
            <label className="search-field" htmlFor="input-search-cars">
              <Search size={16} />
              <input
                id="input-search-cars"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Tesla, Bentley, Rolls-Royce, 波子..."
              />
            </label>

            <select
              id="select-sort-cars"
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort cars"
            >
              <option value="featured">Sort: Featured</option>
              <option value="rarity-desc">Sort: Rarest First</option>
              <option value="name-asc">Sort: A → Z</option>
            </select>
          </div>
        </div>

        <div className="filter-pills-row">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              <span>{cat}</span>
            </button>
          ))}

          {brandFilterId && (
            <button
              type="button"
              className="filter-pill filter-pill-clear"
              onClick={onClearBrandFilter}
            >
              <span>Brand: {brandFilterId.toUpperCase()}</span>
              <X size={13} />
            </button>
          )}
        </div>

        <div className="car-grid">
          {filteredCars.map((car) => {
            const isSelected = car.id === selectedCar.id;
            return (
              <button
                key={car.id}
                type="button"
                id={`car-card-${car.id}`}
                className={`car-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleCardSelect(car.id)}
              >
                <div
                  className="car-card-paint-bar"
                  style={{ backgroundColor: car.defaultColor }}
                  aria-hidden="true"
                />
                <div className="car-card-body">
                  <div className="car-card-meta-top">
                    <span className="car-card-brand-with-logo">
                      <BrandLogo brandId={car.brandId} brandName={car.brandEnglish} size={22} />
                      <span>{car.brandEnglish}</span>
                    </span>
                    <span className="car-card-rarity">
                      {car.rarity.tier} · {car.rarity.score}
                    </span>
                  </div>

                  <h3 className="car-card-title">{car.englishName}</h3>
                  <p className="car-card-cantonese">{car.cantoneseName}</p>

                  <div className="car-card-nicks">
                    {car.nicknames.slice(0, 3).map((n) => (
                      <span key={n}>{n}</span>
                    ))}
                  </div>

                  <div className="car-card-origin-line">
                    <span>From: {car.brandOrigin.flag} {car.brandOrigin.country}</span>
                    <span>Made: {car.manufacturedIn.flag} {car.manufacturedIn.country}</span>
                  </div>

                  <div className="car-card-footer">
                    <span className="car-card-price">{car.priceHKD.newRange.split('–')[0].trim()}</span>
                    <span className="car-card-turn">0–100: {car.specs.zeroToHundred.split(' ')[0]}s</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {filteredCars.length === 0 && (
          <div className="empty-state">
            <p>No cars matched &ldquo;{query}&rdquo;. Try searching &ldquo;Tesla&rdquo;, &ldquo;Bentley&rdquo;, &ldquo;Rolls-Royce&rdquo;, or &ldquo;波子&rdquo;.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setQuery('');
                setCategory('All');
                onClearBrandFilter();
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
