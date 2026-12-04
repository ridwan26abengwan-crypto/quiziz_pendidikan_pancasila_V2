import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  List,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Book, ReadingProgress } from '../types/edu';
import {
  OFFICIAL_TEXTBOOK_URL,
  TEXTBOOK_BOOKMARKS,
} from '../utils/materialParser';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface PdfBookReaderProps {
  books: Book[];
  progress: ReadingProgress | null;
  onSavePage: (bookId: string, page: number, totalPages: number) => void;
  initialPage?: number | null;
  compact?: boolean;
}

const PAGES_PER_GROUP = 24;

export const PdfBookReader: React.FC<PdfBookReaderProps> = ({
  books,
  progress,
  onSavePage,
  initialPage = null,
  compact = false,
}) => {
  const activeBooks = books.filter((b) => b.isActive);
  const displayBooks = activeBooks.length > 0 ? activeBooks : books;
  const [selectedBookId, setSelectedBookId] = useState<string>(
    displayBooks[0]?.id || ''
  );
  const activeBook =
    displayBooks.find((b) => b.id === selectedBookId) || displayBooks[0] || null;

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(activeBook?.totalPages || 1);
  const [currentPage, setCurrentPage] = useState<number>(
    initialPage && initialPage >= 1 ? initialPage : 1
  );
  const [jumpInput, setJumpInput] = useState<string>(
    String(initialPage && initialPage >= 1 ? initialPage : 1)
  );
  const [zoom, setZoom] = useState<number>(compact ? 0.95 : 1.1);
  const [loadingPdf, setLoadingPdf] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string>('');
  const [showPageList, setShowPageList] = useState<boolean>(!compact);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [resumedNotice, setResumedNotice] = useState<number | null>(null);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const initializedBookRef = useRef<string>('');
  const lastInitialPageRef = useRef<number | null>(initialPage);

  // Sync external initialPage updates (e.g., jumping from Bab 1/Bab 2 Materi)
  useEffect(() => {
    if (
      initialPage &&
      initialPage >= 1 &&
      initialPage !== lastInitialPageRef.current
    ) {
      lastInitialPageRef.current = initialPage;
      const clamped = Math.max(1, Math.min(initialPage, Math.max(1, numPages)));
      setCurrentPage(clamped);
      setJumpInput(String(clamped));
      setResumedNotice(null);
      if (activeBook) {
        onSavePage(activeBook.id, clamped, numPages);
      }
    }
  }, [initialPage, numPages, activeBook?.id]);

  useEffect(() => {
    if (!activeBook) return;
    let cancelled = false;
    setLoadingPdf(true);
    setPdfError('');

    const loadingTask = pdfjsLib.getDocument({ url: activeBook.fileUrl });
    loadingTask.promise
      .then((docProxy) => {
        if (cancelled) return;
        setPdfDoc(docProxy);
        setNumPages(docProxy.numPages);

        if (initializedBookRef.current !== activeBook.id) {
          initializedBookRef.current = activeBook.id;
          if (initialPage && initialPage >= 1) {
            const target = Math.min(initialPage, docProxy.numPages);
            setCurrentPage(target);
            setJumpInput(String(target));
            setResumedNotice(null);
          } else if (
            progress &&
            progress.bookId === activeBook.id &&
            progress.lastPage >= 1 &&
            progress.lastPage <= docProxy.numPages
          ) {
            setCurrentPage(progress.lastPage);
            setJumpInput(String(progress.lastPage));
            if (progress.lastPage > 1) {
              setResumedNotice(progress.lastPage);
            }
          } else {
            setCurrentPage(1);
            setJumpInput('1');
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPdfError(
            'File buku PDF gagal dibuka. Pastikan file buku tersedia atau buka di tab baru.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingPdf(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeBook?.id, activeBook?.fileUrl]);

  // Render current PDF page onto canvas
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    const safePage = Math.max(1, Math.min(currentPage, pdfDoc.numPages));
    pdfDoc.getPage(safePage).then((page) => {
      if (cancelled || !canvasRef.current) return;
      const viewport = page.getViewport({ scale: zoom });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderTask = page.render({ canvasContext: context, canvas, viewport });
      renderTask.promise.catch(() => {
        // Ignore cancelled render tasks when user flips pages quickly
      });
    });

    return () => {
      cancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, currentPage, zoom]);

  const pageGroups = useMemo(() => {
    const groups: { start: number; end: number; label: string }[] = [];
    for (let start = 1; start <= numPages; start += PAGES_PER_GROUP) {
      const end = Math.min(numPages, start + PAGES_PER_GROUP - 1);
      groups.push({ start, end, label: `${start}–${end}` });
    }
    return groups;
  }, [numPages]);

  const [selectedGroupIdx, setSelectedGroupIdx] = useState<number>(0);

  // Keep page-group selector synchronized with currentPage
  useEffect(() => {
    const idx = Math.floor((Math.max(1, currentPage) - 1) / PAGES_PER_GROUP);
    setSelectedGroupIdx(idx);
    setJumpInput(String(currentPage));
  }, [currentPage]);

  const currentGroup = pageGroups[selectedGroupIdx] || {
    start: 1,
    end: Math.min(numPages, PAGES_PER_GROUP),
    label: `1–${Math.min(numPages, PAGES_PER_GROUP)}`,
  };

  const goToPage = (targetPage: number) => {
    if (!activeBook) return;
    const clamped = Math.max(1, Math.min(targetPage, numPages));
    setFlipDirection(clamped >= currentPage ? 1 : -1);
    setCurrentPage(clamped);
    setJumpInput(String(clamped));
    setResumedNotice(null);
    onSavePage(activeBook.id, clamped, numPages);
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(jumpInput, 10);
    if (!Number.isNaN(parsed)) {
      goToPage(parsed);
    }
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  if (!activeBook) {
    return (
      <div className="edu-card p-10 text-center">
        <BookOpen className="w-12 h-12 text-[#6C7890]/50 mx-auto mb-3" />
        <h2 className="font-display font-bold text-xl text-[#14213D] mb-2">
          Belum ada buku aktif tersedia
        </h2>
        <p className="text-sm text-[#6C7890] max-w-md mx-auto">
          Guru belum mengaktifkan buku PDF Pendidikan Pancasila. Silakan minta
          guru untuk mengunggah atau mengaktifkan buku pada panel guru.
        </p>
      </div>
    );
  }

  const savedPage =
    progress && progress.bookId === activeBook.id ? progress.lastPage : 1;
  const readingPercent = Math.round(
    (currentPage / Math.max(1, numPages)) * 100
  );
  const isOfficialTextbook =
    activeBook.fileUrl === OFFICIAL_TEXTBOOK_URL || numPages >= 50;

  return (
    <div ref={containerRef} className="space-y-5 bg-[#F6F9FD]">
      {/* Top Book Header & Resume Bar */}
      <div className="edu-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#14213D]">
            {activeBook.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#6C7890]">
            {activeBook.description || activeBook.fileName}
            <span aria-hidden="true"> · </span>
            <span className="font-semibold text-[#14213D] tabular-nums">
              {numPages} Halaman
            </span>
            <span aria-hidden="true"> · </span>
            Progress{' '}
            <span className="font-bold text-[#0757C9] tabular-nums">
              {readingPercent}%
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {displayBooks.length > 1 && (
            <select
              aria-label="Pilih Buku"
              value={activeBook.id}
              onChange={(e) => {
                initializedBookRef.current = '';
                setSelectedBookId(e.target.value);
              }}
              className="px-3.5 py-2.5 rounded-[14px] border border-[#D4E2F4] bg-[#F6F9FD] text-sm font-semibold text-[#14213D]"
            >
              {displayBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          )}

          {savedPage > 1 && currentPage !== savedPage && (
            <button
              type="button"
              onClick={() => goToPage(savedPage)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] bg-[#18A673] text-white font-bold text-xs sm:text-sm hover:bg-[#13875d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Lanjutkan Hal. {savedPage}
            </button>
          )}

          <a
            href={activeBook.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[14px] border border-[#D4E2F4] bg-white hover:bg-[#EAF4FF] text-[#063B8F] font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
            Buka PDF Tab Baru
          </a>
        </div>
      </div>

      {/* Quick Chapter Bookmarks Bar for Official 192-page Textbook */}
      {isOfficialTextbook && (
        <div className="edu-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs font-bold text-[#6C7890] whitespace-nowrap shrink-0">
            Daftar Isi Cepat:
          </span>
          <div className="flex flex-wrap items-center gap-2 flex-1">
            {TEXTBOOK_BOOKMARKS.filter((bm) => bm.page <= numPages).map((bm) => {
              const isSelected =
                bm.page === currentPage ||
                (bm.page > 1 &&
                  currentPage >= bm.page &&
                  (TEXTBOOK_BOOKMARKS.find((next) => next.page > bm.page)
                    ?.page ?? numPages + 1) > currentPage);
              return (
                <button
                  key={bm.id}
                  type="button"
                  onClick={() => goToPage(bm.page)}
                  title={bm.label}
                  className={`px-3 py-1.5 rounded-[10px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#0757C9] text-white shadow-xs'
                      : 'bg-[#F6F9FD] text-[#14213D] hover:bg-[#EAF4FF] border border-[#DCE7F6]'
                  }`}
                >
                  {bm.shortLabel} (Hal. {bm.page})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {resumedNotice && (
        <div className="rounded-[16px] bg-[#EAF4FF] border border-[#0757C9]/20 px-4 py-3 text-sm text-[#063B8F] flex flex-wrap items-center justify-between gap-3">
          <span>
            Membuka halaman terakhir yang kamu baca: Halaman{' '}
            <strong className="tabular-nums">{resumedNotice}</strong> dari{' '}
            <strong className="tabular-nums">{numPages}</strong>.
          </span>
          <button
            type="button"
            onClick={() => goToPage(1)}
            className="text-xs font-bold underline cursor-pointer shrink-0 whitespace-nowrap"
          >
            Mulai dari Halaman 1
          </button>
        </div>
      )}

      {/* Reader Toolbar */}
      <div className="edu-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPageList((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] bg-[#EAF4FF] text-[#063B8F] font-semibold text-xs sm:text-sm hover:bg-[#d8eaff] cursor-pointer whitespace-nowrap shrink-0"
          >
            <List className="w-4 h-4" />
            Daftar Halaman
          </button>

          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => goToPage(currentPage - 1)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-[12px] border border-[#D4E2F4] bg-white text-[#14213D] font-semibold text-xs sm:text-sm disabled:opacity-40 hover:bg-[#F6F9FD] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            Sebelumnya
          </button>

          <span className="px-2.5 py-1.5 text-xs sm:text-sm font-bold text-[#14213D] tabular-nums whitespace-nowrap">
            Hal. {currentPage} / {numPages}
          </span>

          <button
            type="button"
            disabled={currentPage >= numPages}
            onClick={() => goToPage(currentPage + 1)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-[12px] bg-[#0757C9] text-white font-semibold text-xs sm:text-sm disabled:opacity-40 hover:bg-[#063B8F] cursor-pointer whitespace-nowrap shrink-0"
          >
            Berikutnya
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleJumpSubmit} className="flex items-center gap-1.5">
            <label htmlFor="pdf-jump-page" className="text-xs font-semibold text-[#6C7890] whitespace-nowrap">
              Loncat:
            </label>
            <input
              id="pdf-jump-page"
              type="number"
              min={1}
              max={numPages}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              className="w-16 px-2 py-1.5 rounded-[10px] border border-[#D4E2F4] bg-[#F6F9FD] text-xs font-mono font-bold text-[#14213D] text-center tabular-nums"
            />
            <button
              type="submit"
              className="px-2.5 py-1.5 rounded-[10px] bg-[#EAF4FF] hover:bg-[#0757C9] text-[#063B8F] hover:text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              Buka
            </button>
          </form>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Perkecil halaman"
              onClick={() =>
                setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))
              }
              className="p-2 rounded-[12px] border border-[#D4E2F4] bg-white hover:bg-[#F6F9FD] text-[#14213D] cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-bold text-[#14213D] w-11 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Perbesar halaman"
              onClick={() =>
                setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))
              }
              className="p-2 rounded-[12px] border border-[#D4E2F4] bg-white hover:bg-[#F6F9FD] text-[#14213D] cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            {!compact && (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] border border-[#D4E2F4] bg-white hover:bg-[#F6F9FD] text-[#14213D] font-semibold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {isFullscreen ? 'Keluar' : 'Layar Penuh'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Reader Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {showPageList && (
          <aside className="lg:col-span-3 edu-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm text-[#14213D]">
                Halaman Buku ({numPages})
              </h3>
            </div>

            {pageGroups.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {pageGroups.map((grp, idx) => (
                  <button
                    key={grp.label}
                    type="button"
                    onClick={() => setSelectedGroupIdx(idx)}
                    className={`px-2 py-1 rounded-[8px] text-[11px] font-bold tabular-nums cursor-pointer ${
                      idx === selectedGroupIdx
                        ? 'bg-[#0757C9] text-white'
                        : 'bg-[#F6F9FD] text-[#6C7890] hover:bg-[#EAF4FF] hover:text-[#063B8F]'
                    }`}
                  >
                    {grp.label}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-3 gap-2 max-h-[420px] overflow-y-auto pr-1">
              {Array.from(
                { length: currentGroup.end - currentGroup.start + 1 },
                (_, i) => currentGroup.start + i
              ).map((pageNo) => (
                <button
                  key={pageNo}
                  type="button"
                  onClick={() => goToPage(pageNo)}
                  className={`py-2 px-2 rounded-[10px] text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    pageNo === currentPage
                      ? 'bg-[#0757C9] text-white shadow-xs'
                      : 'bg-[#F6F9FD] text-[#14213D] hover:bg-[#EAF4FF]'
                  }`}
                >
                  {pageNo}
                </button>
              ))}
            </div>
          </aside>
        )}

        <div
          className={`${
            showPageList ? 'lg:col-span-9' : 'lg:col-span-12'
          } edu-card p-4 sm:p-6 flex flex-col items-center justify-center min-h-[520px] bg-[#EEF3FA]/60 overflow-auto`}
        >
          {loadingPdf && (
            <div className="py-16 text-center text-sm font-medium text-[#6C7890]">
              Memuat halaman buku Pendidikan Pancasila...
            </div>
          )}

          {pdfError && (
            <div className="py-12 max-w-md text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-[#E52424] mx-auto" />
              <p className="text-sm font-medium text-[#A81818]">{pdfError}</p>
              <a
                href={activeBook.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[12px] bg-[#0757C9] text-white text-xs font-bold"
              >
                <ExternalLink className="w-4 h-4" />
                Buka PDF Langsung
              </a>
            </div>
          )}

          {!pdfError && (
            <motion.div
              key={`${activeBook.id}-${currentPage}`}
              initial={{ opacity: 0.45, x: flipDirection * 18, scale: 0.99 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="flex justify-center"
            >
              <canvas
                ref={canvasRef}
                data-testid="pdf-page-canvas"
                aria-label={`Halaman ${currentPage} dari ${activeBook.title}`}
                className="rounded-[12px] shadow-md bg-white max-w-full"
              />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
