import type { jsPDF } from "jspdf";

import { wrapText } from "./wrap-text";

const TEXT_SIZE = 11;
const LINE_HEIGHT = 16;
const CANVAS_SCALE = 3;
const IMAGE_PADDING = 1;
const TEXT_COLOR = "#342b33";

// Helvetica in jsPDF uses WinAnsi; the browser supplies fonts for other glyphs.
const winAnsiCharacters = "[ -~\u00A0-\u00FFŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]";
const winAnsi = new RegExp(`^${winAnsiCharacters}*$`, "u");
const selectableRuns = new RegExp(`${winAnsiCharacters}+`, "gu");
const rightToLeft = /[\p{Script=Arabic}\p{Script=Hebrew}]/u;

export interface PdfLine {
  ascent: number;
  height: number;
  value: string;
}

export const createPdfText = (pdf: jsPDF, maxWidth: number) => {
  let context: CanvasRenderingContext2D | null = null;

  const canvasText = () => {
    context ??= document.createElement("canvas").getContext("2d");
    if (!context) {
      throw new Error("No se pueden renderizar los caracteres de la ficha.");
    }

    context.font = `${TEXT_SIZE}px Arial, sans-serif`;
    return context;
  };

  const measure = (value: string) => {
    if (winAnsi.test(value)) {
      return pdf.getTextWidth(value);
    }

    return canvasText().measureText(value).width;
  };

  const layout = (value: string): PdfLine[] => {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(TEXT_SIZE);

    return wrapText(value, maxWidth, measure).map((line) => {
      if (winAnsi.test(line)) {
        return { ascent: TEXT_SIZE, height: LINE_HEIGHT, value: line };
      }

      const metrics = canvasText().measureText(line);
      const ascent = Math.max(
        TEXT_SIZE,
        Math.ceil(metrics.actualBoundingBoxAscent)
      );
      const descent = Math.max(
        LINE_HEIGHT - TEXT_SIZE,
        Math.ceil(metrics.actualBoundingBoxDescent)
      );
      return { ascent, height: ascent + descent, value: line };
    });
  };

  const draw = ({ ascent, height, value }: PdfLine, x: number, y: number) => {
    if (winAnsi.test(value)) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(TEXT_SIZE);
      pdf.setTextColor(TEXT_COLOR);
      if (value) {
        pdf.text(value, x, y + ascent);
      }
      return;
    }

    const renderer = canvasText();
    const metrics = renderer.measureText(value);
    const left =
      Math.max(0, Math.ceil(metrics.actualBoundingBoxLeft)) + IMAGE_PADDING;
    const width =
      left +
      Math.ceil(Math.max(metrics.width, metrics.actualBoundingBoxRight)) +
      IMAGE_PADDING;
    const imageHeight = height + 2 * IMAGE_PADDING;

    renderer.canvas.width = width * CANVAS_SCALE;
    renderer.canvas.height = imageHeight * CANVAS_SCALE;
    renderer.scale(CANVAS_SCALE, CANVAS_SCALE);
    canvasText().fillStyle = TEXT_COLOR;
    renderer.fillText(value, left, ascent + IMAGE_PADDING);

    pdf.addImage(
      renderer.canvas,
      "PNG",
      x - left,
      y - IMAGE_PADDING,
      width,
      imageHeight
    );

    // Keep the Latin portions of a mixed line selectable over its raster text.
    if (!rightToLeft.test(value)) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(TEXT_SIZE);
      for (const match of value.matchAll(selectableRuns)) {
        const [run] = match;
        if (run.trim()) {
          const offset = renderer.measureText(
            value.slice(0, match.index)
          ).width;
          pdf.text(run, x + offset, y + ascent, { renderingMode: "invisible" });
        }
      }
    }
  };

  return { draw, layout };
};
