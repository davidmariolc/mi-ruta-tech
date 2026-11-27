import {
  ChatCircleTextIcon,
  ClipboardTextIcon,
  FlagIcon,
  IdentificationBadgeIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { useState } from "react";

import { getCommitment, getHeadline, getPresentation, useRoute } from "./draft";

interface SummaryItemProps {
  icon: Icon;
  label: string;
  onEdit: () => void;
  value: string;
}

const SummaryItem = ({
  icon: ItemIcon,
  label,
  onEdit,
  value,
}: SummaryItemProps) => {
  const [feedback, setFeedback] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback("Copiado al portapapeles.");
    } catch {
      setFeedback("Selecciona el texto para copiarlo manualmente.");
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
              className="button button-secondary"
              onClick={copy}
              type="button"
            >
              <ClipboardTextIcon aria-hidden="true" size={18} /> Copiar
            </button>
            <output className="copy-feedback">{feedback}</output>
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

  return (
    <div className="summary-items">
      <SummaryItem
        icon={ChatCircleTextIcon}
        label="Presentación profesional"
        onEdit={() => onEdit(1)}
        value={getPresentation(draft).trim()}
      />
      <SummaryItem
        icon={IdentificationBadgeIcon}
        label="Titular de LinkedIn"
        onEdit={() => onEdit(1)}
        value={getHeadline(draft).trim()}
      />
      <SummaryItem
        icon={FlagIcon}
        label="Compromiso de 7 días"
        onEdit={() => onEdit(3)}
        value={getCommitment(draft)}
      />
    </div>
  );
};
