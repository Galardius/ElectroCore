import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import uiText from '../../content/ui.he.json';
import checklistsData from '../../data/checklists.json';
import contactsData from '../../data/contacts.json';
import equipmentData from '../../data/equipment.json';
import troubleshootingData from '../../data/troubleshooting.json';
import type {
  ChecklistTemplate,
  ContactEntry,
  EquipmentItem,
  RouteId,
  TroubleshootingEntry,
} from '../../domain/types';
import { renderBidiText } from '../../shared/renderBidiText';

interface QuickSearchResult {
  id: string;
  category: keyof typeof uiText.home.quickSearch.categories;
  title: string;
  subtitle: string;
  onSelect: () => void;
}

interface SpeechRecognitionResultLike {
  readonly 0: { readonly transcript: string };
}

interface SpeechRecognitionEventLike {
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
}

interface BrowserMediaCapabilities {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  BarcodeDetector?: new () => BarcodeDetectorLike;
}

export interface GlobalQuickSearchProps {
  onNavigate: (route: RouteId, query?: string) => void;
  onOpenInspection: (templateId: string) => void;
  onToast?: (message: string) => void;
}

const EQUIPMENT = equipmentData as EquipmentItem[];
const CHECKLISTS = checklistsData as ChecklistTemplate[];
const GUIDES = troubleshootingData as TroubleshootingEntry[];
const CONTACTS = (contactsData as ContactEntry[]).filter(
  (entry) => entry.id !== 'on-call-duty',
);
const MAX_QUICK_SEARCH_RESULTS = 10;

