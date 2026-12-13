import type { Category } from './content';

export type AnswerMap = Record<string, string | undefined>;

export type IntroKey =
  | 'danger'
  | 'housing'
  | 'basic'
  | 'health'
  | 'immigration'
  | 'general'
  | 'skipped';

export interface Evaluation {
  intro: IntroKey;
  categories: Category[];
  danger: boolean;
  answered: number;
}

/**
 * Turns eight non-diagnostic answers into referral categories.
 * It never produces a score, a severity or a label.
 */
export function evaluate(answers: AnswerMap): Evaluation {
  const answered = Object.values(answers).filter(Boolean).length;
  const categories: Category[] = [];
  const add = (category: Category) => {
    if (!categories.includes(category)) categories.push(category);
  };

  const sleep = answers.sleep;
  const safety = answers.safety;
  const food = answers.food;
  const documents = answers.documents;
  const money = answers.money;
  const health = answers.health;
  const language = answers.language;

  const danger =
    safety === 'unsafe' || sleep === 'vehicle' || sleep === 'outside';

  const housing =
    sleep === 'friends' ||
    sleep === 'motel' ||
    sleep === 'shelter' ||
    sleep === 'vehicle' ||
    sleep === 'outside' ||
    sleep === 'unsure' ||
    safety === 'uneasy';

  const foodNeed = food === 'some' || food === 'none';
  const moneyNeed = money === 'little' || money === 'none';
  const paperNeed = documents === 'elsewhere' || documents === 'lost';
  const healthNeed = health === 'care' || health === 'meds';
  const adminNeed = language === 'language' || language === 'status' || language === 'both';

  if (danger) {
    add('urgence');
    add('violence');
  }
  if (housing) add('hebergement');
  if (foodNeed) add('alimentation');
  if (moneyNeed || paperNeed) add('droits');
  if (healthNeed) add('sante');
  if (adminNeed) add('immigration');

  let intro: IntroKey = 'general';
  if (answered === 0) intro = 'skipped';
  else if (danger) intro = 'danger';
  else if (housing) intro = 'housing';
  else if (foodNeed || moneyNeed || paperNeed) intro = 'basic';
  else if (healthNeed) intro = 'health';
  else if (adminNeed) intro = 'immigration';

  return { intro, categories, danger, answered };
}
