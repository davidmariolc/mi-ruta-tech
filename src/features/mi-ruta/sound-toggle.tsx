import { SpeakerHighIcon, SpeakerSlashIcon } from "@phosphor-icons/react";
import { useEffect } from "react";

import {
  preloadButtonSounds,
  toggleButtonSounds,
  useButtonAudio,
} from "./button-audio";

export const SoundToggle = () => {
  const enabled = useButtonAudio((state) => state.enabled);
  const SpeakerIcon = enabled ? SpeakerHighIcon : SpeakerSlashIcon;

  useEffect(() => {
    if (enabled) {
      preloadButtonSounds();
    }
  }, [enabled]);

  return (
    <button
      aria-label="Sonido"
      aria-pressed={enabled}
      className="sound-toggle"
      onClick={toggleButtonSounds}
      type="button"
    >
      <SpeakerIcon aria-hidden="true" size={19} />
      <span className="sound-toggle-label">Sonido</span>
    </button>
  );
};
