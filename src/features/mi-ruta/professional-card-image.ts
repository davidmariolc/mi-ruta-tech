import { wrapText } from "./wrap-text";

const CARD_WIDTH = 1080;
const MAX_CARD_HEIGHT = 4096;
const INSET = 76;
const HEADER_HEIGHT = 233;
const BODY_TOP = 293;
const LABEL_SPACE = 48;
const LINE_HEIGHT = 53;
const SECTION_GAP = 53;
const FOOTER_SPACE = 137;

const PAPER = "#fff8fb";
const PRIMARY = "#8e2458";
const PRIMARY_SOFT = "#fce7f1";
const ACCENT = "#f58a72";
const BORDER = "#e8c6d5";
const INK = "#342b33";
const MUTED = "#6f6470";
const SANS = '"Avenir Next", Arial, sans-serif';
const BODY_FONT = `36px ${SANS}`;
const PNG_PREFIX = "data:image/png;base64,";

export interface ProfessionalCardField {
  label: string;
  value: string;
}

export const createProfessionalCard = (
  fields: ProfessionalCardField[]
): File | null => {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("No se puede preparar la tarjeta profesional.");
  }

  const contentWidth = CARD_WIDTH - 2 * INSET;
  context.font = BODY_FONT;
  const measure = (text: string) => context.measureText(text).width;
  const blocks = [];
  let bottom = BODY_TOP;

  for (const { label, value } of fields) {
    if (blocks.length) {
      bottom += SECTION_GAP;
    }

    const available = MAX_CARD_HEIGHT - bottom - LABEL_SPACE - FOOTER_SPACE;
    const maxLines = Math.floor(available / LINE_HEIGHT);
    if (maxLines < 1) {
      return null;
    }
    const lines = wrapText(value, contentWidth, measure, maxLines + 1);
    if (lines.length > maxLines) {
      return null;
    }
    blocks.push({ label, lines, top: bottom });
    bottom += LABEL_SPACE + lines.length * LINE_HEIGHT;
  }

  canvas.width = CARD_WIDTH;
  canvas.height = bottom + FOOTER_SPACE;

  context.fillStyle = PAPER;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = PRIMARY_SOFT;
  context.fillRect(0, 0, CARD_WIDTH, HEADER_HEIGHT);
  context.fillStyle = ACCENT;
  context.fillRect(INSET, 50, 76, 6);

  context.fillStyle = PRIMARY;
  context.font = '76px Georgia, "Times New Roman", serif';
  context.fillText("Mi Ruta Tech", INSET, 139);
  context.fillStyle = MUTED;
  context.font = `30px ${SANS}`;
  context.fillText("De mi talento a mis oportunidades", INSET, 191);

  for (const { label, lines, top } of blocks) {
    context.fillStyle = PRIMARY;
    context.font = `700 29px ${SANS}`;
    context.fillText(label, INSET, top);
    context.fillStyle = INK;
    context.font = BODY_FONT;
    for (const [index, line] of lines.entries()) {
      context.fillText(
        line,
        INSET,
        top + LABEL_SPACE + LINE_HEIGHT * index,
        contentWidth
      );
    }
  }

  context.fillStyle = BORDER;
  context.fillRect(INSET, bottom + 8, contentWidth, 2);
  context.fillStyle = MUTED;
  context.font = `26px ${SANS}`;
  context.fillText("Actividad de Mari Moran", INSET, bottom + 61);

  // Encode synchronously so the share menu can open within the same user gesture.
  const dataUrl = canvas.toDataURL("image/png");
  if (!dataUrl.startsWith(PNG_PREFIX)) {
    throw new Error("No se puede convertir la tarjeta a PNG.");
  }

  const bytes = Uint8Array.from(
    atob(dataUrl.slice(PNG_PREFIX.length)),
    (character) => character.codePointAt(0) ?? 0
  );
  return new File([bytes], "mi-ruta-tech-tarjeta.png", { type: "image/png" });
};
