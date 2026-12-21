import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Check, RotateCw, RotateCcw, X, ZoomIn } from 'lucide-react';

export type AspectPreset = 'free' | '1:1' | '4:5' | '16:10' | '16:9';

interface ImageCropModalProps {
  file: File | null;
  defaultAspect?: AspectPreset;
  preserveQuality?: boolean;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

const ASPECT_OPTIONS: { id: AspectPreset; label: string; ratio: number | null }[] = [
  { id: 'free', label: 'Asli', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '16:10', label: '16:10', ratio: 16 / 10 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
];

export function ImageCropModal({
  file,
  defaultAspect = 'free',
  preserveQuality = false,
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 1, h: 1 });
  const [aspect, setAspect] = useState<AspectPreset>(defaultAspect);
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [processing, setProcessing] = useState(false);
  const [winSize, setWinSize] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    const onResize = () => setWinSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    if (!file) {
      setImageUrl('');
      return;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setAspect(defaultAspect);
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    return () => URL.revokeObjectURL(url);
  }, [file, defaultAspect]);

  useEffect(() => {
    if (!file) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [file, onCancel]);

  if (!file || !imageUrl) return null;

  const isRotatedQuarter = rotation % 180 !== 0;
  const effectiveImgW = isRotatedQuarter ? imgSize.h : imgSize.w;
  const effectiveImgH = isRotatedQuarter ? imgSize.w : imgSize.h;

  const selectedRatio = ASPECT_OPTIONS.find((o) => o.id === aspect)?.ratio;
  const boxRatio = selectedRatio ?? effectiveImgW / Math.max(1, effectiveImgH);

  // Responsive viewport box dimensions so it always fits mobile and desktop screens
  const maxW = Math.max(220, Math.min(420, winSize.w - 96));
  const maxH = Math.max(180, Math.min(340, winSize.h - 340));
  let boxW = maxW;
  let boxH = boxW / boxRatio;
  if (boxH > maxH) {
    boxH = maxH;
    boxW = boxH * boxRatio;
  }

  // Base scale so the image covers the crop box at zoom = 1
  const baseScale = Math.max(boxW / Math.max(1, effectiveImgW), boxH / Math.max(1, effectiveImgH));
  const totalScale = baseScale * zoom;

  const clampOffset = (x: number, y: number, currentZoom: number) => {
    const scale = baseScale * currentZoom;
    const maxOffsetX = Math.max(0, (effectiveImgW * scale - boxW) / 2);
    const maxOffsetY = Math.max(0, (effectiveImgH * scale - boxH) / 2);
    return {
      x: Math.min(maxOffsetX, Math.max(-maxOffsetX, x)),
      y: Math.min(maxOffsetY, Math.max(-maxOffsetY, y)),
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.origX + dx, dragRef.current.origY + dy, zoom));
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleAspectChange = (nextAspect: AspectPreset) => {
    setAspect(nextAspect);
    setOffset({ x: 0, y: 0 });
  };

  const handleConfirm = async () => {
    setProcessing(true);
    try {
      const img = new Image();
      img.src = imageUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Gagal memuat gambar untuk crop.'));
      });

      // Keep full native pixel resolution when preserveQuality is enabled (CV & profile)
      const naturalScale = 1 / totalScale;
      const targetMax = 1920;
      const outScale = preserveQuality
        ? Math.max(1, naturalScale)
        : Math.min(naturalScale, targetMax / Math.max(boxW, boxH));
      const outW = Math.max(1, Math.round(boxW * outScale));
      const outH = Math.max(1, Math.round(boxH * outScale));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onConfirm(file);
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(outW / 2 + offset.x * outScale, outH / 2 + offset.y * outScale);
      ctx.rotate((rotation * Math.PI) / 180);
      const drawScale = totalScale * outScale;
      ctx.drawImage(
        img,
        (-img.naturalWidth * drawScale) / 2,
        (-img.naturalHeight * drawScale) / 2,
        img.naturalWidth * drawScale,
        img.naturalHeight * drawScale
      );

      const outputMime = preserveQuality && (file.type === 'image/png' || file.type === 'image/webp')
        ? file.type
        : 'image/webp';
      const outputQuality = preserveQuality ? 0.98 : 0.90;
      const ext = outputMime === 'image/png' ? 'png' : 'webp';

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), outputMime, outputQuality)
      );

      if (!blob) {
        onConfirm(file);
        return;
      }

      const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
      const croppedFile = new File([blob], `${baseName}.${ext}`, { type: outputMime });
      onConfirm(croppedFile);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0D0E0F]/85 p-4 [backdrop-filter:blur(6px)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#303133] bg-[#1B1C1E] p-4 text-[#F5F5F3] shadow-2xl sm:p-5"
      >
        <div className="flex items-center justify-between border-b border-[#303133] pb-3">
          <div>
            <h3 id="crop-modal-title" className="text-base font-semibold">
              Atur &amp; Crop Gambar
            </h3>
            <p className="text-xs text-[#A5A5A3]">
              Geser gambar untuk memposisikan, atur zoom atau rasio.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Batal crop"
            className="rounded-full border border-[#303133] p-1.5 text-[#A5A5A3] hover:text-[#F5F5F3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Crop Viewport */}
        <div className="mt-4 flex items-center justify-center rounded-xl bg-[#0D0E0F] p-4">
          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: `${boxW}px`, height: `${boxH}px` }}
            className="relative cursor-grab touch-none overflow-hidden rounded-lg border-2 border-[#F5F5F3]/80 bg-[#151617] active:cursor-grabbing"
          >
            <img
              src={imageUrl}
              alt="Crop preview"
              draggable={false}
              onLoad={(e) =>
                setImgSize({
                  w: e.currentTarget.naturalWidth || 1,
                  h: e.currentTarget.naturalHeight || 1,
                })
              }
              style={{
                width: `${imgSize.w * totalScale}px`,
                height: `${imgSize.h * totalScale}px`,
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
              }}
              className="pointer-events-none absolute top-1/2 left-1/2 max-w-none select-none"
            />
          </div>
        </div>

        {/* Aspect Ratio Presets */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAspectChange(opt.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  aspect === opt.id
                    ? 'bg-[#F5F5F3] text-[#0D0E0F]'
                    : 'border border-[#303133] bg-[#151617] text-[#A5A5A3] hover:text-[#F5F5F3]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setRotation((r) => (r + 90) % 360);
                setOffset({ x: 0, y: 0 });
              }}
              title="Putar 90 derajat"
              className="inline-flex items-center gap-1 rounded-lg border border-[#303133] bg-[#151617] px-2.5 py-1 text-xs text-[#F5F5F3] hover:border-[#777875]"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Putar
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setRotation(0);
                setOffset({ x: 0, y: 0 });
              }}
              title="Reset posisi"
              className="inline-flex items-center gap-1 rounded-lg border border-[#303133] bg-[#151617] px-2.5 py-1 text-xs text-[#A5A5A3] hover:text-[#F5F5F3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Zoom Slider */}
        <div className="mt-4 flex items-center gap-3">
          <ZoomIn className="h-4 w-4 shrink-0 text-[#A5A5A3]" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            aria-label="Zoom gambar"
            className="w-full accent-[#F5F5F3]"
          />
          <span className="w-10 text-right font-mono text-xs text-[#A5A5A3]">
            {zoom.toFixed(1)}x
          </span>
        </div>

        {/* Actions */}
        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[#303133] pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-[#303133] px-4 py-2 text-xs font-medium text-[#A5A5A3] hover:text-[#F5F5F3]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(file)}
            className="rounded-full border border-[#303133] px-4 py-2 text-xs font-medium text-[#F5F5F3] hover:border-[#777875]"
          >
            Upload Asli
          </button>
          <button
            type="button"
            disabled={processing}
            onClick={() => void handleConfirm()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F3] px-5 py-2 text-xs font-semibold text-[#0D0E0F] hover:bg-[#D9D9D6] disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" />
            {processing ? 'Memproses...' : 'Gunakan & Upload'}
          </button>
        </div>
      </div>
    </div>
  );
}
