import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  RefreshCw,
  X,
  BookOpen,
  History,
  Trash2,
  MapPin,
  Factory,
  Coins,
  Gem,
  AlertCircle,
} from 'lucide-react';
import { CarShowroom3D } from './CarShowroom3D';
import { BrandLogo } from './BrandLogo';
import type { IdentificationResult, SpottedEntry } from '../types';

interface CarSpotterProps {
  onOpenCarInDb: (carId: string) => void;
}

const STORAGE_KEY = 'carsnap-spotted-garage-v1';

const SAMPLE_PROMPTS = [
  { id: 'toyota-crown-comfort-taxi', label: 'HK Red Taxi', tag: 'Common' },
  { id: 'porsche-911-gt3', label: 'Porsche 911 GT3', tag: 'Rare' },
  { id: 'nissan-gtr-r35', label: 'Nissan GT-R R35', tag: 'Uncommon' },
  { id: 'mercedes-g63', label: 'Mercedes-AMG G 63', tag: 'Uncommon' },
  { id: 'pagani-zonda', label: 'Pagani Zonda', tag: 'Unicorn' },
];

async function compressImageToDataUrl(file: Blob, maxDimension = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        const scale = maxDimension / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.84));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode image'));
    };
    img.src = objectUrl;
  });
}

