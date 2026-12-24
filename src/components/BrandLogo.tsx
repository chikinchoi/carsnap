import { useId } from 'react';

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
  const uid = useId().replace(/:/g, '');

  const chromeId = `${uid}-ch`;
  const chromeShadeId = `${uid}-cs`;
  const goldId = `${uid}-gd`;
  const redId = `${uid}-rd`;
  const blueId = `${uid}-bl`;
  const greenId = `${uid}-gn`;
  const orangeId = `${uid}-or`;
  const bgDarkId = `${uid}-bg`;
  const glossId = `${uid}-gl`;
  const clipBadgeId = `${uid}-cb`;
  const clipShieldId = `${uid}-sh`;

  return (
    <span
      className={`brand-logo-badge ${className}`}
      style={{ width: size, height: size }}
      title={label}
      aria-label={`${label} logo`}
    >
      <svg viewBox="0 0 64 64" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={chromeId} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor="#E5EAF1" />
            <stop offset="52%" stopColor="#9DA7B4" />
            <stop offset="76%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#7C8594" />
          </linearGradient>

          <linearGradient id={chromeShadeId} x1="52" y1="10" x2="14" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B4BCC8" />
            <stop offset="55%" stopColor="#5C6470" />
            <stop offset="100%" stopColor="#2F353F" />
          </linearGradient>

          <linearGradient id={goldId} x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF2B8" />
            <stop offset="32%" stopColor="#E7BF52" />
            <stop offset="65%" stopColor="#B88721" />
            <stop offset="100%" stopColor="#F0D175" />
          </linearGradient>

          <linearGradient id={redId} x1="12" y1="8" x2="52" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="45%" stopColor="#C8102E" />
            <stop offset="100%" stopColor="#7F0A1B" />
          </linearGradient>

          <linearGradient id={blueId} x1="14" y1="12" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F96FF" />
            <stop offset="55%" stopColor="#1C69D4" />
            <stop offset="100%" stopColor="#0E3B8A" />
          </linearGradient>

          <linearGradient id={greenId} x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#27794D" />
            <stop offset="55%" stopColor="#145333" />
            <stop offset="100%" stopColor="#0B311E" />
          </linearGradient>

          <linearGradient id={orangeId} x1="12" y1="22" x2="54" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9624" />
            <stop offset="55%" stopColor="#FF6B00" />
            <stop offset="100%" stopColor="#D64800" />
          </linearGradient>

          <radialGradient id={bgDarkId} cx="32" cy="18" r="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2A303B" />
            <stop offset="60%" stopColor="#181B21" />
            <stop offset="100%" stopColor="#0E1014" />
          </radialGradient>

          <linearGradient id={glossId} x1="32" y1="0" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <clipPath id={clipBadgeId}>
            <rect width="64" height="64" rx="14" />
          </clipPath>

          <clipPath id={clipShieldId}>
            <path d="M17 12.5 C25 10.5 39 10.5 47 12.5 C48.2 21 48 31 46 37.5 C43.6 45 36.8 50.8 32 53.5 C27.2 50.8 20.4 45 18 37.5 C16 31 15.8 21 17 12.5 Z" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipBadgeId})`}>
          {id === 'toyota' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              {/* Sculpted outer chrome oval with curved inner bevel */}
              <ellipse cx="32" cy="32.5" rx="23.5" ry="15.5" stroke={`url(#${chromeShadeId})`} strokeWidth="3.8" />
              <ellipse cx="32" cy="32" rx="23.2" ry="15.2" stroke={`url(#${chromeId})`} strokeWidth="2.8" />
              {/* Vertical overlapping curved ellipse */}
              <ellipse cx="32" cy="32.4" rx="6.8" ry="14.2" stroke={`url(#${chromeShadeId})`} strokeWidth="3.2" />
              <ellipse cx="32" cy="32" rx="6.6" ry="14" stroke={`url(#${chromeId})`} strokeWidth="2.3" />
              {/* Upper horizontal curved ellipse */}
              <ellipse cx="32" cy="24.5" rx="14.8" ry="5.4" stroke={`url(#${chromeShadeId})`} strokeWidth="3" />
              <ellipse cx="32" cy="24.2" rx="14.6" ry="5.1" stroke={`url(#${chromeId})`} strokeWidth="2.2" />
            </>
          )}

          {id === 'honda' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${redId})`} />
              {/* Curved trapezoid chrome surround */}
              <path
                d="M14.5 14.5 C24 12.6 40 12.6 49.5 14.5 C52.2 15.2 53 18.2 52.5 23 L50.6 42.5 C50 47.6 47.5 50 42.5 50.6 C36 51.3 28 51.3 21.5 50.6 C16.5 50 14 47.6 13.4 42.5 L11.5 23 C11 18.2 11.8 15.2 14.5 14.5 Z"
                stroke={`url(#${chromeId})`}
                strokeWidth="2.8"
                fill="rgba(0,0,0,0.12)"
              />
              {/* Sculpted curved-waist Honda H */}
              <path
                d="M19.5 19.5 C21.2 28 22.2 35.5 22.8 44.5 L27.3 44.5 C27.2 39 27.6 35.8 32 35.8 C36.4 35.8 36.8 39 36.7 44.5 L41.2 44.5 C41.8 35.5 42.8 28 44.5 19.5 L39.8 19.5 C38.8 25.4 37.8 29.8 36.5 31 C34.8 32.1 29.2 32.1 27.5 31 C26.2 29.8 25.2 25.4 24.2 19.5 Z"
                fill={`url(#${chromeId})`}
              />
            </>
          )}

          {id === 'nissan' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              <path
                d="M15 24.5 C18.5 15.5 24.8 12.5 32 12.5 C39.2 12.5 45.5 15.5 49 24.5"
                stroke={`url(#${chromeId})`}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M49 39.5 C45.5 48.5 39.2 51.5 32 51.5 C24.8 51.5 18.5 48.5 15 39.5"
                stroke={`url(#${chromeId})`}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M10.5 27.5 C21 26.6 43 26.6 53.5 27.5 L53.5 36.5 C43 37.4 21 37.4 10.5 36.5 Z"
                fill={`url(#${chromeId})`}
              />
              <text
                x="32"
                y="34.7"
                textAnchor="middle"
                fill="#14171D"
                fontSize="8.2"
                fontWeight="800"
                fontFamily="sans-serif"
                letterSpacing="1.2"
              >
                NISSAN
              </text>
            </>
          )}

          {id === 'lexus' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              <ellipse cx="32" cy="32.4" rx="23.5" ry="16.2" stroke={`url(#${chromeShadeId})`} strokeWidth="3.5" />
              <ellipse cx="32" cy="32" rx="23.2" ry="15.8" stroke={`url(#${chromeId})`} strokeWidth="2.6" />
              {/* Sweeping curved Lexus L ribbon */}
              <path
                d="M37.5 17.5 C34.5 17.5 32.5 19.2 30.2 22.8 L22.2 35.4 C20.4 38.2 21.8 41.2 25.4 41.2 L47.2 41.2 C48.4 39.6 49.4 38 50 36.6 L28.4 36.6 C27.2 36.6 26.8 35.6 27.6 34.2 L35.8 21.4 C36.8 19.8 37.8 18.5 39 17.6 Z"
                fill={`url(#${chromeId})`}
              />
            </>
          )}

          {id === 'subaru' && (
            <>
              <rect width="64" height="64" rx="14" fill="#0F2A6B" />
              <ellipse cx="32" cy="32" rx="24.5" ry="15.5" fill={`url(#${blueId})`} stroke={`url(#${chromeId})`} strokeWidth="2.6" />
              {/* 6-star curved Pleiades starbursts */}
              <path d="M21 22.5 C21.5 28.5 22.8 30 28.5 30.5 C22.8 31 21.5 32.5 21 38.5 C20.5 32.5 19.2 31 13.5 30.5 C19.2 30 20.5 28.5 21 22.5 Z" fill="#FFFFFF" />
              <path d="M33.5 22 C33.8 25.2 34.4 25.8 37.6 26.1 C34.4 26.4 33.8 27 33.5 30.2 C33.2 27 32.6 26.4 29.4 26.1 C32.6 25.8 33.2 25.2 33.5 22 Z" fill="#F8FAFC" />
              <path d="M42.5 21.8 C42.7 24.4 43.2 24.9 45.8 25.1 C43.2 25.3 42.7 25.8 42.5 28.4 C42.3 25.8 41.8 25.3 39.2 25.1 C41.8 24.9 42.3 24.4 42.5 21.8 Z" fill="#F8FAFC" />
              <path d="M38.5 27.6 C38.8 30.6 39.3 31.1 42.3 31.4 C39.3 31.7 38.8 32.2 38.5 35.2 C38.2 32.2 37.7 31.7 34.7 31.4 C37.7 31.1 38.2 30.6 38.5 27.6 Z" fill="#F8FAFC" />
              <path d="M46.5 29.4 C46.7 31.7 47.2 32.2 49.5 32.4 C47.2 32.6 46.7 33.1 46.5 35.4 C46.3 33.1 45.8 32.6 43.5 32.4 C45.8 32.2 46.3 31.7 46.5 29.4 Z" fill="#F8FAFC" />
              <path d="M32.5 33.4 C32.8 36.2 33.3 36.7 36.1 37 C33.3 37.3 32.8 37.8 32.5 40.6 C32.2 37.8 31.7 37.3 28.9 37 C31.7 36.7 32.2 36.2 32.5 33.4 Z" fill="#F8FAFC" />
            </>
          )}

          {id === 'mitsubishi' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              {/* Sculpted 3D faceted ruby diamonds */}
              <path d="M32 11.5 L39.2 25.2 L32 36.5 L24.8 25.2 Z" fill={`url(#${redId})`} />
              <path d="M32 11.5 L39.2 25.2 L32 36.5 Z" fill="rgba(0,0,0,0.22)" />
              <path d="M32 36.5 L23.5 36.5 L13.5 49.5 L22.8 49.5 Z" fill={`url(#${redId})`} />
              <path d="M32 36.5 L22.8 49.5 L13.5 49.5 Z" fill="rgba(0,0,0,0.22)" />
              <path d="M32 36.5 L40.5 36.5 L50.5 49.5 L41.2 49.5 Z" fill={`url(#${redId})`} />
              <path d="M32 36.5 L40.5 36.5 L50.5 49.5 Z" fill="rgba(255,255,255,0.12)" />
            </>
          )}

          {id === 'mazda' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              {/* Sculpted pinched-curve Mazda ring */}
              <path
                d="M32 15.2 C45.5 15.2 54.8 21.8 54.8 32 C54.8 42.2 45.5 48.8 32 48.8 C18.5 48.8 9.2 42.2 9.2 32 C9.2 21.8 18.5 15.2 32 15.2 Z"
                stroke={`url(#${chromeShadeId})`}
                strokeWidth="3.8"
              />
              <path
                d="M32 15 C45.4 15 54.6 21.6 54.6 31.8 C54.6 42 45.4 48.6 32 48.6 C18.6 48.6 9.4 42 9.4 31.8 C9.4 21.6 18.6 15 32 15 Z"
                stroke={`url(#${chromeId})`}
                strokeWidth="2.8"
              />
              {/* Swooping curved gull-wing M */}
              <path
                d="M11.6 25.4 C21.5 24.4 27.6 29.8 32 39.2 C36.4 29.8 42.5 24.4 52.4 25.4 C43.2 27.8 37.5 33.4 32 43.2 C26.5 33.4 20.8 27.8 11.6 25.4 Z"
                fill={`url(#${chromeId})`}
              />
            </>
          )}

          {id === 'suzuki' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              <path
                d="M21 20.5 C26.8 17.8 32.5 15.4 37.8 13.8 C40.8 16.4 43.6 18.8 46.2 21.2 C40.5 24.4 34.8 26.8 29.5 29 C35.5 31.6 41.2 34.4 46.2 37.4 L46.2 43.8 C39.8 46.8 33.2 49.4 26.2 51.2 C23.2 48.6 20.4 46.2 17.8 43.8 C23.5 40.6 29.2 38.2 34.5 36 C28.5 33.4 22.8 30.6 17.8 27.6 L17.8 21.8 Z"
                fill={`url(#${redId})`}
              />
              <path
                d="M21 20.5 C26.8 17.8 32.5 15.4 37.8 13.8 L44.6 19.8 C38 22.2 31.5 25 25 27.8 Z"
                fill="rgba(255,255,255,0.16)"
              />
            </>
          )}

          {id === 'porsche' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              <g clipPath={`url(#${clipShieldId})`}>
                <rect x="14" y="10" width="36" height="45" fill={`url(#${goldId})`} />
                {/* Red & black Stuttgart heraldic bars */}
                <path d="M32 19 H50 V22.5 H32 Z M32 25.8 H50 V29.3 H32 Z" fill="#B91C1C" />
                <path d="M32 22.5 H50 V25.8 H32 Z M32 29.3 H50 V32 H32 Z" fill="#18181B" />
                <path d="M14 32 H32 V35.5 H14 Z M14 38.8 H32 V42.3 H14 Z" fill="#B91C1C" />
                <path d="M14 35.5 H32 V38.8 H14 Z M14 42.3 H32 V46 H14 Z" fill="#18181B" />
                {/* Curved Württemberg antlers (top-left & bottom-right) */}
                <path d="M19 22 C22.5 21 26.5 21 29.5 22.2 M19.5 25.8 C23 24.8 26.8 24.8 29.5 26 M20.5 29.5 C23.5 28.5 26.8 28.5 29.5 29.6" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M34.5 35.2 C37.8 34.2 41.5 34.2 44.5 35.4 M34.5 39 C37.8 38 41.2 38 44 39.2 M34.5 42.8 C37.2 42 40.2 42 42.5 43" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
                {/* Top curved crest banner */}
                <path d="M15 11 H49 V18.5 C40 17.5 24 17.5 15 18.5 Z" fill={`url(#${goldId})`} stroke="#78520F" strokeWidth="0.9" />
                {/* Center Stuttgart golden escutcheon with curved rearing horse */}
                <path d="M26.5 25.5 C30 24.8 34 24.8 37.5 25.5 L37.5 34.2 C37.5 37.5 34.2 39.8 32 41 C29.8 39.8 26.5 37.5 26.5 34.2 Z" fill={`url(#${goldId})`} stroke="#18181B" strokeWidth="1.2" />
                <path d="M33.2 28.2 C31.8 28.6 31.2 30 30.2 31.2 C29.2 32.2 29.2 34 30 35.4 L29 37.6 L30.8 37.6 L32 35.4 L33.8 38 L35.2 37.5 L33.6 34.4 C34.8 33 35.2 30.5 34.4 28.8 Z" fill="#18181B" />
              </g>
              {/* Curved gold beveled shield rim */}
              <path
                d="M17 12.5 C25 10.5 39 10.5 47 12.5 C48.2 21 48 31 46 37.5 C43.6 45 36.8 50.8 32 53.5 C27.2 50.8 20.4 45 18 37.5 C16 31 15.8 21 17 12.5 Z"
                stroke={`url(#${goldId})`}
                strokeWidth="2.2"
              />
            </>
          )}

          {id === 'mercedes' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              {/* Outer 3D beveled chrome circle */}
              <circle cx="32" cy="32" r="21.5" stroke={`url(#${chromeShadeId})`} strokeWidth="3.8" />
              <circle cx="32" cy="32" r="21.2" stroke={`url(#${chromeId})`} strokeWidth="2.4" />
              <circle cx="32" cy="32" r="19" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
              {/* 3D 6-facet sculpted Mercedes star (bright/shaded pairs) */}
              {/* Top spoke */}
              <path d="M32 11.5 L32 32 L28.4 29.4 Z" fill="#FFFFFF" />
              <path d="M32 11.5 L35.6 29.4 L32 32 Z" fill={`url(#${chromeShadeId})`} />
              {/* Bottom-right spoke */}
              <path d="M49.8 42.3 L32 32 L35.6 29.4 Z" fill="#F1F5F9" />
              <path d="M49.8 42.3 L32 35.8 L32 32 Z" fill={`url(#${chromeShadeId})`} />
              {/* Bottom-left spoke */}
              <path d="M14.2 42.3 L32 35.8 L32 32 Z" fill="#E2E8F0" />
              <path d="M14.2 42.3 L28.4 29.4 L32 32 Z" fill={`url(#${chromeShadeId})`} />
            </>
          )}

          {id === 'bmw' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              <circle cx="32" cy="32" r="22.4" fill="#101318" stroke={`url(#${chromeId})`} strokeWidth="2.8" />
              <circle cx="32" cy="32" r="14.6" fill="#F8FAFC" />
              <path d="M32 17.4 A14.6 14.6 0 0 0 17.4 32 H32 Z" fill={`url(#${blueId})`} />
              <path d="M32 46.6 A14.6 14.6 0 0 0 46.6 32 H32 Z" fill={`url(#${blueId})`} />
              <circle cx="32" cy="32" r="14.6" stroke={`url(#${chromeId})`} strokeWidth="1.4" />
              {/* Curved domed glass reflection */}
              <path d="M18.5 26 C22 18.5 42 18.5 45.5 26 C40 22.5 24 22.5 18.5 26 Z" fill="rgba(255,255,255,0.28)" />
            </>
          )}

          {id === 'ferrari' && (
            <>
              <rect width="64" height="64" rx="14" fill="#1A1713" />
              <g clipPath={`url(#${clipShieldId})`}>
                <rect x="14" y="10" width="36" height="45" fill="#F5C800" />
                {/* Curved top Modena gloss */}
                <path d="M16 12 C26 10 38 10 48 12 L48 25 C39 20 25 20 16 25 Z" fill="rgba(255,255,255,0.18)" />
                {/* Italian tricolore brow */}
                <rect x="15" y="11" width="11.4" height="5" fill="#15803D" />
                <rect x="26.4" y="11" width="11.2" height="5" fill="#FFFFFF" />
                <rect x="37.6" y="11" width="11.4" height="5" fill="#DC2626" />
                {/* Fluid Bezier-curved Prancing Horse */}
                <path
                  d="M35.8 20 C33.5 20.6 32.5 22.2 31.2 24 C29.5 25.5 26.8 26.2 25.2 28.4 C27 28.2 28.4 28.6 29.2 29.4 C26.6 31.2 24.4 33.4 24.8 37.2 C25 38.8 23.6 41.2 22.4 43.8 L25.6 44.4 C27 42 28.2 39.6 29.4 38.6 C30.6 40.6 31.8 43.2 33.4 45.8 L36.6 45 C35.2 42 34 39.2 34.4 36.8 C36.6 35.2 38.4 33.4 39.2 30.8 C40.4 31.6 41.6 32.8 42.4 34.2 C43 31.4 41.4 28.2 39.4 26.6 C39.8 24.2 38.8 21.2 36.8 20.2 Z"
                  fill="#121212"
                />
              </g>
              <path
                d="M17 12.5 C25 10.5 39 10.5 47 12.5 C48.2 21 48 31 46 37.5 C43.6 45 36.8 50.8 32 53.5 C27.2 50.8 20.4 45 18 37.5 C16 31 15.8 21 17 12.5 Z"
                stroke="#B88914"
                strokeWidth="1.8"
              />
            </>
          )}

          {id === 'lamborghini' && (
            <>
              <rect width="64" height="64" rx="14" fill="#161411" />
              <path
                d="M17 12.5 C25 10.5 39 10.5 47 12.5 C48.2 21 48 31 46 37.5 C43.6 45 36.8 50.8 32 53.5 C27.2 50.8 20.4 45 18 37.5 C16 31 15.8 21 17 12.5 Z"
                fill="#0D0D0E"
                stroke={`url(#${goldId})`}
                strokeWidth="2.6"
              />
              {/* Muscular Bezier-curved golden Charging Bull */}
              <path
                d="M21.8 36.2 C22.8 31.5 25.8 28.2 30.4 27.2 C33.5 26.5 36.8 26.8 39.2 25.4 C40.8 24.5 41.8 23.2 42.6 22 C43 24.2 42.4 26.2 41.2 27.6 C42.8 28.4 43.4 30.4 42.6 32.2 C41.2 32.6 40.4 33.8 41.6 36.4 L43.4 39.2 L39.8 40.2 C38.2 38.4 36.8 36.2 35.2 35.8 C32.6 35.4 30.6 36.2 29.4 37.4 L28.4 42.4 L25.2 41.8 C25.6 39.4 25.4 37.6 24.4 36.8 C22.8 38.4 21.8 40.4 21.2 42.4 C19.8 40.4 20.4 37.8 21.8 36.2 Z"
                fill={`url(#${goldId})`}
              />
              {/* Whipping curved tail */}
              <path d="M23.2 32.2 C20.4 30.8 19.6 28.2 21.8 26.8" stroke={`url(#${goldId})`} strokeWidth="1.5" strokeLinecap="round" />
            </>
          )}

          {id === 'pagani' && (
            <>
              <rect width="64" height="64" rx="14" fill="#171E28" />
              <ellipse cx="32" cy="32" rx="24.5" ry="13.5" fill="#222D3C" stroke={`url(#${chromeId})`} strokeWidth="2.6" />
              <ellipse cx="32" cy="32" rx="21.2" ry="10.4" stroke="rgba(226,232,240,0.35)" strokeWidth="1" />
              <text
                x="32"
                y="35.6"
                textAnchor="middle"
                fill={`url(#${chromeId})`}
                fontSize="10"
                fontWeight="800"
                fontFamily="serif"
                letterSpacing="1.2"
              >
                PAGANI
              </text>
            </>
          )}

          {id === 'rolls-royce' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              <rect x="17" y="10" width="30" height="44" rx="4.5" fill={`url(#${chromeId})`} stroke="#6B7280" strokeWidth="1.2" />
              <rect x="20" y="18" width="24" height="28" rx="1.5" fill="#121318" />
              <text x="27.2" y="36.5" textAnchor="middle" fill={`url(#${chromeId})`} fontSize="16" fontWeight="800" fontFamily="serif">
                R
              </text>
              <text x="36.8" y="40.8" textAnchor="middle" fill={`url(#${chromeId})`} fontSize="16" fontWeight="800" fontFamily="serif">
                R
              </text>
            </>
          )}

          {id === 'mclaren' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              {/* Fluid sweeping curved McLaren speedmark */}
              <path
                d="M11 41.2 C22.5 27.4 40.8 19.2 53.6 22.8 C45.2 26.4 38.2 33.4 33.4 41.5 C36.6 32.4 31.8 29.8 11 41.2 Z"
                fill={`url(#${orangeId})`}
              />
              <path
                d="M15.5 37.8 C25.5 27.6 40.5 21.8 50.8 23.2"
                stroke="rgba(255,230,190,0.55)"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </>
          )}

          {id === 'land-rover' && (
            <>
              <rect width="64" height="64" rx="14" fill="#0F1F16" />
              <ellipse cx="32" cy="32" rx="24.5" ry="15.4" fill={`url(#${greenId})`} stroke={`url(#${chromeId})`} strokeWidth="2.6" />
              <ellipse cx="32" cy="32" rx="21.2" ry="12.2" stroke="rgba(226,232,240,0.4)" strokeWidth="1" />
              <text x="32" y="30" textAnchor="middle" fill="#F8FAFC" fontSize="8.4" fontWeight="800" fontFamily="sans-serif" letterSpacing="0.9">
                LAND
              </text>
              <text x="32" y="39.4" textAnchor="middle" fill="#F8FAFC" fontSize="8.4" fontWeight="800" fontFamily="sans-serif" letterSpacing="0.9">
                ROVER
              </text>
            </>
          )}

          {id === 'mini' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              {/* Gracefully curved upward-sweeping MINI wings */}
              <path
                d="M7 25.5 C12 24.4 17 25.2 22 27.2 M9.5 30.8 C14 30.2 18 30.8 21.5 32 M12.5 36 C16 35.6 19 35.8 22 36.2"
                stroke={`url(#${chromeId})`}
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="M57 25.5 C52 24.4 47 25.2 42 27.2 M54.5 30.8 C50 30.2 46 30.8 42.5 32 M51.5 36 C48 35.6 45 35.8 42 36.2"
                stroke={`url(#${chromeId})`}
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <circle cx="32" cy="32" r="11.2" fill="#0F1116" stroke={`url(#${chromeId})`} strokeWidth="2.8" />
              <text x="32" y="34.8" textAnchor="middle" fill="#F8FAFC" fontSize="7.4" fontWeight="800" fontFamily="sans-serif" letterSpacing="0.4">
                MINI
              </text>
            </>
          )}

          {id === 'tesla' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              {/* Curved upper brow arc */}
              <path d="M12.5 18.2 C24.5 12.6 39.5 12.6 51.5 18.2 L48.8 21.2 C38.5 16.4 25.5 16.4 15.2 21.2 Z" fill={`url(#${redId})`} />
              {/* Sculpted curved-shoulder Tesla T stem */}
              <path
                d="M17.2 24 C26 20.4 38 20.4 46.8 24 C45.2 25.8 43.4 27 41.2 27.2 C38.6 27.4 36.4 27.2 35.2 28.4 C34.2 34.8 33.4 43.5 32 51.8 C30.6 43.5 29.8 34.8 28.8 28.4 C27.6 27.2 25.4 27.4 22.8 27.2 C20.6 27 18.8 25.8 17.2 24 Z"
                fill={`url(#${redId})`}
              />
            </>
          )}

          {id === 'byd' && (
            <>
              <rect width="64" height="64" rx="14" fill="#111C2D" />
              {/* Sleek modern curved ribbon BYD mark */}
              <path
                d="M11 24.5 H20 C22.8 24.5 24.2 26 24.2 28 C24.2 29.8 23 31 21.4 31.6 C23.4 32.2 24.8 33.6 24.8 35.8 C24.8 38.2 23 39.5 20.2 39.5 H11"
                stroke={`url(#${chromeId})`}
                strokeWidth="3.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M12 31.8 H20.5" stroke={`url(#${chromeId})`} strokeWidth="2.6" strokeLinecap="round" />
              <path
                d="M27.6 24.5 C29.8 28.4 31.2 30.8 32.4 32.6 C33.6 30.8 35 28.4 37.2 24.5 M32.4 32.6 V39.5"
                stroke={`url(#${chromeId})`}
                strokeWidth="3.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M41.5 24.5 H47.2 C51.6 24.5 54 27.6 54 32 C54 36.4 51.6 39.5 47.2 39.5 H41.5"
                stroke={`url(#${chromeId})`}
                strokeWidth="3.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {id === 'jeep' && (
            <>
              <rect width="64" height="64" rx="14" fill="#23301E" />
              {/* Curved hood brow line */}
              <path d="M11 19.5 C24 17.2 40 17.2 53 19.5" stroke={`url(#${chromeId})`} strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
              {/* Round chrome headlamps with lens ring */}
              <circle cx="13.5" cy="30" r="5.2" stroke={`url(#${chromeId})`} strokeWidth="2.4" fill="rgba(255,255,255,0.08)" />
              <circle cx="13.5" cy="30" r="2" fill="rgba(255,255,255,0.35)" />
              <circle cx="50.5" cy="30" r="5.2" stroke={`url(#${chromeId})`} strokeWidth="2.4" fill="rgba(255,255,255,0.08)" />
              <circle cx="50.5" cy="30" r="2" fill="rgba(255,255,255,0.35)" />
              {[22, 25.3, 28.6, 32, 35.4, 38.7, 42].map((x) => (
                <rect key={x} x={x - 1} y="22.5" width="2" height="15" rx="1" fill={`url(#${chromeId})`} />
              ))}
              <text x="32" y="51" textAnchor="middle" fill={`url(#${chromeId})`} fontSize="11" fontWeight="900" fontFamily="sans-serif" letterSpacing="1.2">
                Jeep
              </text>
            </>
          )}

          {id === 'bentley' && (
            <>
              <rect width="64" height="64" rx="14" fill="#111D18" />
              {/* Gracefully curved feathered chrome Bentley wings */}
              <path
                d="M6.5 23.5 C12.5 22.2 17.8 23.6 22.8 26.8 M8.5 28.2 C13.5 27.6 18 28.6 21.8 30.6 M11 32.8 C15 32.6 18.6 33.2 21.8 34.4 M14.5 37 C17.5 37 19.8 37.2 22.4 37.8"
                stroke={`url(#${chromeId})`}
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M57.5 23.5 C51.5 22.2 46.2 23.6 41.2 26.8 M55.5 28.2 C50.5 27.6 46 28.6 42.2 30.6 M53 32.8 C49 32.6 45.4 33.2 42.2 34.4 M49.5 37 C46.5 37 44.2 37.2 41.6 37.8"
                stroke={`url(#${chromeId})`}
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <ellipse cx="32" cy="32" rx="10.8" ry="13.2" fill="#0F1115" stroke={`url(#${chromeId})`} strokeWidth="2.6" />
              <text x="32" y="37.8" textAnchor="middle" fill={`url(#${chromeId})`} fontSize="16" fontWeight="800" fontFamily="serif">
                B
              </text>
            </>
          )}

          {id === 'aston-martin' && (
            <>
              <rect width="64" height="64" rx="14" fill="#0C221D" />
              {/* Gracefully arched Aston Martin silver wings */}
              <path
                d="M6 26.8 C17 24.2 47 24.2 58 26.8 C56 31.4 53.8 35.6 51.2 38.6 C41.5 37.4 22.5 37.4 12.8 38.6 C10.2 35.6 8 31.4 6 26.8 Z"
                fill={`url(#${chromeId})`}
              />
              <path d="M9.5 30.6 C21 29.2 43 29.2 54.5 30.6 M11.5 34.4 C22 33.2 42 33.2 52.5 34.4" stroke="#0C221D" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M20 26.6 C26 25.8 38 25.8 44 26.6 L43 31.8 C37 31.2 27 31.2 21 31.8 Z" fill={`url(#${greenId})`} />
              <text x="32" y="30.6" textAnchor="middle" fill="#F8FAFC" fontSize="4.6" fontWeight="800" fontFamily="sans-serif" letterSpacing="0.5">
                ASTON
              </text>
            </>
          )}

          {id === 'maserati' && (
            <>
              <rect width="64" height="64" rx="14" fill="#0E1A33" />
              {/* Ornate curved Neptune Trident */}
              <path
                d="M32 12.5 V49.5 M32 12.5 C30 15.2 28.6 17.5 27.6 19.6 M32 12.5 C34 15.2 35.4 17.5 36.4 19.6"
                stroke={`url(#${chromeId})`}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M19.5 19.5 C19.2 27 19.6 32.8 23.2 36 C25.8 38.2 28.8 38.6 32 38.6 C35.2 38.6 38.2 38.2 40.8 36 C44.4 32.8 44.8 27 44.5 19.5"
                stroke={`url(#${chromeId})`}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path d="M19.5 19.5 C17.8 21.8 16.8 23.6 16.2 25.4 M44.5 19.5 C46.2 21.8 47.2 23.6 47.8 25.4" stroke={`url(#${chromeId})`} strokeWidth="2.4" strokeLinecap="round" />
              <path d="M23.5 49.5 C28 47.8 36 47.8 40.5 49.5" stroke={`url(#${chromeId})`} strokeWidth="3" strokeLinecap="round" />
            </>
          )}

          {id === 'audi' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              {[16.4, 26.8, 37.2, 47.6].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="32.4" r="8.2" stroke={`url(#${chromeShadeId})`} strokeWidth="3.2" />
                  <circle cx={cx} cy="32" r="8.1" stroke={`url(#${chromeId})`} strokeWidth="2.2" />
                </g>
              ))}
            </>
          )}

          {id === 'volkswagen' && (
            <>
              <rect width="64" height="64" rx="14" fill="#0D2246" />
              <circle cx="32" cy="32" r="21.2" stroke={`url(#${chromeId})`} strokeWidth="2.8" fill="rgba(255,255,255,0.03)" />
              <path d="M20.5 16.8 L32 36.8 L43.5 16.8" stroke={`url(#${chromeId})`} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M15.8 25.2 L26.2 46.8 L32 36.4 L37.8 46.8 L48.2 25.2" stroke={`url(#${chromeId})`} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}

          {id === 'generic' && (
            <>
              <rect width="64" height="64" rx="14" fill={`url(#${bgDarkId})`} />
              <circle cx="32" cy="32" r="17" stroke={`url(#${goldId})`} strokeWidth="3" />
              <circle cx="32" cy="32" r="5" fill={`url(#${goldId})`} />
            </>
          )}

          {/* Subtle curved glass reflection sweep & inner bevel rim across every emblem */}
          <path d="M0 0 H64 V24 C48 16 16 16 0 24 Z" fill={`url(#${glossId})`} />
          <rect x="0.8" y="0.8" width="62.4" height="62.4" rx="13.2" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
        </g>
      </svg>
    </span>
  );
}
