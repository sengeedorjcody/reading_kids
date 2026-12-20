export type TextPart =
  | { type: "text"; text: string }
  | { type: "ruby"; text: string; ruby: string }
  | { type: "number"; value: string; showPlaceHint?: boolean }
  | { type: "blank-icon" }
  | { type: "blank"; index: number };

export type SansuVisual =
  | {
      type: "candies";
      tens: number;
      ones: number;
    }
  | {
      type: "eggs";
      cartons: number;
      loose: number;
    }
  | {
      type: "blocks";
      tens: number;
      ones: number;
      color: "gray" | "yellow";
    }
  | {
      type: "pencil-choices";
      boxParts: TextPart[];
      boxSpeech: string;
      boxMn: string;
      choices: Array<{
        id: "あ" | "い" | "う";
        label: "あ" | "い" | "う";
        descriptionJa: string;
        descriptionMn: string;
        kind: "one-ten-three" | "two-tens-three" | "ten-twos-three";
      }>;
    };

export interface SansuProblem {
  id: string;
  sectionBadge: string;
  subBadge?: string;
  isChallenge?: boolean;
  /** Instruction header (e.g. かずを かきましょう。) */
  instructionParts: TextPart[];
  instructionSpeech: string;
  instructionMn: string;
  /** Optional secondary step instruction (e.g. ① 10こずつ ○で かこみましょう。) */
  extraStepParts?: TextPart[];
  extraStepSpeech?: string;
  extraStepMn?: string;
  /** Main problem sentence (with inline blanks for fill-blank problems) */
  questionParts: TextPart[];
  /** Natural Japanese spoken before solving */
  questionSpeech: string;
  /** Natural Japanese spoken after solving (with answers filled in) */
  solvedSpeech: string;
  questionMn: string;
  hintJa: string;
  hintMn: string;
  visual?: SansuVisual;
  kind: "fill-blank" | "picture-choice";
  /** Expected answers for each blank (in order of index 0, 1, 2...) */
  answers?: string[];
  /** Correct choice id for picture-choice problems */
  correctChoice?: "あ" | "い" | "う";
  choiceFeedback?: Record<"あ" | "い" | "う", { ja: string; mn: string }>;
}

export interface SansuWorksheet {
  id: string;
  sheetNumber: string;
  kind: "kihon" | "renshuu";
  titleJa: string;
  titleMn: string;
  pages: string;
  problems: SansuProblem[];
}

export interface SansuChapter {
  id: string;
  number: number;
  grade: string;
  titleJa: string;
  titleMn: string;
  pages: string;
  goalJa: string;
  goalMn: string;
  emoji: string;
  gradient: string;
  worksheets: SansuWorksheet[];
}

const t = (text: string): TextPart => ({ type: "text", text });
const r = (text: string, ruby: string): TextPart => ({
  type: "ruby",
  text,
  ruby,
});
const num = (value: string, showPlaceHint = false): TextPart => ({
  type: "number",
  value,
  showPlaceHint,
});
const blankIcon = (): TextPart => ({ type: "blank-icon" });
const blank = (index: number): TextPart => ({ type: "blank", index });

