import { ChatCircleTextIcon } from "@phosphor-icons/react";

import { playButtonSound } from "./button-audio";
import {
  ACTIONS,
  getHeadline,
  getPresentation,
  getPresentationFields,
  OTHER_ACTION,
  STEPS,
  useRoute,
} from "./draft";
import { PairTimer } from "./pair-timer";
import { WORKSHEET_COPY } from "./worksheet-copy";

interface TextFieldProps {
  hint?: string;
  id: string;
  label: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  value: string;
}

export const TextField = ({
  hint,
  id,
  label,
  onChange,
  placeholder,
  rows,
  value,
}: TextFieldProps) => {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p className="field-hint" id={hintId}>
          {hint}
        </p>
      )}
      {rows ? (
        <textarea
          aria-describedby={hintId}
          dir="auto"
          id={id}
          onChange={(event) => onChange(event.currentTarget.value)}
          placeholder={placeholder}
          rows={rows}
          value={value}
        />
      ) : (
        <input
          aria-describedby={hintId}
          dir="auto"
          id={id}
          onChange={(event) => onChange(event.currentTarget.value)}
          placeholder={placeholder}
          value={value}
        />
      )}
    </div>
  );
};

export const TalentStep = () => {
  const draft = useRoute((state) => state.draft);
  const setField = useRoute((state) => state.setField);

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
      <TextField
        hint="Por ejemplo, programación, análisis de datos, UX/UI, ciberseguridad y redes."
        id="technical-skills"
        label={WORKSHEET_COPY.technicalSkills}
        onChange={(value) => setField("technicalSkills", value)}
        placeholder="Escribe tus habilidades técnicas"
        value={draft.technicalSkills}
      />
      <TextField
        hint="Por ejemplo, creatividad, comunicación, pensamiento crítico y trabajo en equipo."
        id="personal-skill"
        label={WORKSHEET_COPY.personalSkill}
        onChange={(value) => setField("personalSkill", value)}
        placeholder="Escribe tu fortaleza personal"
        value={draft.personalSkill}
      />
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
