import { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Factory,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Star,
  Volume2,
  X,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Box,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CarShowroom3D } from './CarShowroom3D';
import { CAR_BRANDS } from '../data/brands';
import { getCarPhotoUrl } from '../data/carPhotos';
import {
  getBrandPronunciation,
  getModelPronunciation,
  speakCarName,
} from '../data/pronunciations';
import type { BrandModelSummary, CarBrand, PaintSwatch } from '../types';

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

interface Active3DPreview {
  brand: CarBrand;
  model: BrandModelSummary;
}

function makeDefaultSwatches(primaryHex: string): PaintSwatch[] {
  const base: PaintSwatch[] = [
    { name: 'Signature', hex: primaryHex },
    { name: 'Pearl White', hex: '#EFECE6' },
    { name: 'Obsidian Black', hex: '#1A1C21' },
    { name: 'Racing Red', hex: '#C8221D' },
  ];
  const seen = new Set<string>();
  return base.filter((s) => {
    const k = s.hex.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function BrandDatabaseView({
  highlightedBrandId,
  onBrowseBrandCars,
  onOpenCar,
}: BrandDatabaseViewProps) {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('All');
  const [priceOrder, setPriceOrder] = useState<'desc' | 'asc'>('desc'); // High -> Low default
  const [expandedBrandIds, setExpandedBrandIds] = useState<Record<string, boolean>>({});
  const [preview3D, setPreview3D] = useState<Active3DPreview | null>(null);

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
        getBrandPronunciation(brand.id),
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
        const modelHaystack = [
          m.name,
          m.cantonese ?? '',
          m.type,
          m.highlight,
          m.priceHKD,
          getModelPronunciation(m.name),
        ]
          .join(' ')
          .toLowerCase();
        return modelHaystack.includes(q);
      });

      if (!matchedByBrand && matchedModels.length === 0) return null;
      return { brand, matchedByBrand, matchedModels };
    }).filter((item): item is BrandSearchMatch => item !== null);
  }, [query, country]);

  const sortModelsByPrice = (models: BrandModelSummary[]) =>
    [...models].sort((a, b) =>
      priceOrder === 'desc' ? b.priceSortHKD - a.priceSortHKD : a.priceSortHKD - b.priceSortHKD
    );

  return (
    <section className="brands-section" aria-label="Car Brands">
      <div className="catalog-header">
        <label className="search-field search-field-wide" htmlFor="input-search-brands">
          <Search size={16} />
          <input
            id="input-search-brands"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brand or model..."
          />
        </label>
      </div>

      {/* Country Flag Filter Bar + Price Sort Toggle */}
      <div className="brands-toolbar-row">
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

        <button
          type="button"
          id="btn-toggle-brand-price-sort"
          className="btn-price-sort"
          onClick={() => setPriceOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
          title="Sort models by price"
        >
          {priceOrder === 'desc' ? <ArrowDownWideNarrow size={14} /> : <ArrowUpNarrowWide size={14} />}
          <span>{priceOrder === 'desc' ? 'High → Low' : 'Low → High'}</span>
        </button>
      </div>

      <div className="brands-grid">
        {results.map(({ brand, matchedByBrand, matchedModels }) => {
          const isHighlighted = highlightedBrandId === brand.id;
          const isSearching = query.trim().length > 0;
          const isExpanded = Boolean(expandedBrandIds[brand.id]);
          const brandPron = getBrandPronunciation(brand.id);

          const rawDisplayModels: BrandModelSummary[] = isSearching
            ? matchedByBrand || isExpanded
              ? brand.allModels
              : matchedModels
            : isExpanded
              ? brand.allModels
              : [];

          const modelsToDisplay = sortModelsByPrice(rawDisplayModels);
          const famousCount = brand.allModels.filter((m) => m.carId).length;

          return (
            <article
              key={brand.id}
              id={`brand-card-${brand.id}`}
              className={`brand-card ${isHighlighted ? 'highlighted' : ''}`}
            >
              <div className="brand-card-top">
                <BrandLogo brandId={brand.id} brandName={brand.englishName} size={44} />
                <div className="brand-names">
                  <div className="brand-title-row">
                    <div className="name-with-pron">
                      <h2>{brand.englishName}</h2>
                      {brandPron && (
                        <button
                          type="button"
                          className="pron-pill"
                          onClick={() => speakCarName(brand.englishName)}
                          title={`Pronounce ${brand.englishName}`}
                        >
                          <span>/{brandPron}/</span>
                          <Volume2 size={11} />
                        </button>
                      )}
                    </div>
                    <span className="brand-flag">{brand.originFlag}</span>
                  </div>
                  <div className="brand-cantonese">
                    <span>{brand.cantoneseName}</span>
                    <div className="inline-nicknames">
                      {brand.nicknames.slice(0, 2).map((n) => (
                        <span key={n} className="nickname-tag">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="brand-meta-list">
                <div className="brand-meta-item">
                  <MapPin size={13} />
                  <span>
                    {brand.originCountry} · {brand.foundedYear}
                  </span>
                </div>
                <div className="brand-meta-item">
                  <Factory size={13} />
                  <span>{brand.mainFactories.slice(0, 2).join(' · ')}</span>
                </div>
              </div>

              {/* Full Model Lineup Sorted by Price with 3D Preview for EVERY Model */}
              {modelsToDisplay.length > 0 && (
                <div className="brand-models-list">
                  <div className="brand-models-header">
                    <span>
                      {isSearching && !matchedByBrand && !isExpanded
                        ? `${modelsToDisplay.length} Match${modelsToDisplay.length > 1 ? 'es' : ''}`
                        : `${brand.allModels.length} Models`}
                    </span>
                    {isSearching && !matchedByBrand && brand.allModels.length > matchedModels.length && (
                      <button
                        type="button"
                        className="btn-inline-expand"
                        onClick={() => toggleExpand(brand.id)}
                      >
                        {isExpanded ? 'Matched' : `All ${brand.allModels.length}`}
                      </button>
                    )}
                  </div>

                  <div className="brand-model-items">
                    {modelsToDisplay.map((m) => {
                      const modelPron = getModelPronunciation(m.name);
                      return (
                        <div key={m.name} className="brand-model-row">
                          <div className="brand-model-top">
                            <div className="brand-model-name-wrap">
                              <strong>{m.name}</strong>
                              {modelPron && (
                                <button
                                  type="button"
                                  className="pron-pill pron-pill-sm"
                                  onClick={() => speakCarName(`${brand.englishName} ${m.name}`)}
                                  title={`Pronounce ${m.name}`}
                                >
                                  <span>/{modelPron}/</span>
                                  <Volume2 size={10} />
                                </button>
                              )}
                              {m.cantonese && <span className="brand-model-zh">{m.cantonese}</span>}
                            </div>

                            <div className="brand-model-right">
                              <span className="brand-model-price">{m.priceHKD}</span>
                              <button
                                type="button"
                                className="btn-model-3d"
                                onClick={() => setPreview3D({ brand, model: m })}
                                title={`Photo & 3D: ${brand.englishName} ${m.name}`}
                              >
                                <Box size={11} />
                                <span>View</span>
                              </button>
                            </div>
                          </div>

                          <div className="brand-model-sub-badges">
                            <span className="brand-model-type">{m.type}</span>
                            {m.famous && (
                              <span className="brand-model-famous">
                                <Star size={10} /> Famous
                              </span>
                            )}
                          </div>

                          <p className="brand-model-highlight">{m.highlight}</p>
                        </div>
                      );
                    })}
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
                      {isExpanded ? 'Hide' : `${brand.allModels.length} Models`}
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
                    <span>{famousCount} Famous</span>
                    <ArrowUpRight size={14} />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive 3D Preview Modal for ANY of the 158 Brand Models */}
      {preview3D && (
        <div
          className="model-3d-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${preview3D.brand.englishName} ${preview3D.model.name} 3D Preview`}
          onClick={() => setPreview3D(null)}
        >
          <div className="model-3d-modal" onClick={(e) => e.stopPropagation()}>
            <div className="model-3d-modal-head">
              <div className="model-3d-modal-title">
                <BrandLogo
                  brandId={preview3D.brand.id}
                  brandName={preview3D.brand.englishName}
                  size={30}
                />
                <div>
                  <div className="name-with-pron">
                    <h3>
                      {preview3D.brand.englishName} {preview3D.model.name}
                    </h3>
                    <button
                      type="button"
                      className="pron-pill"
                      onClick={() =>
                        speakCarName(`${preview3D.brand.englishName} ${preview3D.model.name}`)
                      }
                      title="Listen to pronunciation"
                    >
                      <span>
                        /{getBrandPronunciation(preview3D.brand.id)}{' '}
                        {getModelPronunciation(preview3D.model.name)}/
                      </span>
                      <Volume2 size={11} />
                    </button>
                  </div>
                  <div className="model-3d-modal-sub">
                    <span>{preview3D.model.cantonese ?? preview3D.brand.cantoneseName}</span>
                    <span>·</span>
                    <strong className="mono-price">{preview3D.model.priceHKD}</strong>
                    <span>·</span>
                    <span>{preview3D.model.type}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                id="btn-close-3d-modal"
                className="icon-ctrl-btn"
                onClick={() => setPreview3D(null)}
                aria-label="Close 3D preview"
              >
                <X size={16} />
              </button>
            </div>

            <CarShowroom3D
              bodyType={preview3D.model.bodyType}
              color={preview3D.model.color}
              carName={`${preview3D.brand.englishName} ${preview3D.model.name}`}
              cantoneseName={preview3D.model.cantonese ?? ''}
              brandId={preview3D.brand.id}
              modelId={preview3D.model.carId ?? preview3D.model.name}
              photoUrl={getCarPhotoUrl(preview3D.model.carId, preview3D.brand.id, preview3D.model.name)}
              turningRadiusM={5.6}
              swatches={makeDefaultSwatches(preview3D.model.color)}
              compact
            />

            <div className="model-3d-modal-foot">
              <p>{preview3D.model.highlight}</p>
              <div className="model-3d-modal-meta">
                <span>
                  {preview3D.brand.originFlag} From: {preview3D.brand.originCountry}
                </span>
                <span>Made in: {preview3D.brand.mainFactories[0]}</span>
                {preview3D.model.carId && (
                  <button
                    type="button"
                    className="btn-model-3d"
                    onClick={() => {
                      const targetId = preview3D.model.carId!;
                      setPreview3D(null);
                      onOpenCar(targetId);
                    }}
                  >
                    Open Full Famous Profile →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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
