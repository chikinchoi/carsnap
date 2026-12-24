import { useMemo, useState } from 'react';
import { Search, MapPin, Factory, Calendar, ArrowUpRight, Sparkles, Tag } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CAR_BRANDS } from '../data/brands';
import { CAR_MODELS } from '../data/cars';
import type { CarBrand, CarModel } from '../types';

interface BrandDatabaseViewProps {
  highlightedBrandId: string | null;
  onBrowseBrandCars: (brandId: string) => void;
  onOpenCar: (carId: string) => void;
}

const COUNTRIES = ['All', 'Japan', 'Germany', 'Italy', 'United Kingdom', 'United States', 'China'];

interface BrandSearchMatch {
  brand: CarBrand;
  brandModels: CarModel[];
  matchedModels: CarModel[];
  matchedByBrand: boolean;
}

export function BrandDatabaseView({
  highlightedBrandId,
  onBrowseBrandCars,
  onOpenCar,
}: BrandDatabaseViewProps) {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('All');

  const results: BrandSearchMatch[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAR_BRANDS.map((brand) => {
      const brandModels = CAR_MODELS.filter((m) => m.brandId === brand.id);
      if (country !== 'All' && brand.originCountry !== country) return null;
      if (!q) {
        return { brand, brandModels, matchedModels: [], matchedByBrand: true };
      }

      const brandHaystack = [
        brand.englishName,
        brand.cantoneseName,
        brand.jyutping,
        ...brand.nicknames,
        brand.originCountry,
        brand.originCountryZh,
        brand.headquarters,
        ...brand.mainFactories,
        brand.hkReputation,
      ]
        .join(' ')
        .toLowerCase();

      const matchedByBrand = brandHaystack.includes(q);
      const matchedModels = brandModels.filter((m) => {
        const modelHaystack = [
          m.englishName,
          m.cantoneseName,
          m.jyutping,
          ...m.nicknames,
          m.category,
          m.manufacturedIn.country,
          m.manufacturedIn.plant,
          ...m.tags,
        ]
          .join(' ')
          .toLowerCase();
        return modelHaystack.includes(q);
      });

      if (!matchedByBrand && matchedModels.length === 0) return null;
      return { brand, brandModels, matchedModels, matchedByBrand };
    }).filter((item): item is BrandSearchMatch => item !== null);
  }, [query, country]);

  return (
    <section className="brands-section" aria-label="Car Brands">
      <div className="catalog-header">
        <div>
          <h1 className="section-heading">Car Brands ({CAR_BRANDS.length})</h1>
        </div>

        <label className="search-field search-field-wide" htmlFor="input-search-brands">
          <Search size={16} />
          <input
            id="input-search-brands"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brand or model (e.g. Jeep, Wrangler, 911, Alphard, 波子)..."
          />
        </label>
      </div>

      <div className="filter-pills-row">
        {COUNTRIES.map((c) => (
          <button
            key={c}
            type="button"
            className={`filter-pill ${country === c ? 'active' : ''}`}
            onClick={() => setCountry(c)}
          >
            <span>{c}</span>
          </button>
        ))}
      </div>

      <div className="brands-grid">
        {results.map(({ brand, brandModels, matchedModels }) => {
          const modelCount = brandModels.length;
          const isHighlighted = highlightedBrandId === brand.id;
          return (
            <article
              key={brand.id}
              id={`brand-card-${brand.id}`}
              className={`brand-card ${isHighlighted ? 'highlighted' : ''}`}
            >
              <div className="brand-card-top">
                <BrandLogo brandId={brand.id} brandName={brand.englishName} size={48} />
                <div className="brand-names">
                  <div className="brand-title-row">
                    <h2>{brand.englishName}</h2>
                    <span className="brand-flag">{brand.originFlag}</span>
                  </div>
                  <div className="brand-cantonese">
                    <span>{brand.cantoneseName}</span>
                    <code>/{brand.jyutping}/</code>
                  </div>
                </div>
              </div>

              {query.trim() && (matchedModels.length > 0 || brandModels.length > 0) && (
                <div className="matched-models-strip">
                  <span className="matched-models-label">
                    <Tag size={12} />{' '}
                    {matchedModels.length > 0 && matchedModels.length < brandModels.length
                      ? `Matched model${matchedModels.length > 1 ? 's' : ''}:`
                      : `All ${brand.englishName} models (${brandModels.length}):`}
                  </span>
                  <div className="matched-models-links">
                    {(matchedModels.length > 0 ? matchedModels : brandModels).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className="matched-model-chip"
                        onClick={() => onOpenCar(m.id)}
                      >
                        {m.englishName} →
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="nickname-row">
                <span className="nickname-label">Nicknames</span>
                {brand.nicknames.map((n) => (
                  <span key={n} className="nickname-tag">
                    {n}
                  </span>
                ))}
              </div>

              <div className="brand-meta-list">
                <div className="brand-meta-item">
                  <MapPin size={14} />
                  <span>
                    <strong>Brand From:</strong> {brand.originCountry} · {brand.headquarters}
                  </span>
                </div>
                <div className="brand-meta-item">
                  <Calendar size={14} />
                  <span>
                    <strong>Founded:</strong> {brand.foundedYear} · {brand.parentGroup}
                  </span>
                </div>
                <div className="brand-meta-item">
                  <Factory size={14} />
                  <span>
                    <strong>Made In:</strong> {brand.mainFactories.join(' · ')}
                  </span>
                </div>
              </div>

              <p className="brand-reputation">{brand.hkReputation}</p>

              <div className="brand-fun-fact">
                <Sparkles size={13} />
                <span>{brand.funFact}</span>
              </div>

              {modelCount > 0 && (
                <button
                  type="button"
                  className="btn-browse-brand"
                  onClick={() => onBrowseBrandCars(brand.id)}
                >
                  <span>
                    View {modelCount} {brand.englishName} Model{modelCount > 1 ? 's' : ''} in 3D
                  </span>
                  <ArrowUpRight size={15} />
                </button>
              )}
            </article>
          );
        })}
      </div>

      {results.length === 0 && (
        <div className="empty-state">
          <p>No brands or models matched &ldquo;{query}&rdquo;. Try &ldquo;Jeep&rdquo;, &ldquo;Wrangler&rdquo;, &ldquo;911&rdquo;, or &ldquo;Alphard&rdquo;.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery('');
              setCountry('All');
            }}
          >
            Reset Search
          </button>
        </div>
      )}
    </section>
  );
}
