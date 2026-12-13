export type SakuranboMode = "addition" | "subtraction";
export type SakuranboLocale = "ja" | "en" | "mn";

export interface AdditionProblem {
  mode: "addition";
  a: number; // 2..9
  b: number; // 2..9, with a + b > 10
  neededToMake10: number; // 10 - a
  remainder: number; // b - neededToMake10
  answer: number; // a + b (11..18)
}

export interface SubtractionProblem {
  mode: "subtraction";
  a: number; // 11..18 (11 <= a <= 19, b < 10, a - b < 10)
  b: number; // 2..9
  tens: 10;
  ones: number; // a - 10
  tenMinusB: number; // 10 - b
  answer: number; // a - b (2..9)
}

export type SakuranboProblem = AdditionProblem | SubtractionProblem;

/**
 * Step keys for guided Sakuranbo practice:
 *
 * Addition (A + B):
 *   - "splitLeft"   : first cherry circle under B (neededToMake10 = 10 - A)
 *   - "splitRight"  : second cherry circle under B (remainder = B - neededToMake10)
 *   - "finalAnswer" : 10 + remainder = ?
 *   - "complete"    : solved!
 *
 * Subtraction (A - B, Genkaho / 減加法):
 *   - "splitLeft"    : first cherry circle under A (10)
 *   - "splitRight"   : second cherry circle under A (ones = A - 10)
 *   - "intermediate" : 10 - B = ?
 *   - "finalAnswer"  : intermediate + ones = ?
 *   - "complete"     : solved!
 */
export type SakuranboStep =
  | "splitLeft"
  | "splitRight"
  | "intermediate"
  | "finalAnswer"
  | "complete";

export function createAdditionProblem(a: number, b: number): AdditionProblem {
  const neededToMake10 = 10 - a;
  const remainder = b - neededToMake10;
  return {
    mode: "addition",
    a,
    b,
    neededToMake10,
    remainder,
    answer: a + b,
  };
}

export function createSubtractionProblem(
  a: number,
  b: number
): SubtractionProblem {
  const ones = a - 10;
  const tenMinusB = 10 - b;
  return {
    mode: "subtraction",
    a,
    b,
    tens: 10,
    ones,
    tenMinusB,
    answer: a - b,
  };
}

// Precompute all valid addition-with-carrying problems (A < 10, B < 10, A + B > 10)
const ALL_ADDITION_PROBLEMS: AdditionProblem[] = (() => {
  const list: AdditionProblem[] = [];
  for (let a = 2; a <= 9; a++) {
    for (let b = 2; b <= 9; b++) {
      if (a + b > 10) {
        list.push(createAdditionProblem(a, b));
      }
    }
  }
  return list;
})();

// Precompute all valid subtraction-with-borrowing problems (11 <= A <= 19, B < 10, A - B < 10)
const ALL_SUBTRACTION_PROBLEMS: SubtractionProblem[] = (() => {
  const list: SubtractionProblem[] = [];
  for (let a = 11; a <= 19; a++) {
    for (let b = 2; b <= 9; b++) {
      if (a - b < 10) {
        list.push(createSubtractionProblem(a, b));
      }
    }
  }
  return list;
})();

export const DEFAULT_ADDITION_PROBLEM = createAdditionProblem(8, 5);
export const DEFAULT_SUBTRACTION_PROBLEM = createSubtractionProblem(13, 5);

export function generateProblem(
  mode: SakuranboMode,
  previous?: SakuranboProblem | null
): SakuranboProblem {
  const pool =
    mode === "addition" ? ALL_ADDITION_PROBLEMS : ALL_SUBTRACTION_PROBLEMS;
  const candidates = previous
    ? pool.filter((p) => !(p.a === previous.a && p.b === previous.b))
    : pool;
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index] ?? pool[0];
}

