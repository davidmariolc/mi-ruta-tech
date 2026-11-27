import { DownloadSimpleIcon } from "@phosphor-icons/react";
import { encode } from "uqr";

import { playButtonSound } from "./button-audio";
import { SoundToggle } from "./sound-toggle";

import "./event-screen.css";

const MODULE_SIZE = 24;
const QUIET_ZONE = 4;

const getQrImage = (url: string) => {
  const { data, size } = encode(url, { border: QUIET_ZONE, ecc: "M" });
  const canvas = document.createElement("canvas");
  const side = size * MODULE_SIZE;
  canvas.width = side;
  canvas.height = side;

  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  context.fillStyle = "#fff";
  context.fillRect(0, 0, side, side);
  context.fillStyle = "#000";
  for (const [rowIndex, row] of data.entries()) {
    for (const [columnIndex, dark] of row.entries()) {
      if (dark) {
        context.fillRect(
          columnIndex * MODULE_SIZE,
          rowIndex * MODULE_SIZE,
          MODULE_SIZE,
          MODULE_SIZE
        );
      }
    }
  }

  return canvas.toDataURL("image/png");
};

const attendeeUrl = new URL(window.location.href);
attendeeUrl.search = "";
attendeeUrl.hash = "";
const qrImage = getQrImage(attendeeUrl.href);
const secure = attendeeUrl.protocol === "https:";
const shortLink = secure
  ? `${attendeeUrl.host}${attendeeUrl.pathname === "/" ? "" : attendeeUrl.pathname}`
  : attendeeUrl.href;

const EventScreen = () => (
  <main className="page-width event-screen">
    <div className="event-slide">
      <section className="event-intro">
        <p className="event-kicker">DevFest Ica 2026 · Mari Moran</p>
        <h1>
          Abre <span>Mi Ruta Tech</span>
        </h1>
        <p>
          Escanea el código con la cámara de tu celular o escribe el enlace.
        </p>
        <a className="event-link" href={attendeeUrl.href}>
          {shortLink}
        </a>
      </section>
      {qrImage && (
        <img
          alt="Código QR para abrir Mi Ruta Tech"
          className="event-qr"
          height={480}
          src={qrImage}
          width={480}
        />
      )}
    </div>
    <footer className="event-tools">
      {!secure && (
        <p>
          Abre esta pantalla desde la URL pública HTTPS antes de proyectarla.
        </p>
      )}
      <SoundToggle />
      {qrImage && (
        <a
          className="button button-secondary"
          download="mi-ruta-tech-qr.png"
          href={qrImage}
          onClick={() => playButtonSound("export")}
        >
          <DownloadSimpleIcon aria-hidden="true" size={20} /> Descargar QR
        </a>
      )}
    </footer>
  </main>
);

export default EventScreen;
