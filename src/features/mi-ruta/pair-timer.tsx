import { PlayIcon, TimerIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import { playButtonSound } from "./button-audio";

const TURN_SECONDS = 120;
const MILLISECONDS_PER_SECOND = 1000;

interface Turn {
  deadline: number;
  number: 1 | 2;
}

const getRemaining = (turn: Turn) =>
  Math.max(
    0,
    Math.ceil((turn.deadline - Date.now()) / MILLISECONDS_PER_SECOND)
  );

export const PairTimer = () => {
  const [turn, setTurn] = useState<Turn | null>(null);
  const [remaining, setRemaining] = useState(TURN_SECONDS);

  useEffect(() => {
    if (!turn) {
      return;
    }

    const update = () => {
      const next = getRemaining(turn);
      setRemaining(next);
      if (next === 0) {
        window.clearInterval(interval);
      }
    };

    const interval = window.setInterval(update, 250);
    document.addEventListener("visibilitychange", update);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", update);
    };
  }, [turn]);

  const start = () => {
    playButtonSound("timer");
    const number = turn?.number === 1 ? 2 : 1;
    setRemaining(TURN_SECONDS);
    setTurn({
      deadline: Date.now() + TURN_SECONDS * MILLISECONDS_PER_SECOND,
      number,
    });
  };

  const running = turn !== null && remaining > 0;
  let action = "Iniciar primer turno";
  let status = "2 minutos por persona";

  if (turn?.number === 1) {
    action = "Iniciar segundo turno";
    status = running ? "Primer turno en curso" : "Terminó el primer turno.";
  }
  if (turn?.number === 2) {
    action = "Volver a empezar";
    status = running
      ? "Segundo turno en curso"
      : "Terminaron los dos turnos. Compartan sus fortalezas.";
  }

  const minutes = Math.floor(remaining / 60);
  const seconds = String(remaining % 60).padStart(2, "0");

  return (
    <section aria-label="Temporizador opcional" className="pair-timer">
      <div className="timer-display">
        <TimerIcon aria-hidden="true" size={24} />
        <span
          aria-label={`${minutes} minutos y ${remaining % 60} segundos`}
          role="timer"
        >
          {minutes}:{seconds}
        </span>
      </div>
      <div className="timer-controls">
        <output>{status}</output>
        <button
          aria-disabled={running}
          className="button button-secondary"
          onClick={() => {
            if (!running) {
              start();
            }
          }}
          type="button"
        >
          <PlayIcon aria-hidden="true" size={16} />
          {action}
        </button>
      </div>
    </section>
  );
};
