import { DownloadSimpleIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

import { playButtonSound } from "./button-audio";
import { downloadFile } from "./download-file";
import type { WorksheetSection } from "./worksheet-content";

const loadPdf = () => import("./worksheet-pdf");
const FILE_NAME = "mi-ruta-tech-ficha.pdf";
const EMPTY_NOTICE = "Añade al menos una respuesta para descargar tu ficha.";

type DownloadState =
  | { status: "idle" | "generating" | "error" }
  | { status: "ready"; url: string };

export const WorksheetDownload = ({
  sections,
}: {
  sections: WorksheetSection[];
}) => {
  const [result, setResult] = useState<DownloadState>({ status: "idle" });
  const pending = useRef<AbortController | null>(null);
  const file = useRef<string | null>(null);
  const empty = sections.length === 0;
  const generating = result.status === "generating";
  let feedback = "";

  if (empty) {
    feedback = EMPTY_NOTICE;
  } else if (generating) {
    feedback = "Preparando tu ficha…";
  } else if (result.status === "error") {
    feedback = "No se pudo preparar el PDF. Inténtalo de nuevo.";
  }

  useEffect(
    () => () => {
      pending.current?.abort();
      if (file.current) {
        URL.revokeObjectURL(file.current);
      }
    },
    []
  );

  const download = async () => {
    if (result.status === "ready") {
      playButtonSound("export");
      downloadFile(result.url, FILE_NAME);
      return;
    }
    if (empty || pending.current) {
      return;
    }

    playButtonSound("export");
    const request = new AbortController();
    pending.current = request;
    setResult({ status: "generating" });

    try {
      const { createWorksheetPdf } = await loadPdf();
      if (!request.signal.aborted) {
        const url = URL.createObjectURL(createWorksheetPdf(sections));
        file.current = url;
        setResult({ status: "ready", url });
        downloadFile(url, FILE_NAME);
      }
    } catch {
      if (!request.signal.aborted) {
        setResult({ status: "error" });
      }
    }
    pending.current = null;
  };

  return (
    <div className="summary-export">
      <button
        aria-describedby={feedback ? "worksheet-feedback" : undefined}
        aria-disabled={generating || undefined}
        className="button button-primary"
        disabled={empty}
        onClick={download}
        type="button"
      >
        <DownloadSimpleIcon aria-hidden="true" size={19} />
        Descargar ficha en PDF
      </button>
      {result.status === "ready" && (
        <a
          className="text-button"
          href={result.url}
          onClick={() => playButtonSound("export")}
          rel="noopener noreferrer"
          target="_blank"
        >
          Abrir PDF
        </a>
      )}
      <output
        className="export-feedback"
        data-error={result.status === "error"}
        id="worksheet-feedback"
      >
        {feedback}
      </output>
    </div>
  );
};
