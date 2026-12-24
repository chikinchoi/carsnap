interface BrandLogoProps {
  brandId?: string;
  brandName?: string;
  size?: number;
  className?: string;
}

function resolveBrandId(brandId?: string, brandName?: string): string {
  if (brandId) return brandId.toLowerCase();
  const name = (brandName ?? '').toLowerCase();
  if (name.includes('toyota')) return 'toyota';
  if (name.includes('honda')) return 'honda';
  if (name.includes('nissan')) return 'nissan';
  if (name.includes('lexus')) return 'lexus';
  if (name.includes('subaru')) return 'subaru';
  if (name.includes('mitsubishi')) return 'mitsubishi';
  if (name.includes('mazda')) return 'mazda';
  if (name.includes('suzuki')) return 'suzuki';
  if (name.includes('porsche')) return 'porsche';
  if (name.includes('mercedes') || name.includes('benz') || name.includes('amg')) return 'mercedes';
  if (name.includes('bmw')) return 'bmw';
  if (name.includes('ferrari')) return 'ferrari';
  if (name.includes('lamborghini')) return 'lamborghini';
  if (name.includes('pagani')) return 'pagani';
  if (name.includes('rolls')) return 'rolls-royce';
  if (name.includes('mclaren')) return 'mclaren';
  if (name.includes('land rover') || name.includes('defender')) return 'land-rover';
  if (name.includes('mini')) return 'mini';
  if (name.includes('tesla')) return 'tesla';
  if (name.includes('byd')) return 'byd';
  if (name.includes('jeep') || name.includes('wrangler')) return 'jeep';
  if (name.includes('bentley')) return 'bentley';
  if (name.includes('aston')) return 'aston-martin';
  if (name.includes('maserati')) return 'maserati';
  if (name.includes('audi')) return 'audi';
  if (name.includes('volkswagen') || name === 'vw') return 'volkswagen';
  return 'generic';
}