export const SANSU_CHAPTERS: SansuChapter[] = [
  {
    id: "14-ookii-kazu",
    number: 14,
    grade: "1年 東下",
    titleJa: "おおきい かず",
    titleMn: "Том тоонууд (100 хүртэлх тоо)",
    pages: "p.91〜96",
    goalJa: "30より おおきい かずが わかるように なりましょう。",
    goalMn: "30-аас их тоонуудыг ойлгож, уншиж, бичиж сурцгаая.",
    emoji: "🔢",
    gradient: "from-emerald-400 to-teal-500",
    worksheets: [
      // =========================================================
      // Sheet 17 Front — きほんもんだい (p.91~95)
      // =========================================================
      {
        id: "17-front",
        sheetNumber: "17",
        kind: "kihon",
        titleJa: "17. きほんもんだい",
        titleMn: "Хуудас 17 — Үндсэн бодлого",
        pages: "p.91〜95",
        problems: [
          {
            id: "14-17f-1",
            sectionBadge: "1",
            instructionParts: [t("あめは なんこ ありますか。")],
            instructionSpeech: "あめは なんこ ありますか。",
            instructionMn: "Нийт хэдэн чихэр байна вэ?",
            extraStepParts: [t("① 10こずつ ○で かこみましょう。")],
            extraStepSpeech: "いち、じゅっこずつ まるで かこみましょう。",
            extraStepMn: "① 10, 10-аар нь тойруулж зураарай.",
            questionParts: [
              t("② あめの かずは、10この まとまりが "),
              blank(0),
              t("こと、ばらが "),
              blank(1),
              t("こで "),
              blank(2),
              t("こです。"),
            ],
            questionSpeech:
              "あめの かずは、じゅっこの まとまりが いくつと、ばらが いくつで、ぜんぶで なんこですか。",
            solvedSpeech:
              "あめの かずは、じゅっこの まとまりが さんこと、ばらが ななこで、さんじゅうななこです。",
            questionMn:
              "② Чихрийн тоо нь 10-ын багц [ ] ширхэг, задгай [ ] ширхэг болоод нийт [ ] ширхэг байна.",
            hintJa:
              "10この まとまりを タップして かこんでみよう！3つと ばら7こ で 37こ だよ。",
            hintMn:
              "10-ын багц тус бүр дээр дарж тойруулаарай! 3 багц аравт, 7 задгай нэгж = 37.",
            visual: {
              type: "candies",
              tens: 3,
              ones: 7,
            },
            kind: "fill-blank",
            answers: ["3", "7", "37"],
          },
          {
            id: "14-17f-2",
            sectionBadge: "2",
            instructionParts: [t("かずを かきましょう。")],
            instructionSpeech: "かずを かきましょう。",
            instructionMn: "Тоог бичээрэй.",
            questionParts: [
              t("たまごは ぜんぶで "),
              blank(0),
              t("こ あります。"),
            ],
            questionSpeech: "たまごは ぜんぶで なんこ ありますか。",
            solvedSpeech: "たまごは ぜんぶで ごじゅっこ あります。",
            questionMn: "Нийт хэдэн өндөг байна вэ?",
            hintJa:
              "10こいりの パックが 4つで 40こ。ばらの たまごも 10こ あるから、あわせて 50こ だよ！",
            hintMn:
              "10 ширхэгтэй 4 хайрцаг = 40. Задгай өндөг нь бас 10 ширхэг тул нийт 5 аравт = 50!",
            visual: {
              type: "eggs",
              cartons: 4,
              loose: 10,
            },
            kind: "fill-blank",
            answers: ["50"],
          },
          {
            id: "14-17f-3-1",
            sectionBadge: "3",
            subBadge: "①",
            instructionParts: [
              blankIcon(),
              t("に あう すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох цифрийг бичээрэй.",
            questionParts: [
              num("45", true),
              t("の "),
              r("十", "じゅう"),
              t("のくらいの すうじは "),
              blank(0),
              t(" です。"),
            ],
            questionSpeech: "よんじゅうごの じゅうのくらいの すうじは いくつですか。",
            solvedSpeech: "よんじゅうごの じゅうのくらいの すうじは よん です。",
            questionMn: "45-ын аравтын оронгийн цифр нь [ ] юм.",
            hintJa: "45の ひだりがわの すうじが 十（じゅう）のくらい だよ。",
            hintMn: "45-ын зүүн талын цифр нь аравтын орон (十のくらい) юм.",
            kind: "fill-blank",
            answers: ["4"],
          },
          {
            id: "14-17f-3-2",
            sectionBadge: "3",
            subBadge: "②",
            instructionParts: [
              blankIcon(),
              t("に あう すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох цифрийг бичээрэй.",
            questionParts: [
              num("80", true),
              t("の "),
              r("一", "いち"),
              t("のくらいの すうじは "),
              blank(0),
              t(" です。"),
            ],
            questionSpeech: "はちじゅうの いちのくらいの すうじは いくつですか。",
            solvedSpeech: "はちじゅうの いちのくらいの すうじは れい です。",
            questionMn: "80-ын нэгжийн оронгийн цифр нь [ ] юм.",
            hintJa: "80の みぎがわの すうじが 一（いち）のくらい だよ。",
            hintMn: "80-ын баруун талын цифр нь нэгжийн орон (一のくらい) юм.",
            kind: "fill-blank",
            answers: ["0"],
          },
        ],
      },

      // =========================================================
      // Sheet 17 Back — れんしゅうしよう！ (p.91~95)
      // =========================================================
      {
        id: "17-back",
        sheetNumber: "17",
        kind: "renshuu",
        titleJa: "17. れんしゅうしよう！",
        titleMn: "Хуудас 17 — Давтлага бодлого",
        pages: "p.91〜95",
        problems: [
          {
            id: "14-17b-1-1",
            sectionBadge: "1",
            subBadge: "①",
            instructionParts: [t("かずを かきましょう。")],
            instructionSpeech: "かずを かきましょう。",
            instructionMn: "Тоог бичээрэй.",
            questionParts: [
              t("ブロックの かずは "),
              blank(0),
              t(" です。"),
            ],
            questionSpeech: "ブロックの かずは いくつですか。",
            solvedSpeech: "ブロックの かずは よんじゅうなな です。",
            questionMn: "Шоо дөрвөлжнүүдийн тоо нь [ ] юм.",
            hintJa: "10の ぼうが 4ほんと、1が 7こ だよ。40と 7で 47！",
            hintMn: "10-тын багана 4 ширхэг, 1-тийн шоо 7 ширхэг. 40 + 7 = 47!",
            visual: {
              type: "blocks",
              tens: 4,
              ones: 7,
              color: "gray",
            },
            kind: "fill-blank",
            answers: ["47"],
          },
          {
            id: "14-17b-1-2",
            sectionBadge: "1",
            subBadge: "②",
            instructionParts: [t("かずを かきましょう。")],
            instructionSpeech: "かずを かきましょう。",
            instructionMn: "Тоог бичээрэй.",
            questionParts: [
              t("ブロックの かずは "),
              blank(0),
              t(" です。"),
            ],
            questionSpeech: "ブロックの かずは いくつですか。",
            solvedSpeech: "ブロックの かずは ろくじゅう です。",
            questionMn: "Шоо дөрвөлжнүүдийн тоо нь [ ] юм.",
            hintJa: "10の ぼうが 6ほん あるよ！じゅう、にじゅう…とかぞえてみよう。",
            hintMn: "10-тын багана 6 ширхэг байна! 10, 20, 30, 40, 50, 60!",
            visual: {
              type: "blocks",
              tens: 6,
              ones: 0,
              color: "gray",
            },
            kind: "fill-blank",
            answers: ["60"],
          },
          {
            id: "14-17b-2-1",
            sectionBadge: "2",
            subBadge: "①",
            instructionParts: [
              blankIcon(),
              t("に あう すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох цифрийг бичээрэй.",
            questionParts: [
              num("54", true),
              t("の "),
              r("十", "じゅう"),
              t("のくらいの すうじは "),
              blank(0),
              t("、"),
              r("一", "いち"),
              t("のくらいの すうじは "),
              blank(1),
              t(" です。"),
            ],
            questionSpeech:
              "ごじゅうよんの じゅうのくらいの すうじは いくつ、いちのくらいの すうじは いくつですか。",
            solvedSpeech:
              "ごじゅうよんの じゅうのくらいの すうじは ご、いちのくらいの すうじは よん です。",
            questionMn:
              "54-ын аравтын оронгийн цифр нь [ ], нэгжийн оронгийн цифр нь [ ] юм.",
            hintJa: "54の ひだりが 十のくらい（5）、みぎが 一のくらい（4）だよ。",
            hintMn: "54-ын зүүн тал нь аравтын орон (5), баруун тал нь нэгжийн орон (4).",
            kind: "fill-blank",
            answers: ["5", "4"],
          },
          {
            id: "14-17b-2-2",
            sectionBadge: "2",
            subBadge: "②",
            instructionParts: [
              blankIcon(),
              t("に あう すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох цифрийг бичээрэй.",
            questionParts: [
              num("70", true),
              t("の "),
              r("十", "じゅう"),
              t("のくらいの すうじは "),
              blank(0),
              t(" です。"),
            ],
            questionSpeech: "ななじゅうの じゅうのくらいの すうじは いくつですか。",
            solvedSpeech: "ななじゅうの じゅうのくらいの すうじは なな です。",
            questionMn: "70-ын аравтын оронгийн цифр нь [ ] юм.",
            hintJa: "70の ひだりがわの すうじが 十（じゅう）のくらい だよ。",
            hintMn: "70-ын зүүн талын цифр нь аравтын орон (7) юм.",
            kind: "fill-blank",
            answers: ["7"],
          },
        ],
      },

      // =========================================================
      // Sheet 18 Front — きほんもんだい (p.96)
      // =========================================================
      {
        id: "18-front",
        sheetNumber: "18",
        kind: "kihon",
        titleJa: "18. きほんもんだい",
        titleMn: "Хуудас 18 — Үндсэн бодлого",
        pages: "p.96",
        problems: [
          {
            id: "14-18f-1",
            sectionBadge: "1",
            instructionParts: [
              blankIcon(),
              t("に あう かずを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоог бичээрэй.",
            questionParts: [
              t("ブロックの かずは、10が "),
              blank(0),
              t("こと 1が "),
              blank(1),
              t("こで "),
              blank(2),
            ],
            questionSpeech:
              "ブロックの かずは、じゅうが いくつと、いちが いくつで、いくつですか。",
            solvedSpeech:
              "ブロックの かずは、じゅうが ごこと いちが ろっこで ごじゅうろく です。",
            questionMn:
              "Шоо дөрвөлжнүүдийн тоо нь 10 нь [ ] ширхэг, 1 нь [ ] ширхэг болоод [ ] болно.",
            hintJa: "きいろい 10の ぼうが 5ほんと、1が 6こ あるよ！",
            hintMn: "Шар өнгийн 10-тын багана 5 ширхэг, 1-тийн шоо 6 ширхэг = 56!",
            visual: {
              type: "blocks",
              tens: 5,
              ones: 6,
              color: "yellow",
            },
            kind: "fill-blank",
            answers: ["5", "6", "56"],
          },
          {
            id: "14-18f-2-1",
            sectionBadge: "2",
            subBadge: "①",
            instructionParts: [
              blankIcon(),
              t("に あう かずを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоог бичээрэй.",
            questionParts: [
              t("10が 8こと 1が 7こで "),
              blank(0),
            ],
            questionSpeech: "じゅうが はちこと いちが ななこで いくつですか。",
            solvedSpeech: "じゅうが はちこと いちが ななこで はちじゅうなな。",
            questionMn: "10 нь 8 ширхэг, 1 нь 7 ширхэг болоод [ ] болно.",
            hintJa: "10が 8こで 80、それに 7を たすと 87 だよ。",
            hintMn: "8 аравт = 80, дээр нь 7 нэгж = 87.",
            kind: "fill-blank",
            answers: ["87"],
          },
          {
            id: "14-18f-2-2",
            sectionBadge: "2",
            subBadge: "②",
            instructionParts: [
              blankIcon(),
              t("に あう かずを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоог бичээрэй.",
            questionParts: [t("10が 7こで "), blank(0)],
            questionSpeech: "じゅうが ななこで いくつですか。",
            solvedSpeech: "じゅうが ななこで ななじゅう。",
            questionMn: "10 нь 7 ширхэг болоод [ ] болно.",
            hintJa: "10を 7かい たすと 70 だよ。",
            hintMn: "7 ширхэг аравт = 70.",
            kind: "fill-blank",
            answers: ["70"],
          },
          {
            id: "14-18f-2-3",
            sectionBadge: "2",
            subBadge: "③",
            instructionParts: [
              blankIcon(),
              t("に あう かずを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоог бичээрэй.",
            questionParts: [
              num("49", true),
              t("は、10が "),
              blank(0),
              t("こと 1が "),
              blank(1),
              t("こ"),
            ],
            questionSpeech:
              "よんじゅうきゅうは、じゅうが いくつと いちが いくつですか。",
            solvedSpeech:
              "よんじゅうきゅうは、じゅうが よんこと いちが きゅうこ。",
            questionMn: "49 нь 10 нь [ ] ширхэг, 1 нь [ ] ширхэг байна.",
            hintJa: "49は 40と 9に わかれるよ。10が 4こ、1が 9こ！",
            hintMn: "49 = 40 + 9 тул 10 нь 4 ширхэг, 1 нь 9 ширхэг.",
            kind: "fill-blank",
            answers: ["4", "9"],
          },
          {
            id: "14-18f-2-4",
            sectionBadge: "2",
            subBadge: "④",
            instructionParts: [
              blankIcon(),
              t("に あう かずを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоог бичээрэй.",
            questionParts: [
              num("80", true),
              t("は、10が "),
              blank(0),
              t("こ"),
            ],
            questionSpeech: "はちじゅうは、じゅうが いくつですか。",
            solvedSpeech: "はちじゅうは、じゅうが はちこ。",
            questionMn: "80 нь 10 нь [ ] ширхэг байна.",
            hintJa: "80の 十のくらいを みてみよう！",
            hintMn: "80-ын аравтын орныг хараарай — 8 ширхэг 10 байна.",
            kind: "fill-blank",
            answers: ["8"],
          },
          {
            id: "14-18f-3-1",
            sectionBadge: "3",
            subBadge: "①",
            instructionParts: [t("つぎの かずを かきましょう。")],
            instructionSpeech: "つぎの かずを かきましょう。",
            instructionMn: "Дараах тоог бичээрэй.",
            questionParts: [
              r("十", "じゅう"),
              t("のくらいが 6、"),
              r("一", "いち"),
              t("のくらいが 7の かず "),
              blank(0),
            ],
            questionSpeech:
              "じゅうのくらいが ろく、いちのくらいの すうじが ななの かずは いくつですか。",
            solvedSpeech:
              "じゅうのくらいが ろく、いちのくらいが ななの かずは ろくじゅうなな です。",
            questionMn: "Аравтын орон нь 6, нэгжийн орон нь 7 байх тоо: [ ]",
            hintJa: "ひだりに 6、みぎに 7を かくと 67 だよ！",
            hintMn: "Зүүн талд нь 6 (аравт), баруун талд нь 7 (нэгж) -> 67!",
            kind: "fill-blank",
            answers: ["67"],
          },
          {
            id: "14-18f-3-2",
            sectionBadge: "3",
            subBadge: "②",
            instructionParts: [t("つぎの かずを かきましょう。")],
            instructionSpeech: "つぎの かずを かきましょう。",
            instructionMn: "Дараах тоог бичээрэй.",
            questionParts: [
              r("十", "じゅう"),
              t("のくらいが 9、"),
              r("一", "いち"),
              t("のくらいが 0の かず "),
              blank(0),
            ],
            questionSpeech:
              "じゅうのくらいが きゅう、いちのくらいが れいの かずは いくつですか。",
            solvedSpeech:
              "じゅうのくらいが きゅう、いちのくらいが れいの かずは きゅうじゅう です。",
            questionMn: "Аравтын орон нь 9, нэгжийн орон нь 0 байх тоо: [ ]",
            hintJa: "ひだりに 9、みぎに 0を かくと 90 だよ！",
            hintMn: "Зүүн талд нь 9 (аравт), баруун талд нь 0 (нэгж) -> 90!",
            kind: "fill-blank",
            answers: ["90"],
          },
        ],
      },

      // =========================================================
      // Sheet 18 Back — れんしゅうしよう！ & つかう力 (p.96)
      // =========================================================
      {
        id: "18-back",
        sheetNumber: "18",
        kind: "renshuu",
        titleJa: "18. れんしゅう・つかう力",
        titleMn: "Хуудас 18 — Давтлага ба Сэтгэхүй",
        pages: "p.96",
        problems: [
          {
            id: "14-18b-1",
            sectionBadge: "◆",
            subBadge: "①",
            instructionParts: [
              blankIcon(),
              t("に あう かずや すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずや すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоо эсвэл цифрийг бичээрэй.",
            questionParts: [
              t("10が 9こと 1が 2こで "),
              blank(0),
            ],
            questionSpeech: "じゅうが きゅうこと いちが にこで いくつですか。",
            solvedSpeech: "じゅうが きゅうこと いちが にこで きゅうじゅうに。",
            questionMn: "10 нь 9 ширхэг, 1 нь 2 ширхэг болоод [ ] болно.",
            hintJa: "90と 2を あわせると 92 だよ。",
            hintMn: "90 дээр 2-ыг нэмбэл 92.",
            kind: "fill-blank",
            answers: ["92"],
          },
          {
            id: "14-18b-2",
            sectionBadge: "◆",
            subBadge: "②",
            instructionParts: [
              blankIcon(),
              t("に あう かずや すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずや すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоо эсвэл цифрийг бичээрэй.",
            questionParts: [t("10が 4こで "), blank(0)],
            questionSpeech: "じゅうが よんこで いくつですか。",
            solvedSpeech: "じゅうが よんこで よんじゅう。",
            questionMn: "10 нь 4 ширхэг болоод [ ] болно.",
            hintJa: "じゅう、にじゅう、さんじゅう、よんじゅう！",
            hintMn: "4 ширхэг аравт = 40.",
            kind: "fill-blank",
            answers: ["40"],
          },
          {
            id: "14-18b-3",
            sectionBadge: "◆",
            subBadge: "③",
            instructionParts: [
              blankIcon(),
              t("に あう かずや すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずや すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоо эсвэл цифрийг бичээрэй.",
            questionParts: [
              num("58", true),
              t("は、10が "),
              blank(0),
              t("こと 1が "),
              blank(1),
              t("こ"),
            ],
            questionSpeech:
              "ごじゅうはちは、じゅうが いくつと いちが いくつですか。",
            solvedSpeech:
              "ごじゅうはちは、じゅうが ごこと いちが はちこ。",
            questionMn: "58 нь 10 нь [ ] ширхэг, 1 нь [ ] ширхэг байна.",
            hintJa: "58は 50と 8。だから 10が 5こ、1が 8こ だよ。",
            hintMn: "58 = 50 + 8 тул 10 нь 5 ширхэг, 1 нь 8 ширхэг.",
            kind: "fill-blank",
            answers: ["5", "8"],
          },
          {
            id: "14-18b-4",
            sectionBadge: "◆",
            subBadge: "④",
            instructionParts: [
              blankIcon(),
              t("に あう かずや すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずや すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоо эсвэл цифрийг бичээрэй.",
            questionParts: [
              num("60", true),
              t("は、10が "),
              blank(0),
              t("こ"),
            ],
            questionSpeech: "ろくじゅうは、じゅうが いくつですか。",
            solvedSpeech: "ろくじゅうは、じゅうが ろっこ。",
            questionMn: "60 нь 10 нь [ ] ширхэг байна.",
            hintJa: "60は 10が 6こ あつまった かずだよ。",
            hintMn: "60 бол 6 ширхэг 10 юм.",
            kind: "fill-blank",
            answers: ["6"],
          },
          {
            id: "14-18b-5",
            sectionBadge: "◆",
            subBadge: "⑤",
            instructionParts: [
              blankIcon(),
              t("に あう かずや すうじを かきましょう。"),
            ],
            instructionSpeech: "しかくに あう かずや すうじを かきましょう。",
            instructionMn: "Дөрвөлжинд тохирох тоо эсвэл цифрийг бичээрэй.",
            questionParts: [
              num("30", true),
              t("の "),
              r("十", "じゅう"),
              t("のくらいの すうじは "),
              blank(0),
              t("、"),
              r("一", "いち"),
              t("のくらいの すうじは "),
              blank(1),
            ],
            questionSpeech:
              "さんじゅうの じゅうのくらいの すうじは いくつ、いちのくらいの すうじは いくつですか。",
            solvedSpeech:
              "さんじゅうの じゅうのくらいの すうじは さん、いちのくらいの すうじは れい です。",
            questionMn:
              "30-ын аравтын оронгийн цифр нь [ ], нэгжийн оронгийн цифр нь [ ] юм.",
            hintJa: "30の ひだりが 十のくらい（3）、みぎが 一のくらい（0）だよ。",
            hintMn: "30-ын зүүн тал нь 3 (аравт), баруун тал нь 0 (нэгж).",
            kind: "fill-blank",
            answers: ["3", "0"],
          },
          {
            id: "14-18b-chikara",
            sectionBadge: "つかう力",
            isChallenge: true,
            instructionParts: [
              blankIcon(),
              t("の ぶんに あう えは、あ、い、うの どれですか。"),
            ],
            instructionSpeech:
              "しかくの ぶんに あう えは、あ、い、うの どれですか。",
            instructionMn:
              "Хайрцаг доторх өгүүлбэрт тохирох зураг нь あ, い, う-ийн аль нь вэ?",
            questionParts: [
              t("10ぽんの まとまりが 2こと、ばらが 3ぼんで 23ぼんです。"),
            ],
            questionSpeech:
              "じゅっぽんの まとまりが にこと、ばらが さんぼんで、にじゅうさんぼんです。",
            solvedSpeech:
              "せいかいは い です。じゅっぽんの まとまりが にこと、ばらが さんぼんで にじゅうさんぼんです。",
            questionMn:
              "10 ширхэгтэй багц 2 ширхэг, задгай 3 ширхэг болоод нийт 23 ширхэг байна.",
            hintJa:
              "「10」と かいてある はこが 2つと、ばらの えんぴつが 3ぼんの えを さがそう！",
            hintMn:
              "「10」гэж бичсэн 2 хайрцаг + 3 ширхэг задгай харандаатай зургийг олоорой!",
            visual: {
              type: "pencil-choices",
              boxParts: [
                t("10ぽんの まとまりが 2こと、ばらが 3ぼんで 23ぼんです。"),
              ],
              boxSpeech:
                "じゅっぽんの まとまりが にこと、ばらが さんぼんで、にじゅうさんぼんです。",
              boxMn:
                "10 ширхэгтэй багц 2 ширхэг, задгай 3 ширхэг болоод нийт 23 ширхэг байна.",
              choices: [
                {
                  id: "あ",
                  label: "あ",
                  descriptionJa: "10ぽんの はこが 1つ、ばらが 3ぼん（13ぼん）",
                  descriptionMn: "10-тын хайрцаг 1, задгай 3 (13 ширхэг)",
                  kind: "one-ten-three",
                },
                {
                  id: "い",
                  label: "い",
                  descriptionJa: "10ぽんの はこが 2つ、ばらが 3ぼん（23ぼん）",
                  descriptionMn: "10-тын хайрцаг 2, задгай 3 (23 ширхэг)",
                  kind: "two-tens-three",
                },
                {
                  id: "う",
                  label: "う",
                  descriptionJa: "2ほんの たばが 10こ、ばらが 3ぼん（23ぼん）",
                  descriptionMn: "2-ын багц 10 ширхэг, задгай 3 (23 ширхэг)",
                  kind: "ten-twos-three",
                },
              ],
            },
            kind: "picture-choice",
            correctChoice: "い",
            choiceFeedback: {
              あ: {
                ja: "おしい！「あ」は 10の はこが 1つだから 13ぼんだよ。",
                mn: "Дөхлөө! 「あ」 нь 10-тын хайрцаг ердөө 1 ширхэг тул 13 байна.",
              },
              い: {
                ja: "だいせいかい！10の はこが 2つと ばら3ぼんで 23ぼんだね！",
                mn: "Маш зөв! 10-тын хайрцаг 2 + задгай 3 = 23 ширхэг!",
              },
              う: {
                ja: "よく みてみよう！ぜんぶで 23ぼんだけど、「2」の たばで 10の まとまり じゃないよ！",
                mn: "Анхааралтай хараарай! Нийт 23 боловч 10-тын биш, 2-ын багц байна!",
              },
            },
          },
        ],
      },
    ],
  },
];

export function getChapterById(id: string): SansuChapter | undefined {
  return SANSU_CHAPTERS.find((c) => c.id === id);
}

export function getChapterTotalProblems(chapter: SansuChapter): number {
  return chapter.worksheets.reduce((sum, ws) => sum + ws.problems.length, 0);
}