export function getExpectedValueForStep(
  problem: SakuranboProblem,
  step: SakuranboStep
): number | null {
  if (step === "complete") return null;
  if (step === "finalAnswer") return problem.answer;

  if (problem.mode === "addition") {
    if (step === "splitLeft") return problem.neededToMake10;
    if (step === "splitRight") return problem.remainder;
    return null;
  } else {
    if (step === "splitLeft") return 10;
    if (step === "splitRight") return problem.ones;
    if (step === "intermediate") return problem.tenMinusB;
    return null;
  }
}

export function getNextStep(
  problem: SakuranboProblem,
  currentStep: SakuranboStep,
  helperOn: boolean
): SakuranboStep {
  if (!helperOn) {
    return currentStep === "finalAnswer" ? "complete" : "finalAnswer";
  }

  if (problem.mode === "addition") {
    switch (currentStep) {
      case "splitLeft":
        return "splitRight";
      case "splitRight":
        return "finalAnswer";
      case "finalAnswer":
        return "complete";
      default:
        return "complete";
    }
  } else {
    switch (currentStep) {
      case "splitLeft":
        return "splitRight";
      case "splitRight":
        return "intermediate";
      case "intermediate":
        return "finalAnswer";
      case "finalAnswer":
        return "complete";
      default:
        return "complete";
    }
  }
}

export interface SakuranboStrings {
  title: string;
  subtitle: string;
  additionTab: string;
  subtractionTab: string;
  helperLabel: string;
  helperOn: string;
  helperOff: string;
  hintShow: string;
  hintHide: string;
  stars: string;
  streak: string;
  nextProblem: string;
  clear: string;
  mentalPrompt: string;
  celebrations: string[];
  steps: {
    addSplitLeft: (a: number, b: number) => string;
    addSplitRight: (b: number, left: number) => string;
    addFinal: (rem: number) => string;
    subSplitLeft: (a: number) => string;
    subSplitRight: (a: number) => string;
    subIntermediate: (b: number) => string;
    subFinal: (inter: number, ones: number) => string;
  };
  makeTenBadge: string;
  tenFrameTitleAdd: string;
  tenFrameTitleSub: string;
  tenFrameAddMove: (move: number, rem: number) => string;
  tenFrameSubTake: (b: number, left: number, ones: number) => string;
}

