import {
  ClipboardTextIcon,
  DownloadSimpleIcon,
  IdentificationBadgeIcon,
  ShareNetworkIcon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

import { playButtonSound } from "./button-audio";
import { downloadFile } from "./download-file";
import { createProfessionalCard } from "./professional-card-image";

interface ProfessionalCardProps {
  headline: string;
  presentation: string;
}

export const ProfessionalCard = ({
  headline,
  presentation,
}: ProfessionalCardProps) => {
  const image = useRef<File | null | undefined>(undefined);
  const fileUrl = useRef<string | null>(null);
  const [openUrl, setOpenUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [sharing, setSharing] = useState(false);
  const [offerCopy, setOfferCopy] = useState(false);

  const fields = [
    { label: "Presentación profesional", value: presentation },
    { label: "Titular de LinkedIn", value: headline },
  ].filter(({ value }) => Boolean(value));
  const empty = fields.length === 0;
  const nativeShare = typeof navigator.share === "function";
  const shareText = fields
    .map(({ label, value }) => `${label}\n${value}`)
    .join("\n\n");
  let caption = "Tu presentación y tu titular de LinkedIn en una imagen.";
  if (empty) {
    caption = "Añade una presentación o un titular para crear tu tarjeta.";
  } else if (!headline) {
    caption = "Tu presentación en una imagen.";
  } else if (!presentation) {
    caption = "Tu titular de LinkedIn en una imagen.";
  }

  useEffect(
    () => () => {
      if (fileUrl.current) {
        URL.revokeObjectURL(fileUrl.current);
      }
    },
    []
  );

  const getImage = () => {
    if (image.current === undefined) {
      image.current = createProfessionalCard(fields);
    }
    return image.current;
  };

  const saveImage = () => {
    playButtonSound("export");
    try {
      const file = getImage();
      if (!file) {
        setFeedback(
          "La tarjeta es demasiado larga para guardarla como imagen. Puedes compartir el texto o descargar la ficha en PDF."
        );
        return;
      }

      const url = fileUrl.current ?? URL.createObjectURL(file);
      fileUrl.current = url;
      setOpenUrl(url);
      setFeedback("");
      downloadFile(url, file.name);
    } catch {
      setFeedback("No se pudo guardar la imagen. Inténtalo de nuevo.");
    }
  };

  const getShareData = (): ShareData => {
    const title = "Mi Ruta Tech";
    if (typeof navigator.canShare === "function") {
      try {
        const file = getImage();
        if (file && navigator.canShare({ files: [file] })) {
          return { files: [file], title };
        }
      } catch {
        // Text remains available when the PNG cannot be prepared or shared.
      }
    }
    return { text: shareText, title };
  };

  const share = async () => {
    if (sharing) {
      return;
    }

    playButtonSound("export");
    setFeedback("");
    setSharing(true);
    try {
      const data = getShareData();
      if (navigator.userActivation?.isActive === false) {
        setFeedback("Pulsa Compartir de nuevo para abrir el menú.");
      } else {
        await navigator.share(data);
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setOfferCopy(true);
        setFeedback(
          "No se pudo abrir el menú. Puedes copiar el texto para compartirlo."
        );
      }
    }
    setSharing(false);
  };

  const copy = async () => {
    playButtonSound("export");
    try {
      await navigator.clipboard.writeText(shareText);
      setFeedback("Texto copiado para compartir.");
    } catch {
      setFeedback(
        "Selecciona la presentación o el titular para copiarlos manualmente."
      );
    }
  };

  return (
    <section className="summary-item" aria-labelledby="professional-card-title">
      <h2 id="professional-card-title">
        <IdentificationBadgeIcon aria-hidden="true" size={22} />
        Tarjeta profesional
      </h2>
      <p className="empty-value">{caption}</p>
      <div className="summary-export">
        <button
          className="button button-secondary"
          disabled={empty}
          onClick={saveImage}
          type="button"
        >
          <DownloadSimpleIcon aria-hidden="true" size={19} />
          Guardar imagen
        </button>
        {nativeShare && (
          <button
            aria-disabled={sharing || undefined}
            className="button button-secondary"
            disabled={empty}
            onClick={share}
            type="button"
          >
            <ShareNetworkIcon aria-hidden="true" size={19} />
            Compartir
          </button>
        )}
        {(!nativeShare || offerCopy) && (
          <button
            className="button button-secondary"
            disabled={empty}
            onClick={copy}
            type="button"
          >
            <ClipboardTextIcon aria-hidden="true" size={19} />
            Copiar para compartir
          </button>
        )}
        {openUrl && (
          <a
            className="text-button"
            href={openUrl}
            onClick={() => playButtonSound("export")}
            rel="noopener noreferrer"
            target="_blank"
          >
            Abrir imagen
          </a>
        )}
        <output className="export-feedback">{feedback}</output>
      </div>
    </section>
  );
};
