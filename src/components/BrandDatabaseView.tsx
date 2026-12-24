import { useMemo, useState } from 'react';
import { Search, MapPin, Factory, Calendar, ArrowUpRight, Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CAR_BRANDS } from '../data/brands';
import { CAR_MODELS } from '../data/cars';

interface BrandDatabaseViewProps {
  highlightedBrandId: string | null;
  onBrowseBrandCars: (brandId: string) => void;
}

const COUNTRIES = ['All', 'Japan', 'Germany', 'Italy', 'United Kingdom', 'United States', 'China'];

export function BrandDatabaseView({
  highlightedBrandId,
  onBrowseBrandCars,
}: BrandDatabaseViewProps) {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('All');

  const filteredBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAR_BRANDS.filter((b) => {
      if (country !== 'All' && b.originCountry !== country) return false;
      if (!q) return true;
      const haystack = [
        b.englishName,
        b.cantoneseName,
        b.jyutping,
        ...b.nicknames,
        b.originCountry,
        b.originCountryZh,
        b.headquarters,
        ...b.mainFactories,
        b.hkReputation,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, country]);

  return (
    <section className="brands-section" aria-label="Car Brands">
      <div className="catalog-header">
        <div>
          <h1 className="section-heading">Car Brands ({CAR_BRANDS.length})</h1>
        </div>

        <label className="search-field" htmlFor="input-search-brands">
          <Search size={16} />
          <input
            id="input-search-brands"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 波子, 平治, 掃把佬, Italy..."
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
        {filteredBrands.map((brand) => {
          const modelCount = CAR_MODELS.filter((m) => m.brandId === brand.id).length;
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
    </section>
  );
}
