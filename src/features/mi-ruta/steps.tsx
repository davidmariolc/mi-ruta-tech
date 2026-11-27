import {
  CheckIcon,
  ChatCircleTextIcon,
  LightbulbIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import { useRef, useState } from "react";

import {
  ACTIONS,
  getHeadline,
  getPresentation,
  PERSONAL_SKILLS,
  TECHNICAL_SKILLS,
  useRoute,
} from "./draft";
import { PairTimer } from "./pair-timer";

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
      onChange={onChange}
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
      <TextField
        id="studies"
        label="¿Qué estudias?"
        onChange={(value) => setField("studies", value)}
        placeholder="Ej. Ingeniería de Sistemas"
        value={draft.studies}
      />
      <fieldset aria-describedby="skills-hint" className="field">
        <legend>¿Qué habilidades técnicas tienes?</legend>
        <p className="field-hint" id="skills-hint">
          Puedes elegir varias.
        </p>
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
        <legend>¿Qué fortaleza personal te distingue?</legend>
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
        label="¿Qué problema podrías ayudar a resolver?"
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

  return (
    <div className="step-fields">
      <TextField
        id="interests"
        label="¿Qué te interesa hacer o aprender?"
        onChange={(value) => setField("interests", value)}
        placeholder="Ej. Diseñar experiencias accesibles"
        value={draft.interests}
      />
      <div className="draft-panel">
        <TextField
          id="presentation"
          label="Mi presentación profesional"
          onChange={(value) => setField("presentation", value)}
          placeholder="Estudio… Me interesa… Puedo aportar…"
          rows={4}
          value={getPresentation(draft)}
        />
        <TextField
          id="headline"
          label="Mi titular de LinkedIn"
          onChange={(value) => setField("headline", value)}
          placeholder="Carrera | Habilidades | Intereses"
          rows={2}
          value={getHeadline(draft)}
        />
      </div>
      <TextField
        id="evidence"
        label="¿Qué proyecto o aprendizaje puedes mostrar?"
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
        <TextField
          id="received-strength"
          label="¿Qué fortaleza reconocieron en ti?"
          onChange={(value) => setField("receivedStrength", value)}
          placeholder="Lo que me dijo mi pareja"
          rows={2}
          value={draft.receivedStrength}
        />
        <TextField
          id="shared-strength"
          label="¿Qué fortaleza reconociste en tu pareja?"
          onChange={(value) => setField("sharedStrength", value)}
          placeholder="Lo que reconocí en mi pareja"
          rows={2}
          value={draft.sharedStrength}
        />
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
        <legend>Elige una acción</legend>
        <div className="action-options">
          {ACTIONS.map((action) => (
            <label className="action-option" key={action}>
              <input
                checked={draft.action === action}
                name="commitment-action"
                onChange={() => setField("action", action)}
                type="radio"
                value={action}
              />
              <span>{action}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <TextField
        id="commitment"
        label="En los próximos 7 días me comprometo a…"
        onChange={(value) => setField("commitment", value)}
        placeholder="Ej. Publicar el viernes lo que aprendí en mi último proyecto"
        rows={3}
        value={draft.commitment}
      />
      <p className="field-tip">
        <LightbulbIcon aria-hidden="true" size={20} />
        Piensa en una acción pequeña y ponle un día.
      </p>
    </div>
  );
};