export function GlobalQuickSearch({
  onNavigate,
  onOpenInspection,
  onToast,
}: GlobalQuickSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanStatus, setScanStatus] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const stopVoice = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if recognition already ended
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopVoice();
      stopCamera();
    };
  }, [stopVoice, stopCamera]);

  useEffect(() => {
    if (!scanOpen) {
      stopCamera();
      return undefined;
    }

    let cancelled = false;
    let rafId = 0;

    const startCameraAndScan = async () => {
      const capabilities = window as unknown as BrowserMediaCapabilities;
      const DetectorCtor = capabilities.BarcodeDetector;

      if (!navigator.mediaDevices?.getUserMedia) {
        setScanStatus(uiText.home.quickSearch.scanUnsupported);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });

        if (cancelled) {
          for (const track of stream.getTracks()) track.stop();
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        if (!DetectorCtor) {
          setScanStatus(uiText.home.quickSearch.scanUnsupported);
          return;
        }

        const detector = new DetectorCtor();
        let lastCheckedAt = 0;

        const scanFrame = async (now: number) => {
          if (cancelled) return;
          if (
            now - lastCheckedAt > 250 &&
            videoRef.current &&
            videoRef.current.readyState >= 2
          ) {
            lastCheckedAt = now;
            try {
              const codes = await detector.detect(videoRef.current);
              const decoded = codes.find((c) => c.rawValue?.trim())?.rawValue?.trim();
              if (decoded) {
                setSearchQuery(decoded);
                setScanOpen(false);
                onToast?.(`${uiText.home.quickSearch.scanSuccessPrefix} ${decoded}`);
                return;
              }
            } catch {
              // Ignore transient frame detection errors
            }
          }
          rafId = window.requestAnimationFrame(scanFrame);
        };

        rafId = window.requestAnimationFrame(scanFrame);
      } catch {
        if (!cancelled) {
          setScanStatus(uiText.home.quickSearch.scanCameraDenied);
        }
      }
    };

    void startCameraAndScan();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      stopCamera();
    };
  }, [scanOpen, stopCamera, onToast]);

  const handleToggleVoice = () => {
    if (isListening) {
      stopVoice();
      return;
    }

    const capabilities = window as unknown as BrowserMediaCapabilities;
    const SpeechCtor =
      capabilities.SpeechRecognition ?? capabilities.webkitSpeechRecognition;

    if (!SpeechCtor) {
      onToast?.(uiText.home.quickSearch.voiceUnsupported);
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = 'he-IL';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const parts: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i];
          if (item?.[0]?.transcript) {
            parts.push(item[0].transcript);
          }
        }
        const transcript = parts.join(' ').trim();
        if (transcript) {
          setSearchQuery(transcript);
        }
      };

      recognition.onerror = () => {
        recognitionRef.current = null;
        setIsListening(false);
        onToast?.(uiText.home.quickSearch.voiceError);
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setScanOpen(false);
      setIsListening(true);
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      onToast?.(uiText.home.quickSearch.voiceError);
    }
  };

  const handleToggleScan = () => {
    if (isListening) {
      stopVoice();
    }
    setScanStatus(null);
    setScanOpen((prev) => !prev);
  };

  const handleScanImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const capabilities = window as unknown as BrowserMediaCapabilities;
    const DetectorCtor = capabilities.BarcodeDetector;
    if (!DetectorCtor) {
      onToast?.(uiText.home.quickSearch.scanUnsupported);
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const detector = new DetectorCtor();
      const codes = await detector.detect(bitmap);
      bitmap.close?.();
      const decoded = codes.find((c) => c.rawValue?.trim())?.rawValue?.trim();
      if (decoded) {
        setSearchQuery(decoded);
        setScanOpen(false);
        onToast?.(`${uiText.home.quickSearch.scanSuccessPrefix} ${decoded}`);
      } else {
        onToast?.(uiText.home.quickSearch.scanNoCodeFound);
      }
    } catch {
      onToast?.(uiText.home.quickSearch.scanNoCodeFound);
    }
  };

  const quickSearchResults = useMemo<QuickSearchResult[]>(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return [];

    const formMatches: QuickSearchResult[] = [];
    for (const form of CHECKLISTS) {
      const haystack = `${form.formCode} ${form.title} ${form.location}`.toLowerCase();
      if (haystack.includes(normalized)) {
        formMatches.push({
          id: `form-${form.id}`,
          category: 'inspection',
          title: form.title,
          subtitle: `${form.formCode} • ${form.location}`,
          onSelect: () => onOpenInspection(form.id),
        });
      }
      if (formMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    const deptMatches: QuickSearchResult[] = [];
    const matchedDepts = new Set<string>();
    for (const item of EQUIPMENT) {
      if (
        item.dept.trim() &&
        item.dept.toLowerCase().includes(normalized) &&
        !matchedDepts.has(item.dept)
      ) {
        matchedDepts.add(item.dept);
        deptMatches.push({
          id: `dept-${item.dept}`,
          category: 'department',
          title: item.dept,
          subtitle: item.domain,
          onSelect: () => onNavigate('equipment', item.dept),
        });
      }
      if (deptMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    const equipmentMatches: QuickSearchResult[] = [];
    for (const item of EQUIPMENT) {
      const haystack = `${item.name} ${item.group} ${item.vendor} ${item.notes}`.toLowerCase();
      if (haystack.includes(normalized)) {
        equipmentMatches.push({
          id: `eq-${item.id}`,
          category: 'equipment',
          title: item.name,
          subtitle: `${item.dept}${item.vendor ? ` • ${item.vendor}` : ''}`,
          onSelect: () => onNavigate('equipment', item.name),
        });
      }
      if (equipmentMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    const guideMatches: QuickSearchResult[] = [];
    for (const guide of GUIDES) {
      const haystack = `${guide.code} ${guide.title} ${guide.deptLabel} ${guide.meta}`.toLowerCase();
      if (haystack.includes(normalized)) {
        const code = guide.code.trim();
        guideMatches.push({
          id: `guide-${guide.id}`,
          category: 'guide',
          title: code ? `${code} — ${guide.title}` : guide.title,
          subtitle: guide.deptLabel,
          onSelect: () => onNavigate('guides', code || guide.title),
        });
      }
      if (guideMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    const contactMatches: QuickSearchResult[] = [];
    for (const contact of CONTACTS) {
      const haystack = `${contact.name ?? ''} ${contact.company ?? ''} ${contact.role} ${contact.category ?? ''} ${contact.phone}`.toLowerCase();
      if (haystack.includes(normalized)) {
        const displayName = contact.name ?? contact.company ?? contact.role;
        contactMatches.push({
          id: `contact-${contact.id}`,
          category: 'contact',
          title: displayName,
          subtitle: `${contact.category ? `${contact.category} • ` : ''}${contact.phone}`,
          onSelect: () => onNavigate('contacts', displayName),
        });
      }
      if (contactMatches.length >= MAX_QUICK_SEARCH_RESULTS) break;
    }

    // Round-robin merge across all 5 categories so no single category crowds out the rest.
    const buckets = [formMatches, deptMatches, equipmentMatches, guideMatches, contactMatches];
    const balanced: QuickSearchResult[] = [];
    let cursor = 0;
    while (balanced.length < MAX_QUICK_SEARCH_RESULTS) {
      let addedInPass = false;
      for (const bucket of buckets) {
        if (cursor < bucket.length) {
          balanced.push(bucket[cursor]);
          addedInPass = true;
          if (balanced.length >= MAX_QUICK_SEARCH_RESULTS) break;
        }
      }
      if (!addedInPass) break;
      cursor += 1;
    }

    return balanced;
  }, [searchQuery, onNavigate, onOpenInspection]);

  const hasSearchQuery = searchQuery.trim().length > 0;

  return (
    <div className="hud-search-zone">
      <label className="sr-only" htmlFor="ec-hud-quick-search">
        {uiText.home.quickSearch.label}
      </label>

      <div className="u-inset hud-search-bar">
        <span className="hud-search-leading-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </span>

        <input
          ref={inputRef}
          id="ec-hud-quick-search"
          type="search"
          className="hud-search-field"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={uiText.home.quickSearch.placeholder}
          aria-label={uiText.home.quickSearch.label}
        />

        {hasSearchQuery && (
          <button
            type="button"
            className="hud-search-clear-btn"
            onClick={() => {
              setSearchQuery('');
              inputRef.current?.focus();
            }}
            aria-label={uiText.home.quickSearch.clearLabel}
            title={uiText.home.quickSearch.clearLabel}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}

        <div className="hud-search-tools">
          <button
            type="button"
            className={`btn-neu icon-toggle hud-search-tool-btn ${isListening ? 'is-listening' : ''}`}
            onClick={handleToggleVoice}
            aria-label={
              isListening
                ? uiText.home.quickSearch.voiceStopLabel
                : uiText.home.quickSearch.voiceStartLabel
            }
            aria-pressed={isListening}
            title={
              isListening
                ? uiText.home.quickSearch.voiceStopLabel
                : uiText.home.quickSearch.voiceStartLabel
            }
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="2" width="6" height="11" rx="3" />
              <path d="M5 10a7 7 0 0 0 14 0" />
              <path d="M12 17v4M8 21h8" />
            </svg>
          </button>

          <button
            type="button"
            className={`btn-neu icon-toggle hud-search-tool-btn ${scanOpen ? 'active' : ''}`}
            onClick={handleToggleScan}
            aria-label={
              scanOpen
                ? uiText.home.quickSearch.scanCloseLabel
                : uiText.home.quickSearch.scanStartLabel
            }
            aria-expanded={scanOpen}
            title={
              scanOpen
                ? uiText.home.quickSearch.scanCloseLabel
                : uiText.home.quickSearch.scanStartLabel
            }
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
              <path d="M7 12h10" />
            </svg>
          </button>
        </div>
      </div>

      {isListening && (
        <div className="hud-voice-status" role="status" aria-live="polite">
          <span className="dot-orange" aria-hidden="true" />
          <span>{uiText.home.quickSearch.voiceListening}</span>
        </div>
      )}

      {scanOpen && (
        <div className="u-inset-sm hud-scan-panel" role="region" aria-label={uiText.home.quickSearch.scanTitle}>
          <div className="hud-scan-header">
            <span className="hud-scan-title">{uiText.home.quickSearch.scanTitle}</span>
            <button
              type="button"
              className="btn-neu btn-neu-sm"
              onClick={() => {
                setScanStatus(null);
                setScanOpen(false);
              }}
            >
              {uiText.home.quickSearch.scanCloseLabel}
            </button>
          </div>

          <div className="hud-scan-viewport">
            <video ref={videoRef} className="hud-scan-video" playsInline muted />
            <div className="hud-scan-reticle" aria-hidden="true" />
          </div>

          <div className="hud-scan-footer">
            <span className="hud-scan-hint">
              {scanStatus ?? uiText.home.quickSearch.scanHint}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={handleScanImageChange}
            />
            <button
              type="button"
              className="btn-neu btn-neu-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              {uiText.home.quickSearch.scanImageButton}
            </button>
          </div>
        </div>
      )}

      {hasSearchQuery && (
        <div className="u-inset-sm hud-search-results" role="region" aria-live="polite">
          {quickSearchResults.length === 0 ? (
            <div className="hud-search-empty">
              <div className="hud-search-empty-title">
                {uiText.home.quickSearch.emptyTitle}
              </div>
              <div className="hud-search-empty-hint">
                {uiText.home.quickSearch.emptyHint}
              </div>
            </div>
          ) : (
            <ul className="hud-search-list">
              {quickSearchResults.map((res) => (
                <li key={res.id}>
                  <button
                    type="button"
                    className="hud-search-item"
                    onClick={res.onSelect}
                  >
                    <div className="hud-search-item-main">
                      <span className="hud-search-cat-pill">
                        {uiText.home.quickSearch.categories[res.category]}
                      </span>
                      <span className="hud-search-item-title">
                        {renderBidiText(res.title)}
                      </span>
                    </div>
                    <span className="hud-search-item-sub">
                      {renderBidiText(res.subtitle)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
