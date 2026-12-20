import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Lang } from '../data/i18n';

interface SplashScreenProps {
  visible: boolean;
  lang: Lang;
  /** Called when the splash video finishes (or cannot autoplay). */
  onFinished: () => void;
}

const SPLASH_COPY: Record<Lang, string> = {
  en: 'Loading experience',
  id: 'Menyiapkan pengalaman',
};

const EASE = [0.22, 1, 0.36, 1] as const;

/** Safety net in case `ended` never fires (autoplay blocked, slow decode, tab hidden). */
const MAX_DURATION_MS = 8000;

/**
 * Splash — plays the custom video intro (public/splashscreen.mp4) full-bleed
 * on black, with a thin loading rule and caption underneath.
 * Exit: fades out over half a second once the video ends.
 * Respects prefers-reduced-motion: skips the video and finishes quickly.
 */
export function SplashScreen({ visible, lang, onFinished }: SplashScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const finishedRef = useRef(false);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinished();
  };

  useEffect(() => {
    if (!visible) return;
    finishedRef.current = false;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const t = window.setTimeout(finish, 350);
      return () => window.clearTimeout(t);
    }

    const timer = window.setTimeout(finish, MAX_DURATION_MS);
    const video = videoRef.current;
    if (video) {
      // Autoplay muted programmatically; some browsers need the explicit call.
      video.currentTime = 0;
      video.play().catch(() => finish());
    }
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-[#000000] px-6"
          aria-hidden="true"
        >
          {/* Video intro — object-contain keeps the full composition visible on any aspect ratio. */}
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-contain select-none"
            src="/splashscreen.mp4"
            muted
            autoPlay
            playsInline
            preload="auto"
            disablePictureInPicture
            onEnded={finish}
            onError={finish}
          />

          {/* Bottom loading overlay — sits over the video's lower edge */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center bg-[#000000] pt-3 pb-6">
            <div className="h-px w-[min(220px,55vw)] overflow-hidden bg-[#2A2A2C]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 6.8, ease: 'linear' }}
                className="h-full w-full origin-left bg-[#F5F5F3]"
              />
            </div>
            <span className="mt-3.5 text-[11px] font-medium tracking-[0.12em] text-[#9A9A98]">
              {SPLASH_COPY[lang]}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
