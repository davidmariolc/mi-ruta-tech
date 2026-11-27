import { getCommitment, getHeadline, getPresentation, STEPS } from "./draft";
import type { Draft } from "./draft";

interface WorksheetField {
  label: string;
  value: string;
}

export interface WorksheetSection {
  fields: WorksheetField[];
  title: string;
}

const actionComparison = new Intl.Collator("es", {
  ignorePunctuation: true,
  sensitivity: "base",
});

export const getWorksheetSections = (draft: Draft): WorksheetSection[] => {
  const action = draft.action.trim();
  const commitment = getCommitment(draft);
  const sections = [
    {
      fields: [
        { label: "Carrera o especialidad", value: draft.studies },
        {
          label: "Habilidades técnicas",
          value: draft.technicalSkills.join(", "),
        },
        { label: "Fortaleza personal", value: draft.personalSkill },
        { label: "Problema que puedo ayudar a resolver", value: draft.problem },
      ],
      title: STEPS[0].title,
    },
    {
      fields: [
        { label: "Intereses", value: draft.interests },
        {
          label: "Presentación profesional",
          value: getPresentation(draft),
        },
        { label: "Titular de LinkedIn", value: getHeadline(draft) },
        { label: "Proyecto o aprendizaje", value: draft.evidence },
      ],
      title: STEPS[1].title,
    },
    {
      fields: [
        {
          label: "Fortaleza que reconocieron en mí",
          value: draft.receivedStrength,
        },
        {
          label: "Fortaleza que reconocí en mi pareja",
          value: draft.sharedStrength,
        },
      ],
      title: STEPS[2].title,
    },
    {
      fields: [
        { label: "Acción elegida", value: action },
        {
          label: "Mi compromiso de 7 días",
          value:
            actionComparison.compare(action, commitment) === 0
              ? ""
              : commitment,
        },
      ],
      title: STEPS[3].title,
    },
  ];

  return sections
    .map(({ fields, title }) => ({
      fields: fields
        .map(({ label, value }) => ({ label, value: value.trim() }))
        .filter(({ value }) => value.length > 0),
      title,
    }))
    .filter(({ fields }) => fields.length > 0);
};
