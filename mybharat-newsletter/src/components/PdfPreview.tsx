import { useEffect, useRef } from "react";

import * as pdfjsLib from "pdfjs-dist";
import type { RenderTask } from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

interface PdfPreviewProps {
  pdfUrl: string;
  title: string;
}

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function PdfPreview({ pdfUrl, title }: PdfPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRenderRef = useRef<Promise<unknown> | null>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: RenderTask | null = null;

    const loadingTask = pdfjsLib.getDocument({
      url: encodeURI(pdfUrl),
    });

    const loadPdf = async () => {
      try {
        const pdf = await loadingTask.promise;

        if (cancelled) return;

        const page = await pdf.getPage(1);

        if (cancelled) return;

        const originalViewport = page.getViewport({
          scale: 1,
        });

        const scale = Math.min(
          350 / originalViewport.width,
          496 / originalViewport.height
        );

        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;

        if (!canvas || cancelled) return;

        // Wait for any previous cancelled render on this canvas to settle before starting a new one
        if (activeRenderRef.current) {
          await activeRenderRef.current.catch(() => {});
          if (cancelled) return;
        }

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        renderTask = page.render({
          canvas,
          viewport,
        });

        const renderPromise = renderTask.promise;
        activeRenderRef.current = renderPromise;

        await renderPromise;

      } catch (error) {
        if (!cancelled) {
          console.error("PDF Preview Error:", error);
        }
      } finally {
        if (renderTask && activeRenderRef.current === renderTask.promise) {
          activeRenderRef.current = null;
        }
      }
    };

    void loadPdf();

    return () => {
      cancelled = true;
      renderTask?.cancel();
      void loadingTask.destroy().catch(() => {});
    };

  }, [pdfUrl]);

  return (
    <canvas
      ref={canvasRef}
      className="pdf-cover-preview"
      aria-label={`${title} PDF cover preview`}
    />
  );
}

export default PdfPreview;