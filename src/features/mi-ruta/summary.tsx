import {
  ChatCircleTextIcon,
  CheckIcon,
  ClipboardTextIcon,
  FlagIcon,
  IdentificationBadgeIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { useState } from "react";

import { playButtonSound } from "./button-audio";
import { getCommitment, getHeadline, getPresentation, useRoute } from "./draft";
import { ProfessionalCard } from "./professional-card";
import { getWorksheetSections } from "./worksheet-content";
import { WorksheetDownload } from "./worksheet-download";

interface SummaryItemProps {
  icon: Icon;
  label: string;
  onEdit: () => void;
  value: string;
}

const COPY_FEEDBACK = {
  copied: "Copiado al portapapeles.",
  error: "Selecciona el texto para copiarlo manualmente.",
  idle: "",
};

const SummaryItem = ({
  icon: ItemIcon,
  label,
  onEdit,
  value,
}: SummaryItemProps) => {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );
  const copied = copyStatus === "copied";
  const CopyIcon = copied ? CheckIcon : ClipboardTextIcon;

  const copy = async () => {
    playButtonSound("export");
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <section className="summary-item">
      <div className="summary-item-header">
        <h2>
          <ItemIcon aria-hidden="true" size={22} /> {label}
        </h2>
        <button
          aria-label={`Editar ${label.toLocaleLowerCase("es")}`}
          className="text-button"
          onClick={onEdit}
          type="button"
        >
          Editar
        </button>
      </div>
      {value ? (
        <>
          <p className="selectable-text" dir="auto">
            {value}
          </p>
          <div className="copy-actions">
            <button
              aria-label={`Copiar ${label.toLocaleLowerCase("es")}`}
              className="button button-secondary copy-button"
              data-copied={copied}
              onClick={copy}
              type="button"
            >
              <CopyIcon aria-hidden="true" size={18} />
              {copied ? "Copiado" : "Copiar"}
            </button>
            <output
              className={copyStatus === "error" ? "copy-feedback" : "sr-only"}
            >
              {COPY_FEEDBACK[copyStatus]}
            </output>
          </div>
        </>
      ) : (
        <p className="empty-value">Puedes completarlo cuando quieras.</p>
      )}
    </section>
  );
};

export const Summary = ({ onEdit }: { onEdit: (step: number) => void }) => {
  const draft = useRoute((state) => state.draft);
  const presentation = getPresentation(draft).trim();
  const headline = getHeadline(draft).trim();

  return (
    <div className="summary-items">
      <div className="summary-results">
        <SummaryItem
          icon={ChatCircleTextIcon}
          label="Presentación profesional"
          onEdit={() => onEdit(1)}
          value={presentation}
        />
        <SummaryItem
          icon={IdentificationBadgeIcon}
          label="Titular de LinkedIn"
          onEdit={() => onEdit(1)}
          value={headline}
        />
        <SummaryItem
          icon={FlagIcon}
          label="Compromiso de 7 días"
          onEdit={() => onEdit(3)}
          value={getCommitment(draft)}
        />
      </div>
      <div className="summary-files">
        <ProfessionalCard headline={headline} presentation={presentation} />
        <WorksheetDownload sections={getWorksheetSections(draft)} />
      </div>
    </div>
  );
};
