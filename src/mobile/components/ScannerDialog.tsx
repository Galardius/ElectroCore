import { useEffect, useRef, useState } from 'react';
import { Camera, ScanBarcode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<Array<{ rawValue: string }>>;
}

interface BarcodeDetectorConstructor {
  new (options: { formats: string[] }): BarcodeDetectorLike;
}

export interface ScannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDetected: (code: string) => void;
}

export function ScannerDialog({ open, onOpenChange, onDetected }: ScannerDialogProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState('כוון את המצלמה לברקוד המכשיר');
  const [manualCode, setManualCode] = useState('');

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let stream: MediaStream | null = null;
    let rafId: number | null = null;

    const cleanup = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    const start = async () => {
      setStatus('מפעיל מצלמה...');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus('מצלמה אינה זמינה — הקלידו סידורי או השתמשו בבדיקה המהירה');
        return;
      }

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = mediaStream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = mediaStream;
        await video.play();

        const DetectorCtor = (
          window as Window & { BarcodeDetector?: BarcodeDetectorConstructor }
        ).BarcodeDetector;

        if (DetectorCtor) {
          setStatus('כוונו את המצלמה לברקוד המכשיר');
          const detector = new DetectorCtor({
            formats: ['code_128', 'qr_code', 'ean_13', 'code_39'],
          });
          const scanLoop = async () => {
            if (cancelled || !stream || !videoRef.current) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes && codes.length > 0 && !cancelled) {
                if (navigator.vibrate) navigator.vibrate(60);
                cleanup();
                onOpenChange(false);
                onDetected(codes[0].rawValue);
                return;
              }
            } catch {
              // Ignore transient frame detection errors
            }
            rafId = requestAnimationFrame(scanLoop);
          };
          rafId = requestAnimationFrame(scanLoop);
        } else {
          setStatus('מצלמה פעילה — הקלידו סידורי או לחצו לבדיקת זיהוי');
        }
      } catch {
        if (!cancelled) {
          setStatus('אין גישה למצלמה בתצוגה זו — הקלידו סידורי או לחצו לבדיקה');
        }
      }
    };

    void start();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [open, onDetected, onOpenChange]);

  const submitManual = () => {
    const val = manualCode.trim();
    if (!val) return;
    setManualCode('');
    onOpenChange(false);
    onDetected(val);
  };

  const handleDemo = () => {
    if (navigator.vibrate) navigator.vibrate(45);
    setManualCode('');
    onOpenChange(false);
    onDetected('17120550');
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setManualCode('');
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        dir="rtl"
        className="mx-portal grid-cols-1 max-h-[var(--measure-92vh)] overflow-y-auto rounded-[var(--radius-xl)] border border-[var(--eh-border-strong)] bg-[var(--eh-surface)] p-5 text-[var(--eh-text)] shadow-[var(--eh-float)] sm:max-w-[var(--measure-460px)]"
      >
        <DialogHeader className="text-start">
          <DialogTitle className="flex items-center gap-2 text-start text-base font-semibold">
            <Camera size="var(--icon-md)" className="text-[var(--accent-text)]" aria-hidden="true" />
            <span>סריקת ברקוד מכשיר</span>
          </DialogTitle>
          <DialogDescription className="text-start text-[length:var(--type-13px)] text-[var(--eh-text-muted)]">
            {status}
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--eh-border-strong)] bg-[var(--camera-surface)]">
          <video
            ref={videoRef}
            id="scanner-video"
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 rounded-xl border-2 border-[var(--accent-cyan)]/75 shadow-[var(--scanner-mask)]"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-2">
            <Input
              id="scanner-manual-input"
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitManual();
              }}
              placeholder="הקלד סידורי (לדוגמה 17120550)"
              aria-label="הקלדת מספר סידורי"
              className="min-h-11 flex-1 text-base md:text-sm"
            />
            <Button
              type="button"
              id="scanner-manual-go"
              className="min-h-[var(--field-height)] min-w-16 shrink-0 px-4"
              onClick={submitManual}
            >
              פתח
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            id="scanner-demo-ac11"
            className="h-auto min-h-[var(--field-height)] w-full justify-center gap-2 whitespace-normal"
            onClick={handleDemo}
          >
            <ScanBarcode size="var(--icon-sm)" aria-hidden="true" />
            <span>
              בדיקת זיהוי מהירה: אוטוקלב <span dir="ltr">11</span> (<span dir="ltr">17120550</span>)
            </span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
