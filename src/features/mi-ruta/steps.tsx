import { CheckIcon, ChatCircleTextIcon, PlusIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";

import { playButtonSound } from "./button-audio";
import {
  ACTIONS,
  getHeadline,
  getPresentation,
  getPresentationFields,
  OTHER_ACTION,
  PERSONAL_SKILLS,
  STEPS,
  TECHNICAL_SKILLS,
  useRoute,
} from "./draft";
import { PairTimer } from "./pair-timer";
import { WORKSHEET_COPY } from "./worksheet-copy";

interface TextFieldProps {
  id: string;
  label: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  value: string;
}

export const TextField = ({
  id,
  label,
  onChange,
  placeholder,
  rows,
  value,
}: TextFieldProps) => (
  <div className="field">
    <label htmlFor={id}>{label}</label>
    {rows ? (
      <textarea
        dir="auto"
        id={id}
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        rows={rows}
        value={value}
      />
    ) : (
      <input
        dir="auto"
        id={id}
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        value={value}
      />
    )}
  </div>
);

interface SkillProps {
  checked: boolean;
  name: string;
  onChange: () => void;
  skill: string;
  type: "checkbox" | "radio";
}

const Skill = ({ checked, name, onChange, skill, type }: SkillProps) => (
  <label className="skill">
    <input
      checked={checked}
      className="sr-only"
      name={name}
      onChange={(event) => {
        playButtonSound("select", event.currentTarget.checked);
        onChange();
      }}
      type={type}
      value={skill}
    />
    <span className="skill-label">
      <span aria-hidden="true" className="skill-indicator">
        <CheckIcon size={11} weight="bold" />
      </span>
      {skill}
    </span>
  </label>
);

export const TalentStep = () => {
  const draft = useRoute((state) => state.draft);
  const setField = useRoute((state) => state.setField);
  const [newSkill, setNewSkill] = useState("");
  const [writingStrength, setWritingStrength] = useState(false);
  const customSkillInput = useRef<HTMLInputElement>(null);
  const customSkills = draft.technicalSkills.filter(
    (skill) => !TECHNICAL_SKILLS.includes(skill)
  );

  const toggleTechnicalSkill = (skill: string) => {
    if (draft.technicalSkills.includes(skill)) {
      setField(
        "technicalSkills",
        draft.technicalSkills.filter((selected) => selected !== skill)
      );
      if (customSkills.includes(skill)) {
        customSkillInput.current?.focus();
      }
      return;
    }

    setField("technicalSkills", [...draft.technicalSkills, skill]);
  };

  const addTechnicalSkill = () => {
    const name = newSkill.trim();
    if (!name) {
      return;
    }

    const lowerName = name.toLocaleLowerCase("es");
    const existingOption = TECHNICAL_SKILLS.find(
      (skill) => skill.toLocaleLowerCase("es") === lowerName
    );
    const skill = existingOption ?? name;
    const alreadySelected = draft.technicalSkills.some(
      (selected) => selected.toLocaleLowerCase("es") === lowerName
    );

    if (!alreadySelected) {
      playButtonSound("select");
      setField("technicalSkills", [...draft.technicalSkills, skill]);
    }
    setNewSkill("");
    customSkillInput.current?.focus();
  };

  const selectedStrength =
    !writingStrength && PERSONAL_SKILLS.includes(draft.personalSkill);
  const customStrength = selectedStrength ? "" : draft.personalSkill;

  return (
    <div className="step-fields">
      <div className="worksheet-fields worksheet-fields-paired">
        <TextField
          id="participant-name"
          label={WORKSHEET_COPY.name}
          onChange={(value) => setField("name", value)}
          value={draft.name}
        />
        <TextField
          id="studies"
          label={WORKSHEET_COPY.studies}
          onChange={(value) => setField("studies", value)}
          placeholder="Ej. Ingeniería de Sistemas"
          value={draft.studies}
        />
      </div>
      <fieldset className="field">
        <legend>{WORKSHEET_COPY.technicalSkills}</legend>
        <div className="skills">
          {[...TECHNICAL_SKILLS, ...customSkills].map((skill) => (
            <Skill
              checked={draft.technicalSkills.includes(skill)}
              key={skill}
              name="technical"
              onChange={() => toggleTechnicalSkill(skill)}
              skill={skill}
              type="checkbox"
            />
          ))}
        </div>
        <form
          className="add-skill"
          onSubmit={(event) => {
            event.preventDefault();
            addTechnicalSkill();
          }}
        >
          <label className="sr-only" htmlFor="custom-skill">
            Otra habilidad técnica
          </label>
          <input
            dir="auto"
            id="custom-skill"
            onChange={(event) => setNewSkill(event.currentTarget.value)}
            placeholder="Escribe otra habilidad"
            ref={customSkillInput}
            value={newSkill}
          />
          <button
            aria-label="Agregar habilidad"
            className="button button-secondary"
            disabled={!newSkill.trim()}
            type="submit"
          >
            <PlusIcon aria-hidden="true" size={20} />
          </button>
        </form>
      </fieldset>
      <fieldset className="field">
        <legend>{WORKSHEET_COPY.personalSkill}</legend>
        <div className="skills">
          {PERSONAL_SKILLS.map((skill) => (
            <Skill
              checked={selectedStrength && draft.personalSkill === skill}
              key={skill}
              name="personal"
              onChange={() => {
                setWritingStrength(false);
                setField("personalSkill", skill);
              }}
              skill={skill}
              type="radio"
            />
          ))}
        </div>
        <label className="sr-only" htmlFor="custom-strength">
          Otra fortaleza personal
        </label>
        <input
          className="custom-strength"
          dir="auto"
          id="custom-strength"
          onChange={(event) => {
            setWritingStrength(true);
            setField("personalSkill", event.currentTarget.value);
          }}
          placeholder="Escribe otra fortaleza"
          value={customStrength}
        />
      </fieldset>
      <TextField
        id="problem"
        label={WORKSHEET_COPY.problem}
        onChange={(value) => setField("problem", value)}
        placeholder="Ej. La falta de páginas web accesibles"
        rows={2}
        value={draft.problem}
      />
    </div>
  );
};

export const VisibilityStep = () => {
  const draft = useRoute((state) => state.draft);
  const setField = useRoute((state) => state.setField);
  const fields = getPresentationFields(draft);
  const usesCustomText = draft.presentation !== null;

  return (
    <div className="step-fields">
      <section aria-labelledby="presentation-title" className="draft-panel">
        <h2 className="worksheet-subheading" id="presentation-title">
          {WORKSHEET_COPY.presentation}
        </h2>
        <div className="worksheet-fields worksheet-fields-paired">
          <TextField
            id="student-of"
            label={WORKSHEET_COPY.studentOf}
            onChange={(value) => setField("studentOf", value)}
            value={fields.studentOf}
          />
          <TextField
            id="distinction"
            label={WORKSHEET_COPY.distinction}
            onChange={(value) => setField("distinction", value)}
            value={fields.distinction}
          />
          <TextField
            id="interests"
            label={WORKSHEET_COPY.interests}
            onChange={(value) => setField("interests", value)}
            placeholder="Ej. Diseñar experiencias accesibles"
            value={fields.interests}
          />
          <TextField
            id="contribution"
            label={WORKSHEET_COPY.contribution}
            onChange={(value) => setField("contribution", value)}
            value={fields.contribution}
          />
        </div>
        <div className="presentation-preview">
          <TextField
            id="presentation"
            label="Presentación completa"
            onChange={(value) => setField("presentation", value)}
            placeholder="Completa las frases o escribe tu presentación."
            rows={4}
            value={getPresentation(draft)}
          />
          {usesCustomText && (
            <div className="presentation-preview-actions">
              <p className="field-hint">El resumen usa esta versión editada.</p>
              <button
                className="text-button"
                onClick={() => {
                  playButtonSound("edit");
                  setField("presentation", null);
                }}
                type="button"
              >
                Usar la plantilla
              </button>
            </div>
          )}
        </div>
      </section>
      <TextField
        id="headline"
        label={WORKSHEET_COPY.headline}
        onChange={(value) => setField("headline", value)}
        rows={2}
        value={getHeadline(draft)}
      />
      <TextField
        id="evidence"
        label={WORKSHEET_COPY.evidence}
        onChange={(value) => setField("evidence", value)}
        placeholder="Ej. Diseñé un prototipo para la feria de mi instituto"
        rows={2}
        value={draft.evidence}
      />
    </div>
  );
};

export const PairStep = () => {
  const draft = useRoute((state) => state.draft);
  const setField = useRoute((state) => state.setField);
  const presentation = getPresentation(draft).trim();
  const evidence = draft.evidence.trim();

  return (
    <div className="step-fields">
      <div className="presentation-card">
        <h2>
          <ChatCircleTextIcon aria-hidden="true" size={20} /> Mi presentación
        </h2>
        {presentation ? (
          <p dir="auto">{presentation}</p>
        ) : (
          <p>Cuenta qué estudias, qué te interesa y cómo puedes aportar.</p>
        )}
        {evidence && (
          <p className="presentation-evidence" dir="auto">
            {evidence}
          </p>
        )}
      </div>
      <PairTimer />
      <div className="feedback">
        <section className="worksheet-fields">
          <h2 className="worksheet-subheading">
            {WORKSHEET_COPY.receivedHeading}
          </h2>
          <TextField
            id="received-strength"
            label={WORKSHEET_COPY.receivedStrength}
            onChange={(value) => setField("receivedStrength", value)}
            rows={2}
            value={draft.receivedStrength}
          />
        </section>
        <section className="worksheet-fields">
          <h2 className="worksheet-subheading">
            {WORKSHEET_COPY.sharedHeading}
          </h2>
          <TextField
            id="shared-strength"
            label={WORKSHEET_COPY.sharedStrength}
            onChange={(value) => setField("sharedStrength", value)}
            rows={2}
            value={draft.sharedStrength}
          />
        </section>
      </div>
    </div>
  );
};

export const CommitmentStep = () => {
  const draft = useRoute((state) => state.draft);
  const setField = useRoute((state) => state.setField);

  return (
    <div className="step-fields">
      <fieldset className="field">
        <legend className="sr-only">{STEPS[3].description}</legend>
        <div className="action-options">
          {ACTIONS.map((action) => (
            <label className="action-option" key={action}>
              <input
                checked={draft.action === action}
                name="commitment-action"
                onChange={() => {
                  playButtonSound("select");
                  setField("action", action);
                }}
                type="radio"
                value={action}
              />
              <span>
                {action === OTHER_ACTION ? WORKSHEET_COPY.other : action}
              </span>
            </label>
          ))}
        </div>
        {draft.action === OTHER_ACTION && (
          <TextField
            id="other-action"
            label="Especifica la otra acción"
            onChange={(value) => setField("otherAction", value)}
            value={draft.otherAction}
          />
        )}
      </fieldset>
      <section className="worksheet-fields">
        <h2 className="worksheet-subheading">{WORKSHEET_COPY.nextStep}</h2>
        <TextField
          id="commitment"
          label={WORKSHEET_COPY.commitment}
          onChange={(value) => setField("commitment", value)}
          placeholder="Ej. Publicar el viernes lo que aprendí en mi último proyecto"
          rows={3}
          value={draft.commitment}
        />
      </section>
    </div>
  );
};
