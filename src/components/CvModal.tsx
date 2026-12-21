import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import { SITE } from '../data/portfolio';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
}

export function CvModal({ open, onClose, lang }: CvModalProps) {
  const copy = UI_COPY[lang].hero;
  const [downloading, setDownloading] = useState(false);

  const cvUrl = SITE.cvUrl?.trim() || '';
  const isPdf = cvUrl.toLowerCase().includes('.pdf');
  const fileName = SITE.cvFileName?.trim() || (isPdf ? 'CV-M-Arsyil-Afif-Madani.pdf' : 'CV-M-Arsyil-Afif-Madani.webp');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleDownload = async () => {
    if (!cvUrl) return;
    setDownloading(true);
    try {
      const response = await fetch(cvUrl);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(cvUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0E0F]/80 p-4 [backdrop-filter:blur(6px)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] text-[#191919] shadow-2xl dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#E5E3DD] px-5 py-4 dark:border-[#303133] sm:px-6">
              <div>
                <span className="meta-label">{SITE.owner}</span>
                <h2 id="cv-modal-title" className="mt-0.5 text-lg font-semibold">
                  {copy.cvTitle}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {cvUrl && (
                  <>
                    <a
                      href={cvUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open CV in new tab"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleDownload()}
                      disabled={downloading}
                      className="inline-flex items-center gap-2 rounded-full bg-[#191919] px-4 py-2 text-xs font-semibold text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] disabled:opacity-60 dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {downloading ? '...' : copy.cvDownload}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] text-[#686868] transition-colors hover:border-[#191919] hover:text-[#191919] dark:border-[#303133] dark:text-[#A5A5A3] dark:hover:border-[#F5F5F3] dark:hover:text-[#F5F5F3]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#F6F5F1] p-4 dark:bg-[#0D0E0F] sm:p-6">
              {cvUrl ? (
                isPdf ? (
                  <iframe
                    src={cvUrl}
                    title={copy.cvTitle}
                    className="h-[70vh] w-full rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] dark:border-[#303133]"
                  />
                ) : (
                  <img
                    src={cvUrl}
                    alt={`${copy.cvTitle} — ${SITE.owner}`}
                    className="mx-auto max-h-[72vh] w-auto rounded-xl border border-[#E5E3DD] object-contain shadow-sm dark:border-[#303133]"
                  />
                )
              ) : (
                <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E5E3DD] p-8 text-center dark:border-[#303133]">
                  <FileText className="h-8 w-8 text-[#8A8A86]" />
                  <p className="mt-3 max-w-sm text-sm text-[#686868] dark:text-[#A5A5A3]">
                    {copy.cvEmpty}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
