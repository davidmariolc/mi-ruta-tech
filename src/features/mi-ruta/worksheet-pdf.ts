import { jsPDF } from "jspdf";

import type { WorksheetSection } from "./worksheet-content";
import { createPdfText } from "./worksheet-pdf-text";

const INSET = 46;
const TOP = 42;
const FOOTER_SPACE = 64;
const TITLE_HEIGHT = 29;
const FIELD_LABEL_HEIGHT = 13;
const FIELD_GAP = 5;
const SECTION_GAP = 8;
const PRIMARY = "#8e2458";
const ACCENT = "#f58a72";
const PRIMARY_SOFT = "#fce7f1";
const BORDER = "#e8c6d5";
const INK = "#342b33";
const MUTED = "#6f6470";
const AUTHOR = "Mari Moran";

export const createWorksheetPdf = (sections: WorksheetSection[]): Blob => {
  const pdf = new jsPDF({
    compress: true,
    format: "letter",
    orientation: "portrait",
    putOnlyUsedFonts: true,
    unit: "pt",
  });

  pdf.setProperties({
    author: AUTHOR,
    subject: "Ficha de marca personal",
    title: "Mi Ruta Tech",
  });

  const { width, height } = pdf.internal.pageSize;
  const right = width - INSET;
  const contentWidth = right - INSET;
  const bottom = height - FOOTER_SPACE;
  const text = createPdfText(pdf, contentWidth);
  let y = TOP;

  const label = (
    value: string,
    baseline: number,
    size: number,
    color: string,
    style: "normal" | "bold" = "normal"
  ) => {
    pdf.setFont("helvetica", style);
    pdf.setFontSize(size);
    pdf.setTextColor(color);
    pdf.text(value, INSET, baseline);
  };

  const addPage = () => {
    pdf.addPage();
    label("Mi Ruta Tech", TOP + 10, 12, PRIMARY, "bold");
    pdf.setDrawColor(BORDER);
    pdf.setLineWidth(0.75);
    pdf.line(INSET, TOP + 19, right, TOP + 19);
    y = TOP + 30;
  };

  const keepSpace = (needed: number) => {
    if (y + needed > bottom) {
      addPage();
    }
  };

  pdf.setFillColor(ACCENT);
  pdf.rect(INSET, TOP, 29, 3, "F");
  pdf.setFont("times", "bold");
  pdf.setFontSize(31);
  pdf.setTextColor(PRIMARY);
  pdf.text("Mi Ruta Tech", INSET, TOP + 36);
  label("De mi talento a mis oportunidades", TOP + 55, 12, MUTED);
  y = TOP + 75;

  for (const section of sections) {
    const fields = section.fields.map(({ label: fieldLabel, value }) => ({
      fieldLabel,
      lines: text.layout(value),
    }));

    const firstLine = fields[0]?.lines[0];
    if (!firstLine) {
      continue;
    }

    keepSpace(TITLE_HEIGHT + FIELD_LABEL_HEIGHT + firstLine.height);
    pdf.setFillColor(PRIMARY_SOFT);
    pdf.roundedRect(INSET, y, contentWidth, 23, 4, 4, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(PRIMARY);
    pdf.text(section.title, INSET + 9, y + 15.5);
    y += TITLE_HEIGHT;

    for (const { fieldLabel, lines } of fields) {
      keepSpace(FIELD_LABEL_HEIGHT + (lines[0]?.height ?? 0));
      label(fieldLabel, y + 10, 9.5, INK, "bold");
      y += FIELD_LABEL_HEIGHT;

      for (const line of lines) {
        keepSpace(line.height);
        text.draw(line, INSET, y);
        y += line.height;
      }

      y += FIELD_GAP;
    }
    y += SECTION_GAP;
  }

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    pdf.setPage(page);
    pdf.setDrawColor(BORDER);
    pdf.setLineWidth(0.75);
    pdf.line(INSET, height - 50, right, height - 50);
    label(`Actividad de ${AUTHOR}`, height - 34, 9, MUTED);
    pdf.text(`${page} / ${pages}`, right, height - 34, { align: "right" });
  }

  return pdf.output("blob");
};
