export type SakuranboMode = "addition" | "subtraction";
export type SakuranboTab = "tenBonds" | "addition" | "subtraction" | "custom";
export type SakuranboLocale = "ja" | "en" | "mn";

export interface TenBondProblem {
  mode: "tenBonds";
  left: number; // 1..9
  right: number; // 10 - left
  missingSide: "left" | "right";
  answer: number;
}

export interface AdditionProblem {
  mode: "addition";
  a: number;
  b: number;
  targetTen: number; // e.g. 10 for 8+5, 20 for 17+5
  neededToMake10: number; // targetTen - a
  remainder: number; // b - neededToMake10
  canSplit: boolean; // true when a + b crosses a ten boundary
  answer: number; // a + b
}

export interface SubtractionProblem {
  mode: "subtraction";
  a: number;
  b: number;
  tens: 10;
  ones: number; // a - 10
  tenMinusB: number; // 10 - b
  canSplit: boolean; // true when a >= 11, 1 <= b <= 9, and (a % 10) < b
  answer: number; // a - b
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
 *   - "take"         : picture mode only — tap B cherries out of the ten box
 *   - "intermediate" : 10 - B = ?
 *   - "finalAnswer"  : intermediate + ones = ?
 *   - "complete"     : solved!
 */
export type SakuranboStep =
  | "splitLeft"
  | "splitRight"
  | "take"
  | "intermediate"
  | "finalAnswer"
  | "complete";

export function createAdditionProblem(a: number, b: number): AdditionProblem {
  const onesA = a % 10;
  const targetTen = Math.floor(a / 10) * 10 + 10;
  const neededToMake10 = onesA === 0 ? 0 : targetTen - a;
  const remainder = b - neededToMake10;
  const canSplit = onesA > 0 && neededToMake10 > 0 && remainder > 0;
  return {
    mode: "addition",
    a,
    b,
    targetTen,
    neededToMake10,
    remainder,
    canSplit,
    answer: a + b,
  };
}

export function createSubtractionProblem(
  a: number,
  b: number
): SubtractionProblem {
  const canSplit = a >= 11 && b >= 1 && b <= 9 && a % 10 < b;
  const ones = a - 10;
  const tenMinusB = 10 - b;
  return {
    mode: "subtraction",
    a,
    b,
    tens: 10,
    ones,
    tenMinusB,
    canSplit,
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
export const DEFAULT_TEN_BOND_PROBLEM: TenBondProblem = {
  mode: "tenBonds",
  left: 8,
  right: 2,
  missingSide: "right",
  answer: 2,
};

export function generateTenBondProblem(
  previous?: TenBondProblem | null
): TenBondProblem {
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const candidates = previous
    ? nums.filter((n) => n !== previous.left)
    : nums;
  const left = candidates[Math.floor(Math.random() * candidates.length)] ?? 8;
  const right = 10 - left;
  const missingSide: "left" | "right" = Math.random() < 0.5 ? "right" : "left";
  return {
    mode: "tenBonds",
    left,
    right,
    missingSide,
    answer: missingSide === "left" ? left : right,
  };
}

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
  if (!helperOn || !problem.canSplit) {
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
  tenBondsTab: string;
  tenBondsPrompt: (known: number) => string;
  tenBondsFrameCaption: (known: number, missing: number, solved: boolean) => string;
  helperLabel: string;
  helperOn: string;
  helperOff: string;
  tenBranchLabel: string;
  picturesLabel: string;
  picturesLeft: string;
  picturesTake: (b: number) => string;
  picturesCount: (b: number) => string;
  picturesJoin: (left: number, ones: number) => string;
  hintShow: string;
  hintHide: string;
  stars: string;
  streak: string;
  nextProblem: string;
  clear: string;
  mentalPrompt: string;
  celebrations: string[];
  steps: {
    addSplitLeft: (a: number, b: number, targetTen: number) => string;
    addSplitRight: (b: number, left: number) => string;
    addFinal: (targetTen: number, rem: number) => string;
    subSplitLeft: (a: number) => string;
    subSplitRight: (a: number) => string;
    subIntermediate: (b: number) => string;
    subFinal: (inter: number, ones: number) => string;
  };
  makeTenBadge: (targetTen: number) => string;
  tenFrameTitleAdd: string;
  tenFrameTitleSub: string;
  tenFrameAddMove: (move: number, rem: number) => string;
  tenFrameSubTake: (b: number, left: number, ones: number) => string;
  customBtn: string;
  customStart: string;
  customNext: string;
  customPromptEmpty: string;
  customInvalidSub: string;
  customToggleOpHint: string;
  homeLabel: string;
}

export const SAKURANBO_STRINGS: Record<SakuranboLocale, SakuranboStrings> = {
  en: {
    title: "Sakuranbo Math",
    subtitle: "Cherry Method (within 20)",
    additionTab: "Addition (+)",
    subtractionTab: "Subtraction (−)",
    tenBondsTab: "Make 10",
    tenBondsPrompt: (known) => `10 splits into ${known} and ...?`,
    tenBondsFrameCaption: (known, missing, solved) =>
      solved
        ? `${known} and ${missing} make 10!`
        : `${known} dots shown — how many empty boxes to make 10?`,
    helperLabel: "Sakuranbo Helper",
    helperOn: "ON",
    helperOff: "OFF",
    tenBranchLabel: "10-Bridge",
    picturesLabel: "Pictures",
    picturesLeft: "left",
    picturesTake: (b) => `Tap ${b} in the box to take them away`,
    picturesCount: (b) => `You took ${b}. How many are left in the box?`,
    picturesJoin: (left, ones) => `Put them together: ${left} and ${ones}`,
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
      addSplitLeft: (a, b, targetTen) =>
        `How much does ${a} need to make ${targetTen}? (from ${b})`,
      addSplitRight: (b, left) => `${b} splits into ${left} and ...?`,
      addFinal: (targetTen, rem) => `Now add ${targetTen} + ${rem} = ?`,
      subSplitLeft: (a) => `Split ${a} into 10 and the rest — put 10 first!`,
      subSplitRight: (a) => `${a} splits into 10 and ...?`,
      subIntermediate: (b) => `Take ${b} from 10:  10 − ${b} = ?`,
      subFinal: (inter, ones) => `Add the rest back:  ${inter} + ${ones} = ?`,
    },
    makeTenBadge: (targetTen) => `Makes ${targetTen}!`,
    tenFrameTitleAdd: "10-Frame Visual",
    tenFrameTitleSub: "10-Frame Visual",
    tenFrameAddMove: (move, rem) =>
      `Move ${move} dot${move === 1 ? "" : "s"} to make 10, with ${rem} left over!`,
    tenFrameSubTake: (b, left, ones) =>
      `Take ${b} away from 10 (${left} left), then add ${ones}!`,
    customBtn: "Custom",
    customStart: "Solve It →",
    customNext: "Make Another",
    customPromptEmpty: "Tap a box to enter numbers, tap + / − to switch!",
    customInvalidSub:
      "For subtraction, the first number should be bigger than or equal to the second!",
    customToggleOpHint: "Tap to switch + / −",
    homeLabel: "Home",
  },
  ja: {
    title: "さくらんぼ計算",
    subtitle: "20までの たしざん・ひきざん",
    additionTab: "たしざん (＋)",
    subtractionTab: "ひきざん (−)",
    tenBondsTab: "10のさくらんぼ",
    tenBondsPrompt: (known) => `10は ${known}と いくつ？`,
    tenBondsFrameCaption: (known, missing, solved) =>
      solved
        ? `${known} と ${missing} で 10になったよ！`
        : `${known}こ あるよ。あと いくつで 10？`,
    helperLabel: "さくらんぼ",
    helperOn: "ON",
    helperOff: "OFF",
    tenBranchLabel: "10のせん",
    picturesLabel: "え",
    picturesLeft: "のこり",
    picturesTake: (b) => `はこから ${b}こ タップして とろう`,
    picturesCount: (b) => `${b}こ とったよ。はこに のこりは いくつ？`,
    picturesJoin: (left, ones) => `あわせよう！ ${left} と ${ones} で いくつ？`,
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
      addSplitLeft: (a, b, targetTen) =>
        `${a}は あと いくつで ${targetTen}？ (${b}を わけよう)`,
      addSplitRight: (b, left) => `${b}は ${left}と いくつ？`,
      addFinal: (targetTen, rem) => `${targetTen} と ${rem} で いくつ？`,
      subSplitLeft: (a) => `${a}を 10と いくつに わけよう (まずは 10)`,
      subSplitRight: (a) => `${a}は 10と いくつ？`,
      subIntermediate: (b) => `10 から ${b} を ひくと？ (10 − ${b})`,
      subFinal: (inter, ones) => `${inter} と ${ones} を たすと？`,
    },
    makeTenBadge: (targetTen) => `${targetTen}になるよ！`,
    tenFrameTitleAdd: "10のまとまり ヒント",
    tenFrameTitleSub: "10のまとまり ヒント",
    tenFrameAddMove: (move, rem) =>
      `${move}こ うつして 10をつくるよ！ のこりは ${rem}こ`,
    tenFrameSubTake: (b, left, ones) =>
      `10から ${b}こ とると ${left}こ。あと ${ones}こ たそう！`,
    customBtn: "じぶんでつくる",
    customStart: "はじめる →",
    customNext: "つぎのもんだいを つくる",
    customPromptEmpty: "？を タップして かずを いれよう（＋/− は タップで きりかえ）",
    customInvalidSub: "ひきざんは はじめの かずを おおきく してね！",
    customToggleOpHint: "タップで ＋ / − きりかえ",
    homeLabel: "ホーム",
  },
  mn: {
    title: "Интоорын тооцоо",
    subtitle: "20 дотор нэмэх, хасах дасгал",
    additionTab: "Нэмэх (+)",
    subtractionTab: "Хасах (−)",
    tenBondsTab: "10-ийн сакуранбо",
    tenBondsPrompt: (known) => `10 нь ${known} ба хэд вэ?`,
    tenBondsFrameCaption: (known, missing, solved) =>
      solved
        ? `${known} ба ${missing} нийлээд 10 боллоо!`
        : `${known} цэг байна — 10 болоход хэдэн нүд дутуу байна вэ?`,
    helperLabel: "Интоор туслах",
    helperOn: "ТИЙМ",
    helperOff: "ҮГҮЙ",
    tenBranchLabel: "10-ын салаа",
    picturesLabel: "Зурагтай",
    picturesLeft: "үлдсэн",
    picturesTake: (b) => `Хайрцгаас ${b}-г дарж аваарай`,
    picturesCount: (b) => `${b}-г авлаа. Хайрцагт хэд үлдэв?`,
    picturesJoin: (left, ones) => `Нийлүүлье: ${left} ба ${ones} хэд вэ?`,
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
      addSplitLeft: (a, b, targetTen) =>
        `${a}-г ${targetTen} болгоход хэд хэрэгтэй вэ? (${b}-аас авъя)`,
      addSplitRight: (b, left) => `${b}-г ${left} ба хэд болгож задлах вэ?`,
      addFinal: (targetTen, rem) => `Одоо ${targetTen} + ${rem} = хэд болох вэ?`,
      subSplitLeft: (a) =>
        `${a}-г 10 ба үлдсэнээр нь задлаарай (эхлээд 10 гэж бичээрэй)`,
      subSplitRight: (a) => `${a} нь 10 ба хэд вэ?`,
      subIntermediate: (b) =>
        `10-аас ${b}-г хасвал хэд үлдэх вэ? (10 − ${b})`,
      subFinal: (inter, ones) =>
        `Үлдсэн ${inter} дээр ${ones}-г нэмээрэй (${inter} + ${ones})`,
    },
    makeTenBadge: (targetTen) => `${targetTen} боллоо!`,
    tenFrameTitleAdd: "10-н хүрээний тайлбар",
    tenFrameTitleSub: "10-н хүрээний тайлбар",
    tenFrameAddMove: (move, rem) =>
      `${move} цэгийг зөөж 10 болгоод, ${rem} цэг үлдэнэ!`,
    tenFrameSubTake: (b, left, ones) =>
      `10-аас ${b} цэгийг хасвал ${left} үлдэнэ, дээр нь ${ones}-г нэмнэ!`,
    customBtn: "Өөрөө зохиох",
    customStart: "Бодох →",
    customNext: "Шинэ бодлого зохиох",
    customPromptEmpty:
      "Хоосон ? дээр дарж тоогоо оруулаарай (+ / − дээр дарж тэмдгээ солино)",
    customInvalidSub:
      "Хасах үед эхний тоо нь хоёр дахь тооноос их эсвэл тэнцүү байх ёстой!",
    customToggleOpHint: "Дарж + / − солино",
    homeLabel: "Нүүр",
  },
};
