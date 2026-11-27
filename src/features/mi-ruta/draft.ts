import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const STEPS = [
  { title: "Descubre tu talento", minutes: 2 },
  { title: "Haz visible tu talento", minutes: 3 },
  { title: "Reto en parejas", minutes: 5 },
  { title: "Tu próximo paso", minutes: 1 },
] as const;

export const SUMMARY_STEP = STEPS.length;

export const TECHNICAL_SKILLS = [
  "Programación",
  "Análisis de datos",
  "UX/UI",
  "Ciberseguridad",
  "Redes",
  "Inteligencia artificial",
];

export const PERSONAL_SKILLS = [
  "Comunicación",
  "Creatividad",
  "Pensamiento crítico",
  "Trabajo en equipo",
];

export const OTHER_ACTION = "Otra acción";
export const ACTIONS = [
  "Actualizar mi titular de LinkedIn",
  "Mejorar mi «Acerca de»",
  "Compartir un proyecto o aprendizaje en LinkedIn",
  "Conectar con profesionales",
  "Actualizar mi portafolio o GitHub",
  OTHER_ACTION,
];

const draftSchema = z.object({
  studies: z.string().default(""),
  technicalSkills: z.array(z.string()).default([]),
  personalSkill: z.string().default(""),
  problem: z.string().default(""),
  interests: z.string().default(""),
  presentation: z.string().nullable().default(null),
  headline: z.string().nullable().default(null),
  evidence: z.string().default(""),
  receivedStrength: z.string().default(""),
  sharedStrength: z.string().default(""),
  action: z.string().default(""),
  commitment: z.string().default(""),
});

const savedSchema = z.object({
  draft: draftSchema,
  step: z.number().int().min(0).max(SUMMARY_STEP),
});

export type Draft = z.infer<typeof draftSchema>;
type SaveStatus = "idle" | "saved" | "unavailable";

interface RouteState {
  draft: Draft;
  step: number;
  setField: <Key extends keyof Draft>(field: Key, value: Draft[Key]) => void;
  setStep: (step: number) => void;
}

export const useSaveStatus = create<SaveStatus>(() => "idle");

export const useRoute = create<RouteState>()(
  persist(
    (set) => ({
      draft: draftSchema.parse({}),
      step: 0,
      setField: (field, value) => {
        set((state) => ({ draft: { ...state.draft, [field]: value } }));
      },
      setStep: (step) => {
        set({ step });
      },
    }),
    {
      name: "mi-ruta-tech-draft",
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          try {
            return window.localStorage.getItem(name);
          } catch {
            useSaveStatus.setState("unavailable");
            return null;
          }
        },
        removeItem: (name) => {
          window.localStorage.removeItem(name);
        },
        setItem: (name, value) => {
          try {
            window.localStorage.setItem(name, value);
            useSaveStatus.setState("saved");
          } catch {
            useSaveStatus.setState("unavailable");
          }
        },
      })),
      partialize: ({ draft, step }) => ({ draft, step }),
      merge: (persisted, current) => {
        const parsed = savedSchema.safeParse(persisted);
        if (parsed.success) {
          useSaveStatus.setState("saved");
          return { ...current, ...parsed.data };
        }

        return current;
      },
    }
  )
);

const sentenceEnding = /[.!?…]$/u;
const skillList = new Intl.ListFormat("es");

const sentence = (intro: string, value: string) => {
  const content = value.trim();
  if (!content) {
    return "";
  }

  const ending = sentenceEnding.test(content) ? "" : ".";
  return `${intro} ${content}${ending}`;
};

export const getPresentation = (draft: Draft) => {
  const strengths = [...draft.technicalSkills, draft.personalSkill].filter(
    Boolean
  );

  return (
    draft.presentation ??
    [
      sentence("Estudio", draft.studies),
      sentence("Mis habilidades incluyen", skillList.format(strengths)),
      sentence("Me interesa", draft.interests),
      sentence("Me gustaría ayudar a resolver", draft.problem),
    ]
      .filter(Boolean)
      .join(" ")
  );
};

export const getHeadline = (draft: Draft) =>
  draft.headline ??
  [draft.studies, draft.technicalSkills.join(", "), draft.interests]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" | ");

export const getCommitment = (draft: Draft) =>
  draft.commitment.trim() ||
  (draft.action === OTHER_ACTION ? "" : draft.action);
