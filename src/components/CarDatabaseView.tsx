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
  X,
} from 'lucide-react';
import { CarShowroom3D } from './CarShowroom3D';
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

const CATEGORY_ZH: Record<'All' | CarCategory, string> = {
  All: '全部',
  'HK Street Icons': '香港街霸',
  'JDM Legends': '東瀛經典',
  Supercars: '超跑名車',
  'Luxury & Executive': '豪門老闆車',
  'Daily & EV': '日常電車',
};

type SortKey = 'featured' | 'rarity-desc' | 'turning-asc' | 'name-asc';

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
    } else if (sortBy === 'turning-asc') {
      list = [...list].sort((a, b) => a.specs.turningRadiusM - b.specs.turningRadiusM);
    } else if (sortBy === 'name-asc') {
      list = [...list].sort((a, b) => a.englishName.localeCompare(b.englishName));
    }
    return list;
  }, [query, category, sortBy, brandFilterId]);

  const handleCardSelect = (id: string) => {
    onSelectCar(id);
    showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSurpriseMe = () => {
    const pool = CAR_MODELS.filter((c) => c.id !== selectedCar.id);
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (next) {
      onSelectCar(next.id);
      showroomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const differentFactory =
    selectedCar.brandOrigin.country.toLowerCase() !==
    selectedCar.manufacturedIn.country.toLowerCase();

  return (
    <div className="db-layout">
      {/* Interactive 3D Showroom + Selected Car Dossier */}
      <section ref={showroomRef} className="featured-dossier" aria-label="Featured 3D Car Dossier">
        <div className="dossier-3d-col">
          <CarShowroom3D
            bodyType={selectedCar.bodyType}
            color={selectedCar.defaultColor}
            carName={selectedCar.englishName}
            cantoneseName={`${selectedCar.cantoneseName} · ${selectedCar.nicknames[0] ?? ''}`}
            turningRadiusM={selectedCar.specs.turningRadiusM}
            swatches={selectedCar.swatches}
          />
        </div>

        <article className="dossier-info-col">
          <div className="dossier-top-bar">
            <span className="dossier-category">
              {selectedCar.category} · {CATEGORY_ZH[selectedCar.category]}
            </span>
            <button
              type="button"
              id="btn-surprise-car"
              className="btn-surprise"
              onClick={handleSurpriseMe}
            >
              <Shuffle size={14} />
              <span>Bored? Random Car 隨機睇車</span>
            </button>
          </div>

          <h2 className="dossier-title">{selectedCar.englishName}</h2>
          <div className="dossier-cantonese-line">
            <span className="cantonese-name">{selectedCar.cantoneseName}</span>
            <span className="jyutping-code">/{selectedCar.jyutping}/</span>
          </div>

          <div className="nickname-row">
            <span className="nickname-label">HK 花名 Nicknames</span>
            {selectedCar.nicknames.map((nick) => (
              <span key={nick} className="nickname-tag">
                {nick}
              </span>
            ))}
          </div>

          {/* Origin vs Made-In Comparison */}
          <div className="origin-compare-box">
            <div className="origin-cell">
              <span className="origin-kicker">
                <MapPin size={13} /> Brand Origin 品牌來源
              </span>
              <strong>
                {selectedCar.brandOrigin.flag} {selectedCar.brandOrigin.country} (
                {selectedCar.brandOrigin.countryZh})
              </strong>
              <small>{selectedCar.brandOrigin.city}</small>
            </div>

            <div className="origin-arrow" aria-hidden="true">
              <ArrowRight size={16} />
            </div>

            <div className="origin-cell">
              <span className="origin-kicker">
                <Factory size={13} /> Made In 製造產地
                {differentFactory && <em className="plot-twist-tag">Different Country!</em>}
              </span>
              <strong>
                {selectedCar.manufacturedIn.flag} {selectedCar.manufacturedIn.country} (
                {selectedCar.manufacturedIn.countryZh})
              </strong>
              <small>{selectedCar.manufacturedIn.plant}</small>
            </div>
          </div>

          {selectedCar.manufacturedIn.note && (
            <p className="origin-footnote">{selectedCar.manufacturedIn.note}</p>
          )}

          {/* Price & Rarity Strip */}
          <div className="dossier-stats-pair">
            <div className="stat-panel">
              <div className="stat-head">
                <Coins size={14} />
                <span>HK Reference Price 香港參考價</span>
              </div>
              <div className="stat-primary">{selectedCar.priceHKD.newRange}</div>
              <div className="stat-secondary">Used 二手: {selectedCar.priceHKD.usedRange}</div>
              <p className="stat-note">{selectedCar.priceHKD.taxNote}</p>
            </div>

            <div className="stat-panel">
              <div className="stat-head">
                <Gem size={14} />
                <span>
                  HK Rarity 稀有度 · {selectedCar.rarity.tier} ({selectedCar.rarity.tierZh})
                </span>
              </div>
              <div className="rarity-bar-track">
                <div
                  className="rarity-bar-fill"
                  style={{ width: `${Math.max(8, selectedCar.rarity.score)}%` }}
                />
              </div>
              <div className="stat-secondary">Rarity Index: {selectedCar.rarity.score} / 100</div>
              <p className="stat-note">Where to spot: {selectedCar.rarity.hkSightingSpot}</p>
            </div>
          </div>

          {/* Specs Grid */}
          <div className="specs-strip">
            <div>
              <span>Engine 引擎</span>
              <strong>{selectedCar.specs.engine}</strong>
            </div>
            <div>
              <span>Output 馬力</span>
              <strong>{selectedCar.specs.power}</strong>
            </div>
            <div>
              <span>0–100 km/h</span>
              <strong>{selectedCar.specs.zeroToHundred}</strong>
            </div>
            <div>
              <span>
                <Gauge size={12} /> Turning Circle
              </span>
              <strong>{selectedCar.specs.turningRadiusM.toFixed(1)} m radius</strong>
            </div>
          </div>

          {/* Story & HK Trivia for reading when bored */}
          <div className="dossier-reading">
            <p className="dossier-story">{selectedCar.story}</p>
            <div className="trivia-block">
              <div className="trivia-title">
                <Sparkles size={14} />
                <span>Hong Kong Street Trivia · 香港車壇趣聞</span>
              </div>
              <ul>
                {selectedCar.hkTrivia.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>

            <div className="dossier-footer-actions">
              <button
                type="button"
                className="btn-link-brand"
                onClick={() => onSelectBrand(selectedCar.brandId)}
              >
                Explore {selectedCar.brandEnglish} Brand Profile →
              </button>
              <span className="years-chip">Era: {selectedCar.years}</span>
            </div>
          </div>
        </article>
      </section>

      {/* Search, Filter & Full Database Grid */}
      <section className="catalog-section" aria-label="Famous Hong Kong Cars Database">
        <div className="catalog-header">
          <div>
            <span className="section-eyebrow">HONG KONG CAR DATABASE · 香港經典名車圖鑑</span>
            <h2 className="section-heading">Browse {CAR_MODELS.length} Iconic Models on HK Roads</h2>
          </div>

          <div className="catalog-controls">
            <label className="search-field" htmlFor="input-search-cars">
              <Search size={16} />
              <input
                id="input-search-cars"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 波子, 掃把佬, 豆腐車, Austria, Taxi..."
              />
            </label>

            <select
              id="select-sort-cars"
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort cars"
            >
              <option value="featured">Sort: Featured 精選</option>
              <option value="rarity-desc">Sort: Rarest First 最稀有</option>
              <option value="turning-asc">Sort: Tightest Turning Circle 最細迴轉圈</option>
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
              <small>{CATEGORY_ZH[cat]}</small>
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
            const factoryDiffers =
              car.brandOrigin.country.toLowerCase() !== car.manufacturedIn.country.toLowerCase();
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
                    <span className="car-card-brand">
                      {car.brandOrigin.flag} {car.brandEnglish}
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
                    <span>
                      Origin: {car.brandOrigin.country}
                    </span>
                    <span className={factoryDiffers ? 'made-diff' : ''}>
                      Made: {car.manufacturedIn.flag} {car.manufacturedIn.country}
                    </span>
                  </div>

                  <div className="car-card-footer">
                    <span className="car-card-price">{car.priceHKD.newRange.split('–')[0].trim()}</span>
                    <span className="car-card-turn">{car.specs.turningRadiusM.toFixed(1)}m turn</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {filteredCars.length === 0 && (
          <div className="empty-state">
            <p>No Hong Kong cars matched "{query}". Try searching "波子", "Taxi", "GT-R", or "Austria".</p>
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