export function BrandLogo({ brandId, brandName, size = 28, className = '' }: BrandLogoProps) {
  const id = resolveBrandId(brandId, brandName);
  const label = brandName ?? id;

  return (
    <span
      className={`brand-logo-badge ${className}`}
      style={{ width: size, height: size }}
      title={label}
      aria-label={`${label} logo`}
    >
      <svg viewBox="0 0 64 64" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
        {id === 'toyota' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1E2126" />
            <ellipse cx="32" cy="32" rx="23" ry="15" stroke="#E5E7EB" strokeWidth="3" />
            <ellipse cx="32" cy="32" rx="7" ry="14" stroke="#E5E7EB" strokeWidth="2.8" />
            <ellipse cx="32" cy="24.5" rx="15" ry="5.5" stroke="#E5E7EB" strokeWidth="2.6" />
          </>
        )}

        {id === 'honda' && (
          <>
            <rect width="64" height="64" rx="14" fill="#B91C1C" />
            <rect x="11" y="13" width="42" height="38" rx="9" stroke="#F8FAFC" strokeWidth="3" />
            <path
              d="M21 20 L24 44 M43 20 L40 44 M23 32 Q32 35 41 32"
              stroke="#F8FAFC"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </>
        )}

        {id === 'nissan' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1E2126" />
            <path d="M16 25 A17 17 0 0 1 48 25" stroke="#E5E7EB" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M48 39 A17 17 0 0 1 16 39" stroke="#E5E7EB" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="9" y="27.5" width="46" height="9" rx="2" fill="#E5E7EB" />
            <text x="32" y="34.5" textAnchor="middle" fill="#14161A" fontSize="8" fontWeight="800" fontFamily="sans-serif" letterSpacing="1">
              NISSAN
            </text>
          </>
        )}

        {id === 'lexus' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1B1E24" />
            <ellipse cx="32" cy="32" rx="23" ry="16" stroke="#E2D9C8" strokeWidth="3.2" />
            <path d="M35 19 L22 39 L47 39" stroke="#E2D9C8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {id === 'subaru' && (
          <>
            <rect width="64" height="64" rx="14" fill="#163A8A" />
            <ellipse cx="32" cy="32" rx="24" ry="15" stroke="#D1D9E6" strokeWidth="2.5" fill="#112C6B" />
            {/* 6-star Pleiades cluster */}
            <path d="M22 25 L23.5 29.5 L28 31 L23.5 32.5 L22 37 L20.5 32.5 L16 31 L20.5 29.5 Z" fill="#F8FAFC" />
            <circle cx="34" cy="26" r="2.2" fill="#F8FAFC" />
            <circle cx="42" cy="25" r="1.9" fill="#F8FAFC" />
            <circle cx="38" cy="31" r="2.1" fill="#F8FAFC" />
            <circle cx="45" cy="32" r="1.8" fill="#F8FAFC" />
            <circle cx="33" cy="36" r="2.2" fill="#F8FAFC" />
          </>
        )}

        {id === 'mitsubishi' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1B1E23" />
            <polygon points="32,12 39,26 32,37 25,26" fill="#E60012" />
            <polygon points="32,37 24,37 14,50 23,50" fill="#E60012" />
            <polygon points="32,37 40,37 50,50 41,50" fill="#E60012" />
          </>
        )}

        {id === 'mazda' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1D2026" />
            <ellipse cx="32" cy="32" rx="22" ry="17" stroke="#E5E7EB" strokeWidth="3.2" />
            <path d="M14 25 Q25 27 32 39 Q39 27 50 25" stroke="#E5E7EB" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          </>
        )}

        {id === 'suzuki' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1C1F26" />
            <path
              d="M21 20 L38 14 L46 21 L29 29 L46 37 L46 44 L26 51 L18 44 L35 36 L18 28 Z"
              fill="#E11D2E"
            />
          </>
        )}

        {id === 'porsche' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1A1B1E" />
            <path d="M16 11 H48 V34 C48 46 32 54 32 54 C32 54 16 46 16 34 Z" fill="#D4AF37" stroke="#F5E6B3" strokeWidth="2" />
            <rect x="19" y="19" width="13" height="12" fill="#D4AF37" />
            <rect x="32" y="19" width="13" height="12" fill="#B91C1C" />
            <rect x="19" y="31" width="13" height="12" fill="#B91C1C" />
            <rect x="32" y="31" width="13" height="12" fill="#18181B" />
            <path d="M27 28 H37 V36 L32 40 L27 36 Z" fill="#18181B" stroke="#D4AF37" strokeWidth="1.4" />
          </>
        )}

        {id === 'mercedes' && (
          <>
            <rect width="64" height="64" rx="14" fill="#171A20" />
            <circle cx="32" cy="32" r="21" stroke="#E5E7EB" strokeWidth="3" />
            <path d="M32 12 L35 30 L50 42 L32 35 L14 42 L29 30 Z" fill="#E5E7EB" />
          </>
        )}

        {id === 'bmw' && (
          <>
            <rect width="64" height="64" rx="14" fill="#14171C" />
            <circle cx="32" cy="32" r="22" fill="#111317" stroke="#D1D5DB" strokeWidth="2.8" />
            <circle cx="32" cy="32" r="14.5" fill="#F8FAFC" />
            <path d="M32 17.5 A14.5 14.5 0 0 0 17.5 32 H32 Z" fill="#1C69D4" />
            <path d="M32 46.5 A14.5 14.5 0 0 0 46.5 32 H32 Z" fill="#1C69D4" />
            <circle cx="32" cy="32" r="14.5" stroke="#111317" strokeWidth="1.5" />
          </>
        )}

        {id === 'ferrari' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1A1816" />
            <path d="M16 11 H48 V34 C48 47 32 54 32 54 C32 54 16 47 16 34 Z" fill="#F4C400" />
            <rect x="16" y="11" width="10.7" height="4.5" fill="#15803D" />
            <rect x="26.7" y="11" width="10.6" height="4.5" fill="#FFFFFF" />
            <rect x="37.3" y="11" width="10.7" height="4.5" fill="#DC2626" />
            {/* Stylized prancing horse silhouette */}
            <path
              d="M36 21 C34 22 33 25 31 27 C28 29 25 32 26 37 L23 44 L27 44 L30 38 L34 45 L38 45 L35 36 C38 33 40 29 39 24 Z"
              fill="#141414"
            />
          </>
        )}

        {id === 'lamborghini' && (
          <>
            <rect width="64" height="64" rx="14" fill="#181715" />
            <path d="M16 12 H48 V34 C48 46 32 54 32 54 C32 54 16 46 16 34 Z" fill="#111111" stroke="#D4AF37" strokeWidth="2.8" />
            {/* Stylized charging bull silhouette */}
            <path
              d="M23 36 L27 29 L35 28 L42 25 L40 31 L43 37 L38 39 L35 35 L29 36 L27 42 L23 41 Z"
              fill="#D4AF37"
            />
          </>
        )}

        {id === 'pagani' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1B222C" />
            <ellipse cx="32" cy="32" rx="24" ry="13" fill="#2A3544" stroke="#CBD5E1" strokeWidth="2.5" />
            <text x="32" y="35.5" textAnchor="middle" fill="#F1F5F9" fontSize="10" fontWeight="800" fontFamily="serif" letterSpacing="1">
              PAGANI
            </text>
          </>
        )}

        {id === 'rolls-royce' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1A1719" />
            <rect x="17" y="10" width="30" height="44" rx="3" fill="#F1EFEA" stroke="#9CA3AF" strokeWidth="2" />
            <rect x="20" y="18" width="24" height="28" fill="#18181B" />
            <text x="27" y="37" textAnchor="middle" fill="#F1EFEA" fontSize="16" fontWeight="800" fontFamily="serif">
              R
            </text>
            <text x="37" y="41" textAnchor="middle" fill="#F1EFEA" fontSize="16" fontWeight="800" fontFamily="serif">
              R
            </text>
          </>
        )}

        {id === 'mclaren' && (
          <>
            <rect width="64" height="64" rx="14" fill="#191B1F" />
            <path
              d="M12 40 C24 27 42 20 53 23 C45 27 38 34 34 40 C37 31 32 29 12 40 Z"
              fill="#FF6B00"
            />
          </>
        )}

        {id === 'land-rover' && (
          <>
            <rect width="64" height="64" rx="14" fill="#15241C" />
            <ellipse cx="32" cy="32" rx="24" ry="15" fill="#1B5E3A" stroke="#D1D5DB" strokeWidth="2.5" />
            <text x="32" y="30" textAnchor="middle" fill="#F8FAFC" fontSize="8.5" fontWeight="800" fontFamily="sans-serif" letterSpacing="0.8">
              LAND
            </text>
            <text x="32" y="39.5" textAnchor="middle" fill="#F8FAFC" fontSize="8.5" fontWeight="800" fontFamily="sans-serif" letterSpacing="0.8">
              ROVER
            </text>
          </>
        )}

        {id === 'mini' && (
          <>
            <rect width="64" height="64" rx="14" fill="#181B20" />
            <path d="M8 27 H21 M11 32 H21 M14 37 H22" stroke="#E5E7EB" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M43 27 H56 M43 32 H53 M42 37 H50" stroke="#E5E7EB" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="32" cy="32" r="11" fill="#111317" stroke="#E5E7EB" strokeWidth="2.8" />
            <text x="32" y="35" textAnchor="middle" fill="#F8FAFC" fontSize="7.5" fontWeight="800" fontFamily="sans-serif">
              MINI
            </text>
          </>
        )}

        {id === 'tesla' && (
          <>
            <rect width="64" height="64" rx="14" fill="#1A1618" />
            <path d="M13 18 Q32 12 51 18 L48 21 Q32 16 16 21 Z" fill="#E31937" />
            <path d="M18 24 Q32 20 46 24 L42 27 L35 27 L32 51 L29 27 L22 27 Z" fill="#E31937" />
          </>
        )}

        {id === 'byd' && (
          <>
            <rect width="64" height="64" rx="14" fill="#152030" />
            <text x="32" y="38" textAnchor="middle" fill="#F8FAFC" fontSize="17" fontWeight="900" fontFamily="sans-serif" letterSpacing="2">
              BYD
            </text>
          </>
        )}

        {id === 'jeep' && (
          <>
            <rect width="64" height="64" rx="14" fill="#2A3524" />
            <circle cx="13.5" cy="30" r="5" stroke="#F1F5F9" strokeWidth="2.4" />
            <circle cx="50.5" cy="30" r="5" stroke="#F1F5F9" strokeWidth="2.4" />
            {[22, 25.3, 28.6, 32, 35.4, 38.7, 42].map((x) => (
              <rect key={x} x={x - 1} y="22" width="2" height="16" rx="1" fill="#F1F5F9" />
            ))}
            <text x="32" y="51" textAnchor="middle" fill="#F1F5F9" fontSize="11" fontWeight="900" fontFamily="sans-serif" letterSpacing="1.2">
              Jeep
            </text>
          </>
        )}

        {id === 'bentley' && (
          <>
            <rect width="64" height="64" rx="14" fill="#16211D" />
            <path d="M7 25 L22 25 L20 30 L10 30 M11 33 L21 33 L20 37 L14 37" stroke="#E5E7EB" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M57 25 L42 25 L44 30 L54 30 M53 33 L43 33 L44 37 L50 37" stroke="#E5E7EB" strokeWidth="2.3" strokeLinecap="round" />
            <ellipse cx="32" cy="32" rx="11" ry="13" fill="#111317" stroke="#E5E7EB" strokeWidth="2.6" />
            <text x="32" y="38" textAnchor="middle" fill="#F8FAFC" fontSize="16" fontWeight="800" fontFamily="serif">
              B
            </text>
          </>
        )}

        {id === 'aston-martin' && (
          <>
            <rect width="64" height="64" rx="14" fill="#0F2A24" />
            <path d="M6 27 H58 L52 38 H12 Z" fill="#E5E7EB" />
            <path d="M10 30 H54 M12 34 H52" stroke="#0F2A24" strokeWidth="1.6" />
            <rect x="20" y="27" width="24" height="5" fill="#0E5A44" />
            <text x="32" y="31.2" textAnchor="middle" fill="#F8FAFC" fontSize="4.6" fontWeight="800" fontFamily="sans-serif" letterSpacing="0.5">
              ASTON
            </text>
          </>
        )}

        {id === 'maserati' && (
          <>
            <rect width="64" height="64" rx="14" fill="#121E38" />
            <path
              d="M32 13 V49 M32 13 L28 19 M32 13 L36 19 M20 20 V31 C20 36 25 38 32 38 C39 38 44 36 44 31 V20 M20 20 L17 25 M44 20 L47 25 M24 49 H40"
              stroke="#E5E7EB"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {id === 'audi' && (
          <>
            <rect width="64" height="64" rx="14" fill="#17191E" />
            <circle cx="16.5" cy="32" r="8.2" stroke="#E5E7EB" strokeWidth="2.4" />
            <circle cx="26.8" cy="32" r="8.2" stroke="#E5E7EB" strokeWidth="2.4" />
            <circle cx="37.2" cy="32" r="8.2" stroke="#E5E7EB" strokeWidth="2.4" />
            <circle cx="47.5" cy="32" r="8.2" stroke="#E5E7EB" strokeWidth="2.4" />
          </>
        )}

        {id === 'volkswagen' && (
          <>
            <rect width="64" height="64" rx="14" fill="#10274A" />
            <circle cx="32" cy="32" r="21" stroke="#F8FAFC" strokeWidth="3" />
            <path d="M21 17 L32 37 L43 17" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 25 L26 47 L32 36 L38 47 L48 25" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {id === 'generic' && (
          <>
            <rect width="64" height="64" rx="14" fill="#232730" />
            <circle cx="32" cy="32" r="17" stroke="#C9A566" strokeWidth="3" />
            <circle cx="32" cy="32" r="5" fill="#C9A566" />
          </>
        )}
      </svg>
    </span>
  );
}