export const SAKURANBO_STRINGS: Record<SakuranboLocale, SakuranboStrings> = {
  en: {
    title: "Sakuranbo Math",
    subtitle: "Cherry Method (within 20)",
    additionTab: "Addition (+)",
    subtractionTab: "Subtraction (−)",
    helperLabel: "Sakuranbo Helper",
    helperOn: "ON",
    helperOff: "OFF",
    hintShow: "10-Frame Hint",
    hintHide: "Hide Hint",
    stars: "Stars",
    streak: "Streak",
    nextProblem: "Next Problem",
    clear: "Clear",
    mentalPrompt: "Solve it in your head!",
    celebrations: [
      "Awesome! 🎉",
      "Great job! ⭐",
      "You got it! 🍒",
      "Super star! ✨",
    ],
    steps: {
      addSplitLeft: (a, b) => `How much does ${a} need to make 10? (from ${b})`,
      addSplitRight: (b, left) => `${b} splits into ${left} and ...?`,
      addFinal: (rem) => `Now add 10 + ${rem} = ?`,
      subSplitLeft: (a) => `Split ${a} into 10 and ones — put 10 first!`,
      subSplitRight: (a) => `${a} splits into 10 and ...?`,
      subIntermediate: (b) => `Take ${b} from 10:  10 − ${b} = ?`,
      subFinal: (inter, ones) => `Add the ones back:  ${inter} + ${ones} = ?`,
    },
    makeTenBadge: "Makes 10!",
    tenFrameTitleAdd: "10-Frame Visual",
    tenFrameTitleSub: "10-Frame Visual",
    tenFrameAddMove: (move, rem) =>
      `Move ${move} dot${move === 1 ? "" : "s"} to make 10, with ${rem} left over!`,
    tenFrameSubTake: (b, left, ones) =>
      `Take ${b} away from 10 (${left} left), then add ${ones}!`,
  },
  ja: {
    title: "さくらんぼ計算",
    subtitle: "20までの たしざん・ひきざん",
    additionTab: "たしざん (＋)",
    subtractionTab: "ひきざん (−)",
    helperLabel: "さくらんぼ",
    helperOn: "ON",
    helperOff: "OFF",
    hintShow: "ブロックヒント",
    hintHide: "ヒントをとじる",
    stars: "スター",
    streak: "れんぞく",
    nextProblem: "つぎのもんだい",
    clear: "けす",
    mentalPrompt: "あんざんで こたえてみよう！",
    celebrations: [
      "せいかい！🎉",
      "すごいね！⭐",
      "やったね！🍒",
      "ばっちり！✨",
    ],
    steps: {
      addSplitLeft: (a, b) => `${a}は あと いくつで 10？ (${b}を わけよう)`,
      addSplitRight: (b, left) => `${b}は ${left}と いくつ？`,
      addFinal: (rem) => `10 と ${rem} で いくつ？`,
      subSplitLeft: (a) => `${a}を 10と いくつに わけよう (まずは 10)`,
      subSplitRight: (a) => `${a}は 10と いくつ？`,
      subIntermediate: (b) => `10 から ${b} を ひくと？ (10 − ${b})`,
      subFinal: (inter, ones) => `${inter} と ${ones} を たすと？`,
    },
    makeTenBadge: "10になるよ！",
    tenFrameTitleAdd: "10のまとまり ヒント",
    tenFrameTitleSub: "10のまとまり ヒント",
    tenFrameAddMove: (move, rem) =>
      `${move}こ うつして 10をつくるよ！ のこりは ${rem}こ`,
    tenFrameSubTake: (b, left, ones) =>
      `10から ${b}こ とると ${left}こ。あと ${ones}こ たそう！`,
  },
  mn: {
    title: "Интоорын тооцоо",
    subtitle: "20 дотор нэмэх, хасах дасгал",
    additionTab: "Нэмэх (+)",
    subtractionTab: "Хасах (−)",
    helperLabel: "Интоор туслах",
    helperOn: "ТИЙМ",
    helperOff: "ҮГҮЙ",
    hintShow: "10-н хүрээ харах",
    hintHide: "Хүрээг нуух",
    stars: "Од",
    streak: "Дараалал",
    nextProblem: "Дараагийн бодлого",
    clear: "Арилгах",
    mentalPrompt: "Цээжээр бодоод хариугаа бичээрэй!",
    celebrations: [
      "Зөв байна! 🎉",
      "Мундаг шүү! ⭐",
      "Сайн байна! 🍒",
      "Гайхалтай! ✨",
    ],
    steps: {
      addSplitLeft: (a, b) =>
        `${a}-г 10 болгоход хэд хэрэгтэй вэ? (${b}-аас авъя)`,
      addSplitRight: (b, left) => `${b}-г ${left} ба хэд болгож задлах вэ?`,
      addFinal: (rem) => `Одоо 10 + ${rem} = хэд болох вэ?`,
      subSplitLeft: (a) =>
        `${a}-г 10 ба нэгжээр задлаарай (эхлээд 10 гэж бичээрэй)`,
      subSplitRight: (a) => `${a} нь 10 ба хэд вэ?`,
      subIntermediate: (b) =>
        `10-аас ${b}-г хасвал хэд үлдэх вэ? (10 − ${b})`,
      subFinal: (inter, ones) =>
        `Үлдсэн ${inter} дээр ${ones}-г нэмээрэй (${inter} + ${ones})`,
    },
    makeTenBadge: "10 боллоо!",
    tenFrameTitleAdd: "10-н хүрээний тайлбар",
    tenFrameTitleSub: "10-н хүрээний тайлбар",
    tenFrameAddMove: (move, rem) =>
      `${move} цэгийг зөөж 10 болгоод, ${rem} цэг үлдэнэ!`,
    tenFrameSubTake: (b, left, ones) =>
      `10-аас ${b} цэгийг хасвал ${left} үлдэнэ, дээр нь ${ones}-г нэмнэ!`,
  },
};
