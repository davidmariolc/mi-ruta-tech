import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  CompassIcon,
  DeviceMobileIcon,
  FlagIcon,
  MagnifyingGlassIcon,
  MicrophoneStageIcon,
  UsersIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { playButtonSound } from "./features/mi-ruta/button-audio";
import {
  STEPS,
  SUMMARY_STEP,
  useRoute,
  useSaveStatus,
} from "./features/mi-ruta/draft";
import { SoundToggle } from "./features/mi-ruta/sound-toggle";
import {
  CommitmentStep,
  PairStep,
  TalentStep,
  VisibilityStep,
} from "./features/mi-ruta/steps";
import { Summary } from "./features/mi-ruta/summary";
import { SummaryConfetti } from "./features/mi-ruta/summary-confetti";

const EventScreen = lazy(() => import("./features/mi-ruta/event-screen"));
const WORKSHOP_MINUTES = STEPS.reduce(
  (total, { minutes }) => total + minutes,
  0
);

const STEP_SCREENS = [
  {
    icon: MagnifyingGlassIcon,
    shortTitle: "Talento",
    Component: TalentStep,
  },
  {
    icon: MicrophoneStageIcon,
    shortTitle: "Presencia",
    Component: VisibilityStep,
  },
  {
    icon: UsersIcon,
    shortTitle: "En parejas",
    Component: PairStep,
  },
  {
    icon: FlagIcon,
    shortTitle: "Compromiso",
    Component: CommitmentStep,
  },
] as const;

const isEventScreen = new URLSearchParams(window.location.search).has("evento");

const SaveIndicator = () => {
  const status = useSaveStatus();
  const StatusIcon =
    status === "unavailable" ? WarningCircleIcon : DeviceMobileIcon;
  let message = "Se guarda en este dispositivo";

  if (status === "saved") {
    message = "Guardado en este dispositivo";
  }
  if (status === "unavailable") {
    message = "El avance se perderá al cerrar esta página.";
  }

  return (
    <output className="save-indicator" data-status={status}>
      <StatusIcon aria-hidden="true" size={18} />
      {message}
    </output>
  );
};

const Workshop = () => {
  const step = useRoute((state) => state.step);
  const hasSeenSummary = useRoute((state) => state.hasSeenSummary);
  const setStep = useRoute((state) => state.setStep);
  const [editingSummary, setEditingSummary] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextFocus = useRef<number | null>(null);
  const screen = STEP_SCREENS[step];
  const isSummary = step === SUMMARY_STEP;
  const prepareConfetti = step === SUMMARY_STEP - 1 && !hasSeenSummary;
  const finishConfetti = useCallback(() => setShowConfetti(false), []);

  useEffect(() => {
    if (nextFocus.current === step) {
      nextFocus.current = null;
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
  }, [step]);

  const navigate = (next: number, celebrate = false) => {
    if (next !== step) {
      playButtonSound(next > step ? "advance" : "edit");
      setShowConfetti(
        celebrate &&
          next === SUMMARY_STEP &&
          !useRoute.getState().hasSeenSummary &&
          window.matchMedia("(prefers-reduced-motion: no-preference)").matches
      );
      nextFocus.current = next;
      setStep(next);
      if (isSummary || next === SUMMARY_STEP) {
        setEditingSummary(isSummary);
      }
    }
  };

  const Screen = screen?.Component;
  const StepIcon = screen?.icon ?? FlagIcon;
  const title = STEPS[step]?.title ?? "Mi ruta en resumen";
  const description =
    STEPS[step]?.description ??
    "Copia tus resultados o guarda la ficha completa.";

  let nextLabel = "Continuar";
  if (editingSummary || step === SUMMARY_STEP - 1) {
    nextLabel = editingSummary ? "Volver al resumen" : "Ver mi resumen";
  }

  return (
    <>
      <header className="site-header">
        <div className="page-width header-inner">
          <span className="brand">
            <span className="brand-mark">
              <CompassIcon aria-hidden="true" size={23} weight="duotone" />
            </span>
            Mi Ruta Tech
          </span>
          <div className="header-tools">
            <span className="event-label">DevFest Ica 2026</span>
            <SoundToggle />
          </div>
        </div>
      </header>

      <div className="page-width workshop-layout">
        <aside className="route-sidebar">
          <div className="route-cover">
            <p className="cover-label">Taller de marca personal</p>
            <p className="cover-title">
              De mi talento{" "}
              <span>
                a mis <em>oportunidades.</em>
              </span>
            </p>
            <p className="cover-time">
              <ClockIcon aria-hidden="true" size={16} /> {WORKSHOP_MINUTES}{" "}
              minutos
            </p>
          </div>
          <nav aria-label="Pasos de Mi Ruta Tech" className="route-navigation">
            <ol>
              {STEPS.map(({ title: stepTitle }, index) => (
                <li key={stepTitle}>
                  <button
                    aria-current={step === index ? "step" : undefined}
                    className="step-link"
                    onClick={() => navigate(index)}
                    type="button"
                  >
                    <span aria-hidden="true" className="step-number">
                      {index + 1}
                    </span>
                    <span aria-hidden="true" className="step-link-short">
                      {STEP_SCREENS[index].shortTitle}
                    </span>
                    <span className="step-link-label">{stepTitle}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <main aria-labelledby="step-title" className="workspace" id="actividad">
          <header className="workspace-header">
            <div className="step-icon">
              <StepIcon aria-hidden="true" size={27} weight="duotone" />
            </div>
            <div className="workspace-meta">
              <span className="step-count">
                {isSummary ? "Resumen" : `Paso ${step + 1} de ${STEPS.length}`}
              </span>
              {STEPS[step] && (
                <span className="step-time">{STEPS[step].minutes} min</span>
              )}
            </div>
            <h1 id="step-title" ref={heading} tabIndex={-1}>
              {title}
            </h1>
            <p>{description}</p>
          </header>

          <div className="workspace-body">
            {Screen ? <Screen /> : <Summary onEdit={navigate} />}
          </div>

          <footer className="workspace-footer" data-navigation={!isSummary}>
            <SaveIndicator />
            {!isSummary && (
              <div className="navigation-actions">
                {step > 0 && (
                  <button
                    className="button button-secondary"
                    onClick={() => navigate(step - 1)}
                    type="button"
                  >
                    <ArrowLeftIcon aria-hidden="true" size={18} /> Atrás
                  </button>
                )}
                <button
                  className="button button-primary"
                  onClick={(event) =>
                    navigate(
                      editingSummary ? SUMMARY_STEP : step + 1,
                      !editingSummary && event.detail > 0
                    )
                  }
                  type="button"
                >
                  {nextLabel} <ArrowRightIcon aria-hidden="true" size={19} />
                </button>
              </div>
            )}
          </footer>
        </main>
      </div>
      <footer className="page-width site-footer">
        <span>Actividad de Mari Moran</span>
      </footer>
      {(prepareConfetti || showConfetti) && (
        <SummaryConfetti active={showConfetti} onComplete={finishConfetti} />
      )}
    </>
  );
};

const App = () =>
  isEventScreen ? (
    <Suspense
      fallback={
        <output className="event-loading">Preparando el código QR…</output>
      }
    >
      <EventScreen />
    </Suspense>
  ) : (
    <Workshop />
  );

export default App;
