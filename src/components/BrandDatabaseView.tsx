import { useMemo, useState } from 'react';
import { Search, MapPin, Factory, Calendar, ArrowUpRight, Sparkles } from 'lucide-react';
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
    <section className="brands-section" aria-label="Car Brands Encyclopedia">
      <div className="catalog-header">
        <div>
          <span className="section-eyebrow">MARQUE ARCHIVE · 全球車廠品牌圖鑑</span>
          <h2 className="section-heading">
            {CAR_BRANDS.length} Famous Car Brands in Hong Kong
          </h2>
          <p className="section-sub">
            Learn the real English names, authentic Hong Kong Cantonese translations (like 凌志, 平治, 萬事得),
            street slang nicknames (波子, 掃把佬, 牛頭牌), where each brand comes from, and where its factories actually sit.
          </p>
        </div>

        <label className="search-field" htmlFor="input-search-brands">
          <Search size={16} />
          <input
            id="input-search-brands"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 波子, 平治, 掃把佬, Italy, Austria..."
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
                <div
                  className="brand-monogram"
                  style={{ backgroundColor: brand.accentColor }}
                  aria-hidden="true"
                >
                  {brand.monogram}
                </div>
                <div className="brand-names">
                  <div className="brand-title-row">
                    <h3>{brand.englishName}</h3>
                    <span className="brand-flag">{brand.originFlag}</span>
                  </div>
                  <div className="brand-cantonese">
                    <span>{brand.cantoneseName}</span>
                    <code>/{brand.jyutping}/</code>
                  </div>
                </div>
              </div>

              <div className="nickname-row">
                <span className="nickname-label">HK 花名</span>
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
                    <strong>Brand From:</strong> {brand.originCountry} ({brand.originCountryZh}) ·{' '}
                    {brand.headquarters}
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
                    <strong>Main Plants:</strong> {brand.mainFactories.join(' · ')}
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
                    Inspect {modelCount} {brand.englishName} Model{modelCount > 1 ? 's' : ''} in 3D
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
