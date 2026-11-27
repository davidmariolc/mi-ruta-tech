import {
  getCommitment,
  getHeadline,
  getPresentation,
  getPresentationFields,
  getSelectedAction,
  OTHER_ACTION,
  STEPS,
} from "./draft";
import type { Draft } from "./draft";
import { WORKSHEET_COPY } from "./worksheet-copy";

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
  const action = getSelectedAction(draft);
  const commitment = getCommitment(draft);
  const otherSelected = draft.action === OTHER_ACTION;
  const presentationFields = getPresentationFields(draft);
  const sections = [
    {
      fields: [
        { label: WORKSHEET_COPY.name, value: draft.name },
        { label: WORKSHEET_COPY.studies, value: draft.studies },
        {
          label: WORKSHEET_COPY.technicalSkills,
          value: draft.technicalSkills.join(", "),
        },
        { label: WORKSHEET_COPY.personalSkill, value: draft.personalSkill },
        { label: WORKSHEET_COPY.problem, value: draft.problem },
      ],
      title: STEPS[0].title,
    },
    {
      fields: [
        {
          label: WORKSHEET_COPY.studentOf,
          value: presentationFields.studentOf,
        },
        {
          label: WORKSHEET_COPY.distinction,
          value: presentationFields.distinction,
        },
        {
          label: WORKSHEET_COPY.interests,
          value: presentationFields.interests,
        },
        {
          label: WORKSHEET_COPY.contribution,
          value: presentationFields.contribution,
        },
        {
          label: WORKSHEET_COPY.presentation,
          value: getPresentation(draft),
        },
        { label: WORKSHEET_COPY.headline, value: getHeadline(draft) },
        { label: WORKSHEET_COPY.evidence, value: draft.evidence },
      ],
      title: STEPS[1].title,
    },
    {
      fields: [
        {
          label: WORKSHEET_COPY.receivedStrength,
          value: draft.receivedStrength,
        },
        {
          label: WORKSHEET_COPY.sharedStrength,
          value: draft.sharedStrength,
        },
      ],
      title: STEPS[2].title,
    },
    {
      fields: [
        {
          label: "Acción elegida",
          value: otherSelected ? WORKSHEET_COPY.other : action,
        },
        { label: WORKSHEET_COPY.other, value: otherSelected ? action : "" },
        {
          label: WORKSHEET_COPY.commitment,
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
