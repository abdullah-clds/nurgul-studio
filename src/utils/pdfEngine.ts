import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument, PDFFont, StandardFonts } from '@cantoo/pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import html2canvas from 'html2canvas';

// Configure PDF.js worker using local bundled URL (works offline & on GitHub Pages)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export { pdfjsLib };

let cachedRegularFont: ArrayBuffer | null = null;
let cachedBoldFont: ArrayBuffer | null = null;

/**
 * Loads bundled Lato TTF fonts that fully support Turkish characters (ğüşıöçĞÜŞİÖÇ).
 */
export async function embedTurkishFont(
  pdfDoc: PDFDocument,
  bold = false
): Promise<PDFFont> {
  try {
    pdfDoc.registerFontkit(fontkit);
    if (bold) {
      if (!cachedBoldFont) {
        const res = await fetch('./fonts/Lato-Bold.ttf');
        if (!res.ok) throw new Error('Font fetch failed');
        cachedBoldFont = await res.arrayBuffer();
      }
      return await pdfDoc.embedFont(cachedBoldFont);
    } else {
      if (!cachedRegularFont) {
        const res = await fetch('./fonts/Lato-Regular.ttf');
        if (!res.ok) throw new Error('Font fetch failed');
        cachedRegularFont = await res.arrayBuffer();
      }
      return await pdfDoc.embedFont(cachedRegularFont);
    }
  } catch {
    return await pdfDoc.embedFont(
      bold ? StandardFonts.HelveticaBold : StandardFonts.Helvetica
    );
  }
}

export async function loadPdfJsDocument(
  data: ArrayBuffer | Uint8Array,
  password?: string
) {
  const copy =
    data instanceof Uint8Array
      ? new Uint8Array(data)
      : new Uint8Array(data.slice(0));
  const loadingTask = pdfjsLib.getDocument({
    data: copy,
    password,
    useSystemFonts: true,
  });
  return await loadingTask.promise;
}

export async function renderPdfPageToCanvas(
  pdfJsDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number, // 1-based
  scale = 1.5
): Promise<HTMLCanvasElement> {
  const page = await pdfJsDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: ctx,
    canvas,
    viewport,
  }).promise;

  return canvas;
}

export async function renderPdfPageToDataUrl(
  pdfJsDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  scale = 1.5,
  format: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/png',
  quality = 0.92
): Promise<string> {
  const canvas = await renderPdfPageToCanvas(pdfJsDoc, pageNumber, scale);
  return canvas.toDataURL(format, quality);
}

export async function extractTextFromPdf(
  data: ArrayBuffer | Uint8Array,
  onProgress?: (current: number, total: number) => void
): Promise<{ pageNumber: number; text: string }[]> {
  const doc = await loadPdfJsDocument(data);
  const results: { pageNumber: number; text: string }[] = [];

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    let lastY: number | null = null;
    let pageText = '';

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = item.transform ? item.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(lastY - y) > 5) {
        pageText += '\n';
      } else if (pageText.length > 0 && !pageText.endsWith('\n') && !pageText.endsWith(' ')) {
        pageText += ' ';
      }
      pageText += item.str;
      if (y !== null) lastY = y;
    }

    results.push({ pageNumber: i, text: pageText.trim() });
    onProgress?.(i, doc.numPages);
  }

  return results;
}

/**
 * Converts a styled HTML container element into a crisp multi-page A4 PDF.
 */
export async function htmlElementToPdfBytes(
  element: HTMLElement,
  options?: { marginMm?: number; scale?: number; landscape?: boolean }
): Promise<Uint8Array> {
  const scale = options?.scale ?? 2;
  const landscape = options?.landscape ?? false;

  const canvas = await html2canvas(element, {
    scale,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const pdfDoc = await PDFDocument.create();
  // A4 dimensions in points (72 dpi): 595.28 x 841.89
  const pageWidth = landscape ? 841.89 : 595.28;
  const pageHeight = landscape ? 595.28 : 841.89;
  const margin = ((options?.marginMm ?? 12) / 25.4) * 72;
  const printableW = pageWidth - margin * 2;
  const printableH = pageHeight - margin * 2;

  const pxPerPt = canvas.width / printableW;
  const sliceHeightPx = Math.floor(printableH * pxPerPt);

  let offsetY = 0;
  while (offsetY < canvas.height) {
    const currentSliceH = Math.min(sliceHeightPx, canvas.height - offsetY);
    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = currentSliceH;
    const ctx = sliceCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        offsetY,
        canvas.width,
        currentSliceH,
        0,
        0,
        canvas.width,
        currentSliceH
      );
    }

    const imgBytes = await new Promise<ArrayBuffer>((resolve) =>
      sliceCanvas.toBlob(
        (blob) => blob!.arrayBuffer().then(resolve),
        'image/jpeg',
        0.92
      )
    );
    const jpg = await pdfDoc.embedJpg(imgBytes);
    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    const drawHeight = (currentSliceH / canvas.width) * printableW;

    page.drawImage(jpg, {
      x: margin,
      y: pageHeight - margin - drawHeight,
      width: printableW,
      height: drawHeight,
    });

    offsetY += currentSliceH;
  }

  return await pdfDoc.save();
}
