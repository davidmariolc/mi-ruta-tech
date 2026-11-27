import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const STEPS = [
  {
    title: "Descubre tu talento",
    description:
      "Tu marca personal empieza por reconocer lo que sabes hacer y el valor que puedes aportar.",
    minutes: 2,
  },
  {
    title: "Haz visible tu talento",
    description:
      "Piensa en cómo te presentarías en LinkedIn. No necesitas tener años de experiencia para mostrar lo que sabes.",
    minutes: 3,
  },
  {
    title: "Reto en parejas: presenta tu marca tech",
    description:
      "En pareja, cada uno tendrá 2 minutos para presentar su marca personal. Luego, compartan una fortaleza que identificaron en el otro.",
    minutes: 5,
  },
  {
    title: "Mi compromiso de los próximos 7 días",
    description: "Elige una acción concreta para hacer más visible tu talento:",
    minutes: 1,
  },
] as const;

export const SUMMARY_STEP = STEPS.length;

export const TECHNICAL_SKILLS = [
  "Programación",
  "Análisis de datos",
  "UX/UI",
  "Ciberseguridad",
  "Redes",
];

export const PERSONAL_SKILLS = [
  "Creatividad",
  "Comunicación",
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
  name: z.string().default(""),
  studies: z.string().default(""),
  technicalSkills: z.array(z.string()).default([]),
  personalSkill: z.string().default(""),
  problem: z.string().default(""),
  studentOf: z.string().nullable().default(null),
  distinction: z.string().nullable().default(null),
  interests: z.string().default(""),
  contribution: z.string().nullable().default(null),
  presentation: z.string().nullable().default(null),
  headline: z.string().nullable().default(null),
  evidence: z.string().default(""),
  receivedStrength: z.string().default(""),
  sharedStrength: z.string().default(""),
  action: z.string().default(""),
  otherAction: z.string().default(""),
  commitment: z.string().default(""),
});

const savedSchema = z.object({
  draft: draftSchema,
  step: z.number().int().min(0).max(SUMMARY_STEP),
  hasSeenSummary: z.boolean().default(false),
});

export type Draft = z.infer<typeof draftSchema>;
type SaveStatus = "idle" | "saved" | "unavailable";

interface RouteState {
  draft: Draft;
  step: number;
  hasSeenSummary: boolean;
  setField: <Key extends keyof Draft>(field: Key, value: Draft[Key]) => void;
  setStep: (step: number) => void;
}

export const useSaveStatus = create<SaveStatus>(() => "idle");

export const useRoute = create<RouteState>()(
  persist(
    (set) => ({
      draft: draftSchema.parse({}),
      step: 0,
      hasSeenSummary: false,
      setField: (field, value) => {
        set((state) => ({ draft: { ...state.draft, [field]: value } }));
      },
      setStep: (step) => {
        set((state) => ({
          step,
          hasSeenSummary: state.hasSeenSummary || step === SUMMARY_STEP,
        }));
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
      partialize: ({ draft, step, hasSeenSummary }) => ({
        draft,
        step,
        hasSeenSummary,
      }),
      merge: (persisted, current) => {
        const parsed = savedSchema.safeParse(persisted);
        if (parsed.success) {
          useSaveStatus.setState("saved");
          return {
            ...current,
            ...parsed.data,
            hasSeenSummary:
              parsed.data.hasSeenSummary || parsed.data.step === SUMMARY_STEP,
          };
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

export const getPresentationFields = (draft: Draft) => {
  const strengths = [...draft.technicalSkills, draft.personalSkill].filter(
    Boolean
  );
  const problem = draft.problem.trim();

  return {
    studentOf: draft.studentOf ?? draft.studies,
    distinction: draft.distinction ?? skillList.format(strengths),
    interests: draft.interests,
    contribution:
      draft.contribution ?? (problem ? `ayudando a resolver ${problem}` : ""),
  };
};

export const getPresentation = (draft: Draft) => {
  if (draft.presentation !== null) {
    return draft.presentation;
  }
  const { studentOf, distinction, interests, contribution } =
    getPresentationFields(draft);
  return [
    sentence("Soy estudiante de", studentOf),
    sentence("Me destaca", distinction),
    sentence("Me interesa", interests),
    sentence("Puedo aportar", contribution),
  ]
    .filter(Boolean)
    .join(" ");
};

export const getHeadline = (draft: Draft) =>
  draft.headline ??
  [draft.studies, draft.technicalSkills.join(", "), draft.interests]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" | ");

export const getSelectedAction = (draft: Draft) =>
  (draft.action === OTHER_ACTION ? draft.otherAction : draft.action).trim();

export const getCommitment = (draft: Draft) =>
  draft.commitment.trim() || getSelectedAction(draft);
