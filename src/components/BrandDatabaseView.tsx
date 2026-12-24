import { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Factory,
  Calendar,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Star,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CAR_BRANDS } from '../data/brands';
import type { BrandModelSummary, CarBrand } from '../types';

interface BrandDatabaseViewProps {
  highlightedBrandId: string | null;
  onBrowseBrandCars: (brandId: string) => void;
  onOpenCar: (carId: string) => void;
}

const COUNTRY_FILTERS = [
  { value: 'All', flag: 'All', label: 'All countries' },
  { value: 'Japan', flag: '🇯🇵', label: 'Japan' },
  { value: 'Germany', flag: '🇩🇪', label: 'Germany' },
  { value: 'Italy', flag: '🇮🇹', label: 'Italy' },
  { value: 'United Kingdom', flag: '🇬🇧', label: 'United Kingdom' },
  { value: 'United States', flag: '🇺🇸', label: 'United States' },
  { value: 'China', flag: '🇨🇳', label: 'China' },
];

interface BrandSearchMatch {
  brand: CarBrand;
  matchedByBrand: boolean;
  matchedModels: BrandModelSummary[];
}

export function BrandDatabaseView({
  highlightedBrandId,
  onBrowseBrandCars,
  onOpenCar,
}: BrandDatabaseViewProps) {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('All');
  const [expandedBrandIds, setExpandedBrandIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (brandId: string) => {
    setExpandedBrandIds((prev) => ({ ...prev, [brandId]: !prev[brandId] }));
  };

  const results: BrandSearchMatch[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAR_BRANDS.map((brand) => {
      if (country !== 'All' && brand.originCountry !== country) return null;
      if (!q) {
        return { brand, matchedByBrand: true, matchedModels: [] };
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
      ]
        .join(' ')
        .toLowerCase();

      const matchedByBrand = brandHaystack.includes(q);
      const matchedModels = brand.allModels.filter((m) => {
        const modelHaystack = [m.name, m.cantonese ?? '', m.type, m.highlight]
          .join(' ')
          .toLowerCase();
        return modelHaystack.includes(q);
      });

      if (!matchedByBrand && matchedModels.length === 0) return null;
      return { brand, matchedByBrand, matchedModels };
    }).filter((item): item is BrandSearchMatch => item !== null);
  }, [query, country]);

  const totalModelsCount = useMemo(
    () => CAR_BRANDS.reduce((sum, b) => sum + b.allModels.length, 0),
    []
  );

  return (
    <section className="brands-section" aria-label="Car Brands">
      <div className="catalog-header">
        <div>
          <h1 className="section-heading">
            Car Brands ({CAR_BRANDS.length}) · {totalModelsCount} Models
          </h1>
        </div>

        <label className="search-field search-field-wide" htmlFor="input-search-brands">
          <Search size={16} />
          <input
            id="input-search-brands"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any brand or model (famous or regular: Prius, Jeep, Tesla, RAV4...)"
          />
        </label>
      </div>

      {/* Country Flag Filter Bar */}
      <div className="filter-pills-row flag-filter-row" role="group" aria-label="Filter by country">
        {COUNTRY_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`filter-pill flag-pill ${country === item.value ? 'active' : ''}`}
            onClick={() => setCountry(item.value)}
            title={item.label}
            aria-label={item.label}
          >
            <span className={item.value === 'All' ? 'flag-all-text' : 'flag-emoji'}>
              {item.flag}
            </span>
          </button>
        ))}
      </div>

      <div className="brands-grid">
        {results.map(({ brand, matchedByBrand, matchedModels }) => {
          const isHighlighted = highlightedBrandId === brand.id;
          const isSearching = query.trim().length > 0;
          const isExpanded = Boolean(expandedBrandIds[brand.id]);

          // When searching a brand -> automatically show ALL models of that brand!
          // When searching a specific model (not brand name) -> show matched models first, with toggle for full lineup
          const modelsToDisplay: BrandModelSummary[] = isSearching
            ? matchedByBrand || isExpanded
              ? brand.allModels
              : matchedModels
            : isExpanded
              ? brand.allModels
              : [];

          const famousCount = brand.allModels.filter((m) => m.carId).length;

          return (
            <article
              key={brand.id}
              id={`brand-card-${brand.id}`}
              className={`brand-card ${isHighlighted ? 'highlighted' : ''}`}
            >
              <div className="brand-card-top">
                <BrandLogo brandId={brand.id} brandName={brand.englishName} size={46} />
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
                  <MapPin size={13} />
                  <span>
                    <strong>From:</strong> {brand.originCountry} · {brand.headquarters}
                  </span>
                </div>
                <div className="brand-meta-item">
                  <Calendar size={13} />
                  <span>
                    <strong>Founded:</strong> {brand.foundedYear} · {brand.parentGroup}
                  </span>
                </div>
                <div className="brand-meta-item">
                  <Factory size={13} />
                  <span>
                    <strong>Made In:</strong> {brand.mainFactories.join(' · ')}
                  </span>
                </div>
              </div>

              <p className="brand-reputation">{brand.hkReputation}</p>

              {/* Full Model Lineup with Highlighted Features */}
              {modelsToDisplay.length > 0 && (
                <div className="brand-models-list">
                  <div className="brand-models-header">
                    <span>
                      {isSearching && !matchedByBrand && !isExpanded
                        ? `Matched Model${modelsToDisplay.length > 1 ? 's' : ''} (${modelsToDisplay.length})`
                        : `All ${brand.englishName} Models (${brand.allModels.length})`}
                    </span>
                    {isSearching && !matchedByBrand && brand.allModels.length > matchedModels.length && (
                      <button
                        type="button"
                        className="btn-inline-expand"
                        onClick={() => toggleExpand(brand.id)}
                      >
                        {isExpanded ? 'Show matched only' : `Show all ${brand.allModels.length}`}
                      </button>
                    )}
                  </div>

                  <div className="brand-model-items">
                    {modelsToDisplay.map((m) => (
                      <div key={m.name} className="brand-model-row">
                        <div className="brand-model-top">
                          <div className="brand-model-name-wrap">
                            <strong>{m.name}</strong>
                            {m.cantonese && <span className="brand-model-zh">{m.cantonese}</span>}
                            <span className="brand-model-type">{m.type}</span>
                            {m.famous && (
                              <span className="brand-model-famous">
                                <Star size={10} /> Famous
                              </span>
                            )}
                          </div>
                          {m.carId && (
                            <button
                              type="button"
                              className="btn-model-3d"
                              onClick={() => onOpenCar(m.carId!)}
                            >
                              3D →
                            </button>
                          )}
                        </div>
                        <p className="brand-model-highlight">{m.highlight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="brand-card-actions">
                {(!isSearching || (!matchedByBrand && !isExpanded)) && (
                  <button
                    type="button"
                    className="btn-expand-models"
                    onClick={() => toggleExpand(brand.id)}
                  >
                    <span>
                      {isExpanded
                        ? `Hide Models`
                        : `All ${brand.allModels.length} ${brand.englishName} Models`}
                    </span>
                    {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                )}

                {famousCount > 0 && (
                  <button
                    type="button"
                    className="btn-browse-brand"
                    onClick={() => onBrowseBrandCars(brand.id)}
                  >
                    <span>{famousCount} in 3D</span>
                    <ArrowUpRight size={14} />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {results.length === 0 && (
        <div className="empty-state">
          <p>
            No brands or models matched &ldquo;{query}&rdquo;. Try &ldquo;Toyota&rdquo;, &ldquo;Prius&rdquo;,
            &ldquo;Jeep&rdquo;, &ldquo;Tesla&rdquo;, or &ldquo;Bentley&rdquo;.
          </p>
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