function makeSampleSvgThumbnail(title: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <rect width="320" height="200" fill="${bg}"/>
    <circle cx="260" cy="40" r="90" fill="rgba(255,255,255,0.08)"/>
    <text x="20" y="156" fill="#ffffff" font-family="sans-serif" font-weight="700" font-size="18">${title}</text>
    <text x="20" y="178" fill="rgba(255,255,255,0.75)" font-family="monospace" font-size="11">CARSNAP SAMPLE</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function CarSpotter({ onOpenCarInDb }: CarSpotterProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<IdentificationResult | null>(null);
  const [history, setHistory] = useState<SpottedEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SpottedEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 12)));
    } catch {
      // ignore storage quota issues
    }
  }, [history]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const saveToHistory = (thumb: string, res: IdentificationResult) => {
    if (!res.identified) return;
    const entry: SpottedEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      thumbnail: thumb,
      result: res,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 12));
  };

  const identifyImageDataUrl = async (dataUrl: string) => {
    setPreviewUrl(dataUrl);
    setApiError(null);
    setIsAnalyzing(true);
    try {
      const resp = await fetch('/api/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUrl }),
      });
      const json = (await resp.json()) as IdentificationResult & { error?: string };
      if (!resp.ok) {
        setApiError(json.error ?? 'Failed to identify photo.');
        setResult(null);
      } else {
        setResult(json);
        saveToHistory(dataUrl, json);
      }
    } catch {
      setApiError('Network error while contacting /api/identify.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setApiError('Please select a valid image file (JPG, PNG, WebP, HEIC).');
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      await identifyImageDataUrl(compressed);
    } catch {
      setApiError('Could not read that image file. Please try another photo.');
    }
  };

  const handleSampleIdentify = async (sampleId: string, label: string) => {
    setApiError(null);
    setIsAnalyzing(true);
    try {
      const resp = await fetch(`/api/identify?sampleCarId=${encodeURIComponent(sampleId)}`);
      const json = (await resp.json()) as IdentificationResult & { error?: string };
      if (!resp.ok) {
        setApiError(json.error ?? 'Failed to load sample car.');
      } else {
        const thumb = makeSampleSvgThumbnail(label, json.suggestedColor || '#1e2026');
        setPreviewUrl(thumb);
        setResult(json);
        saveToHistory(thumb, json);
      }
    } catch {
      setApiError('Unable to reach /api/identify.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const openLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError('Live webcam unavailable — opening device camera/photo picker instead.');
      cameraInputRef.current?.click();
    }
  };

  const closeLiveCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const captureFromWebcam = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const maxW = 1024;
    const scale = video.videoWidth > maxW ? maxW / video.videoWidth : 1;
    canvas.width = Math.round(video.videoWidth * scale) || 640;
    canvas.height = Math.round(video.videoHeight * scale) || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    closeLiveCamera();
    void identifyImageDataUrl(dataUrl);
  };

  const rarityBadgeClass = (tier: string) => {
    switch (tier) {
      case 'Unicorn':
        return 'rarity-unicorn';
      case 'Ultra-Rare':
        return 'rarity-ultra';
      case 'Rare':
        return 'rarity-rare';
      case 'Uncommon':
        return 'rarity-uncommon';
      default:
        return 'rarity-common';
    }
  };

  return (
    <section className="spotter-section" aria-label="AI Car Spotter">
      <div className="spotter-header">
        <div>
          <h1 className="section-heading">AI Spotter</h1>
          <p className="section-sub">
            Take or import a car photo to get its brand, model, HKD price, rarity, origin, and manufacturing country.
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        id="input-upload-car-photo"
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => void handleFileSelected(e.target.files?.[0])}
      />
      <input
        ref={cameraInputRef}
        id="input-capture-car-photo"
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => void handleFileSelected(e.target.files?.[0])}
      />

      {cameraOpen && (
        <div className="camera-modal">
          <div className="camera-frame">
            <video ref={videoRef} playsInline muted className="camera-video" />
            <div className="camera-reticle" aria-hidden="true" />
            <div className="camera-bar">
              <button type="button" className="btn-ghost" onClick={closeLiveCamera}>
                <X size={16} /> Cancel
              </button>
              <button
                type="button"
                id="btn-shutter-capture"
                className="btn-shutter"
                onClick={captureFromWebcam}
              >
                <Camera size={18} /> Capture & Identify
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className={`spotter-dropzone ${isDragging ? 'dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFileSelected(e.dataTransfer.files?.[0]);
        }}
      >
        <div className="dropzone-left">
          <div className="dropzone-actions">
            <button
              type="button"
              id="btn-take-photo"
              className="btn-primary"
              onClick={() => void openLiveCamera()}
              disabled={isAnalyzing}
            >
              <Camera size={17} />
              <span>Take Photo</span>
            </button>
            <button
              type="button"
              id="btn-import-photo"
              className="btn-secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing}
            >
              <Upload size={17} />
              <span>Import Photo</span>
            </button>
          </div>
          <p className="dropzone-hint">
            Drag & drop a photo here, or try a sample:
          </p>
          <div className="sample-chips">
            {SAMPLE_PROMPTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="sample-chip"
                onClick={() => void handleSampleIdentify(s.id, s.label)}
                disabled={isAnalyzing}
              >
                <Sparkles size={12} />
                <span>{s.label}</span>
                <span className="sample-tag">{s.tag}</span>
              </button>
            ))}
          </div>
          {cameraError && <p className="inline-note">{cameraError}</p>}
        </div>

        {previewUrl && (
          <div className="dropzone-preview">
            <img src={previewUrl} alt="Uploaded car preview" />
            {isAnalyzing && (
              <div className="analyzing-overlay">
                <RefreshCw size={22} className="spin" />
                <span>Identifying car…</span>
              </div>
            )}
          </div>
        )}
      </div>

      {apiError && (
        <div className="spotter-alert" role="alert">
          <AlertCircle size={18} />
          <div>
            <strong>AI Vision Notice</strong>
            <p>{apiError}</p>
          </div>
        </div>
      )}

      {result && !isAnalyzing && (
        <div className="spotter-result-card">
          <div className="result-top-row">
            <div>
              <div className="result-badges">
                <span className={`rarity-pill ${rarityBadgeClass(result.rarityTier)}`}>
                  {result.rarityTier}
                </span>
                <span className="confidence-pill">
                  {result.source === 'workers-ai'
                    ? `Workers AI · ${result.confidence}% match`
                    : `Sample · ${result.confidence}%`}
                </span>
              </div>

              <div className="result-brand-heading">
                <BrandLogo brandName={result.brand} size={36} />
                <h2 className="result-car-name">
                  {result.brand} {result.model}
                </h2>
              </div>

              <p className="result-cantonese">
                {result.brandCantonese} · {result.modelCantonese} ({result.generationYear})
              </p>

              {result.nicknames.length > 0 && (
                <div className="nickname-row">
                  <span className="nickname-label">Nicknames</span>
                  {result.nicknames.map((nick) => (
                    <span key={nick} className="nickname-tag">
                      {nick}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {result.matchedCarId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onOpenCarInDb(result.matchedCarId!)}
              >
                <BookOpen size={15} />
                <span>Open Full Profile</span>
              </button>
            )}
          </div>

          <div className="result-metrics-grid">
            <div className="metric-box">
              <div className="metric-head">
                <Coins size={15} />
                <span>Price (HKD)</span>
              </div>
              <div className="metric-value">{result.priceHKD}</div>
              <p className="metric-desc">{result.priceDetail}</p>
            </div>

            <div className="metric-box">
              <div className="metric-head">
                <Gem size={15} />
                <span>Rarity ({result.rarityScore}/100)</span>
              </div>
              <div className="rarity-bar-track">
                <div
                  className="rarity-bar-fill"
                  style={{ width: `${Math.max(8, result.rarityScore)}%` }}
                />
              </div>
              <p className="metric-desc">{result.rarityNote}</p>
            </div>

            <div className="metric-box">
              <div className="metric-head">
                <MapPin size={15} />
                <span>Brand From</span>
              </div>
              <div className="metric-value">{result.brandOrigin}</div>
            </div>

            <div className="metric-box">
              <div className="metric-head">
                <Factory size={15} />
                <span>Made In</span>
              </div>
              <div className="metric-value">{result.manufacturedIn}</div>
            </div>
          </div>

          <div className="result-story-row">
            <p>{result.summary}</p>
            {result.hkFunFact && (
              <div className="hk-fun-callout">
                <strong>Trivia:</strong> {result.hkFunFact}
              </div>
            )}
          </div>

          <div className="result-3d-wrap">
            <CarShowroom3D
              bodyType={result.bodyType}
              color={result.suggestedColor}
              carName={`${result.brand} ${result.model}`}
              cantoneseName={result.modelCantonese}
              turningRadiusM={result.turningRadiusM}
              compact
            />
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="garage-history">
          <div className="garage-head">
            <div className="garage-title">
              <History size={16} />
              <span>Spotted Garage ({history.length})</span>
            </div>
            <button
              type="button"
              className="btn-text-muted"
              onClick={() => setHistory([])}
            >
              <Trash2 size={14} /> Clear
            </button>
          </div>
          <div className="garage-strip">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                className="garage-card"
                onClick={() => {
                  setPreviewUrl(item.thumbnail);
                  setResult(item.result);
                }}
              >
                <img src={item.thumbnail} alt={item.result.model} />
                <div className="garage-meta">
                  <strong>{item.result.brand}</strong>
                  <span>{item.result.model}</span>
                  <small>{item.result.rarityTier}</small>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
