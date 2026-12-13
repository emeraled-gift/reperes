import { STORAGE_KEYS } from '../lib/constants';
import { evaluate } from '../lib/reperage';
import type { AnswerMap, IntroKey } from '../lib/reperage';

interface SavedResources {
  ids: string[];
  savedAt: string;
}

function readSaved(): SavedResources | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.resources);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const value = parsed as { ids?: unknown; savedAt?: unknown };
    if (!Array.isArray(value.ids)) return null;
    return {
      ids: value.ids.filter((id): id is string => typeof id === 'string'),
      savedAt: typeof value.savedAt === 'string' ? value.savedAt : '',
    };
  } catch {
    return null;
  }
}

function writeSaved(ids: string[]): boolean {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.resources,
      JSON.stringify({ ids, savedAt: new Date().toISOString() } satisfies SavedResources),
    );
    return true;
  } catch {
    return false;
  }
}

function clearSaved(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.resources);
  } catch {
    // Nothing to do: the UI still removes the cards from this view.
  }
}

export function initReperage(): void {
  const root = document.querySelector<HTMLElement>('[data-survey]');
  if (!root) return;
  document.documentElement.dataset.enhanced = 'true';

  const body = root.querySelector<HTMLElement>('[data-survey-body]');
  const result = root.querySelector<HTMLElement>('[data-result]');
  const resultInner = root.querySelector<HTMLElement>('[data-result-inner]');
  const resultTitle = root.querySelector<HTMLElement>('[data-result-focus]');
  const intro = root.querySelector<HTMLElement>('[data-result-intro]');
  const emergency = root.querySelector<HTMLElement>('[data-result-emergency]');
  const cardsHost = root.querySelector<HTMLElement>('[data-result-cards]');
  const cardsLabel = root.querySelector<HTMLElement>('[data-cards-label]');
  const empty = root.querySelector<HTMLElement>('[data-result-empty]');
  const keep = root.querySelector<HTMLButtonElement>('[data-keep]');
  const remove = root.querySelector<HTMLButtonElement>('[data-remove]');
  const status = root.querySelector<HTMLElement>('[data-save-status]');
  const restart = root.querySelector<HTMLButtonElement>('[data-restart]');
  const progress = root.querySelector<HTMLElement>('[data-survey-progress]');
  const dots = Array.from(root.querySelectorAll<HTMLElement>('[data-progress-dot]'));
  const pool = document.querySelector<HTMLElement>('[data-result-pool]');

  if (
    !body ||
    !result ||
    !resultInner ||
    !resultTitle ||
    !intro ||
    !cardsHost ||
    !empty ||
    !keep ||
    !remove ||
    !status ||
    !pool
  ) {
    return;
  }

  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  const progressTemplate = root.dataset.progressTemplate ?? '';
  const answers: AnswerMap = {};
  let current = 0;
  let chosenIds: string[] = [];

  const introMap: Record<IntroKey, string | undefined> = {
    danger: root.dataset.introDanger,
    housing: root.dataset.introHousing,
    basic: root.dataset.introBasic,
    health: root.dataset.introHealth,
    immigration: root.dataset.introImmigration,
    general: root.dataset.introGeneral,
    skipped: root.dataset.introSkipped,
  };

  const allPoolCards = Array.from(
    pool.querySelectorAll<HTMLElement>('[data-resource-card]'),
  );

  const updateProgress = () => {
    if (progress) {
      progress.textContent = progressTemplate
        .split('{current}')
        .join(String(current + 1))
        .split('{total}')
        .join(String(steps.length));
    }
    dots.forEach((dot, index) => {
      dot.dataset.state =
        index < current ? 'done' : index === current ? 'current' : 'todo';
    });
  };

  const showStep = (index: number, moveFocus = true) => {
    current = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, stepIndex) => {
      step.hidden = stepIndex !== current;
    });
    updateProgress();
    if (moveFocus) {
      const legend = steps[current]?.querySelector<HTMLElement>('[data-step-title]');
      legend?.focus({ preventScroll: false });
    }
  };

  const selectedValue = (step: HTMLElement): string | undefined => {
    const checked = step.querySelector<HTMLInputElement>('input[type="radio"]:checked');
    return checked?.value;
  };

  const stepId = (step: HTMLElement): string => step.dataset.questionId ?? '';

  const advance = () => {
    const step = steps[current];
    if (!step) return;
    const id = stepId(step);
    if (id) answers[id] = selectedValue(step);
    if (current < steps.length - 1) {
      showStep(current + 1);
      return;
    }
    finish();
  };

  const skip = () => {
    const step = steps[current];
    if (!step) return;
    const id = stepId(step);
    if (id) answers[id] = undefined;
    step.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((input) => {
      input.checked = false;
    });
    if (current < steps.length - 1) {
      showStep(current + 1);
      return;
    }
    finish();
  };

  const chooseCards = (categories: string[]): HTMLElement[] => {
    const chosen: HTMLElement[] = [];
    for (const category of categories) {
      const match = allPoolCards.find(
        (card) => card.dataset.category === category && !chosen.includes(card),
      );
      if (match) chosen.push(match);
      if (chosen.length === 3) return chosen;
    }
    for (const card of allPoolCards) {
      if (!chosen.includes(card)) chosen.push(card);
      if (chosen.length === 3) break;
    }
    return chosen;
  };

  const refreshKeep = () => {
    const saved = readSaved();
    const hasSaved = Boolean(saved && saved.ids.length);
    keep.hidden = hasSaved || chosenIds.length === 0;
    remove.hidden = !hasSaved;
  };

  const revealResult = () => {
    const evaluation = evaluate(answers);
    intro.textContent = introMap[evaluation.intro] ?? '';
    if (emergency) emergency.hidden = !evaluation.danger;

    const cards = chooseCards(evaluation.categories);
    chosenIds = cards
      .map((card) => card.dataset.resourceId)
      .filter((id): id is string => Boolean(id));
    cardsHost.replaceChildren(...cards.map((card) => card.cloneNode(true)));
    cardsHost.hidden = cards.length === 0;
    if (cardsLabel) cardsLabel.hidden = cards.length === 0;
    empty.hidden = cards.length !== 0;
    status.textContent = '';
    refreshKeep();

    body.hidden = true;
    result.hidden = false;
    resultTitle.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'start' });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void import('motion/react')
        .then(({ animate, stagger }) => {
          animate(
            resultInner,
            { opacity: [0, 1], y: [10, 0] },
            { duration: 0.35, ease: 'easeOut' },
          );
          animate(
            Array.from(cardsHost.children),
            { opacity: [0, 1], y: [8, 0] },
            { duration: 0.32, delay: stagger(0.06), ease: 'easeOut' },
          );
        })
        .catch(() => {
          // The result is already visible; motion is optional.
        });
    }
  };

  const finish = () => {
    revealResult();
  };

  root.querySelectorAll<HTMLButtonElement>('[data-next]').forEach((button) => {
    button.addEventListener('click', advance);
  });
  root.querySelectorAll<HTMLButtonElement>('[data-back]').forEach((button) => {
    button.addEventListener('click', () => showStep(current - 1));
  });
  root.querySelectorAll<HTMLButtonElement>('[data-skip]').forEach((button) => {
    button.addEventListener('click', skip);
  });

  keep.addEventListener('click', () => {
    if (!chosenIds.length) return;
    if (writeSaved(chosenIds)) {
      status.textContent = root.dataset.kept ?? '';
    } else {
      status.textContent = root.dataset.keepError ?? '';
    }
    refreshKeep();
  });

  remove.addEventListener('click', () => {
    clearSaved();
    status.textContent = root.dataset.removed ?? '';
    refreshKeep();
  });

  restart?.addEventListener('click', () => {
    Object.keys(answers).forEach((key) => {
      delete answers[key];
    });
    root.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((input) => {
      input.checked = false;
    });
    result.hidden = true;
    body.hidden = false;
    cardsHost.replaceChildren();
    intro.textContent = '';
    status.textContent = '';
    chosenIds = [];
    if (emergency) emergency.hidden = true;
    showStep(0);
  });

  showStep(0, false);
}
