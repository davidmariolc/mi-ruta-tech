import { load, press, release, setPath } from "button-sounds";
import haloSpaceUrl from "button-sounds/assets/halo-space.mp3?url";
import hi75KnobUrl from "button-sounds/assets/hi75-knob.mp3?url";
import hi75SoftUrl from "button-sounds/assets/hi75-soft.mp3?url";
import raddyMediumUrl from "button-sounds/assets/raddy-medium.mp3?url";
import tonalOnUrl from "button-sounds/assets/tonal-on.mp3?url";
import { create } from "zustand";

const preferenceKey = "mi-ruta-tech-button-sounds";
const sounds = {
  advance: { name: "halo-space", url: haloSpaceUrl, volume: 0.24 },
  edit: { name: "hi75-soft", url: hi75SoftUrl, volume: 0.22 },
  export: { name: "tonal-on", url: tonalOnUrl, volume: 0.25 },
  select: { name: "hi75-knob", url: hi75KnobUrl, volume: 0.2 },
  timer: { name: "raddy-medium", url: raddyMediumUrl, volume: 0.23 },
} as const;

const readPreference = () => {
  try {
    return window.localStorage.getItem(preferenceKey) !== "off";
  } catch {
    return true;
  }
};

export const useButtonAudio = create(() => ({ enabled: readPreference() }));

const setAssetPath = (url: string) => {
  setPath(new URL(".", new URL(url, document.baseURI)).href);
};

export const preloadButtonSounds = () => {
  for (const { name, url } of Object.values(sounds)) {
    setAssetPath(url);
    load(name);
  }
};

export const playButtonSound = (
  action: keyof typeof sounds,
  selected = true
) => {
  if (!useButtonAudio.getState().enabled) {
    return;
  }

  const { name, url, volume } = sounds[action];
  setAssetPath(url);
  const play = selected ? press : release;
  play(name, { volume });
};

export const toggleButtonSounds = () => {
  const enabled = !useButtonAudio.getState().enabled;
  useButtonAudio.setState({ enabled });
  try {
    window.localStorage.setItem(preferenceKey, enabled ? "on" : "off");
  } catch {
    // Keep the preference available for this session.
  }
  playButtonSound("select");
};
