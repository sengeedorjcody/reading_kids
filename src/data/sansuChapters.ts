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
      boxRomaji: string;
      boxMn: string;
      choices: Array<{
        id: "あ" | "い" | "う";
        label: "あ" | "い" | "う";
        descriptionJa: string;
        descriptionRomaji: string;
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
  instructionRomaji: string;
  instructionMn: string;
  /** Optional secondary step instruction (e.g. ① 10こずつ ○で かこみましょう。) */
  extraStepParts?: TextPart[];
  extraStepSpeech?: string;
  extraStepRomaji?: string;
  extraStepMn?: string;
  /** Main problem sentence (with inline blanks for fill-blank problems) */
  questionParts: TextPart[];
  /** Natural Japanese spoken before solving */
  questionSpeech: string;
  /** Natural Japanese spoken after solving (with answers filled in) */
  solvedSpeech: string;
  questionRomaji: string;
  questionMn: string;
  hintJa: string;
  hintRomaji: string;
  hintMn: string;
  visual?: SansuVisual;
  kind: "fill-blank" | "picture-choice";
  /** Expected answers for each blank (in order of index 0, 1, 2...) */
  answers?: string[];
  /** Correct choice id for picture-choice problems */
  correctChoice?: "あ" | "い" | "う";
  choiceFeedback?: Record<
    "あ" | "い" | "う",
    { ja: string; romaji: string; mn: string }
  >;
}

export interface SansuWorksheet {
  id: string;
  sheetNumber: string;
  kind: "kihon" | "renshuu";
  titleJa: string;
  titleRomaji: string;
  titleMn: string;
  pages: string;
  problems: SansuProblem[];
}

export interface SansuChapter {
  id: string;
  number: number;
  grade: string;
  titleJa: string;
  titleRomaji: string;
  titleMn: string;
  pages: string;
  goalJa: string;
  goalRomaji: string;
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
    titleRomaji: "ookii kazu",
    titleMn: "Том тоонууд (100 хүртэлх тоо)",
    pages: "p.91〜96",
    goalJa: "30より おおきい かずが わかるように なりましょう。",
    goalRomaji: "30 yori ookii kazu ga wakaru you ni narimashou.",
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
        titleRomaji: "17. kihon mondai",
        titleMn: "Хуудас 17 — Үндсэн бодлого",
        pages: "p.91〜95",
        problems: [
          {
            id: "14-17f-1",
            sectionBadge: "1",
            instructionParts: [t("あめは なんこ ありますか。")],
            instructionSpeech: "あめは なんこ ありますか。",
            instructionRomaji: "Ame wa nanko arimasu ka.",
            instructionMn: "Нийт хэдэн чихэр байна вэ?",
            extraStepParts: [t("① 10こずつ ○で かこみましょう。")],
            extraStepSpeech: "いち、じゅっこずつ まるで かこみましょう。",
            extraStepRomaji: "① Jukko zutsu maru de kakomimashou.",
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
            questionRomaji:
              "② Ame no kazu wa, jukko no matomari ga [ ] ko to, bara ga [ ] ko de [ ] ko desu.",
            questionMn:
              "② Чихрийн тоо нь 10-ын багц [ ] ширхэг, задгай [ ] ширхэг болоод нийт [ ] ширхэг байна.",
            hintJa:
              "10この まとまりを タップして かこんでみよう！3つと ばら7こ で 37こ だよ。",
            hintRomaji:
              "Jukko no matomari wo tappu shite kakonde miyou! 3-tsu to bara 7-ko de 37-ko da yo.",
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
            instructionRomaji: "Kazu wo kakimashou.",
            instructionMn: "Тоог бичээрэй.",
            questionParts: [
              t("たまごは ぜんぶで "),
              blank(0),
              t("こ あります。"),
            ],
            questionSpeech: "たまごは ぜんぶで なんこ ありますか。",
            solvedSpeech: "たまごは ぜんぶで ごじゅっこ あります。",
            questionRomaji: "Tamago wa zenbu de [ ] ko arimasu.",
            questionMn: "Нийт хэдэн өндөг байна вэ?",
            hintJa:
              "10こいりの パックが 4つで 40こ。ばらの たまごも 10こ あるから、あわせて 50こ だよ！",
            hintRomaji:
              "Jukko-iri no pakku ga 4-tsu de 40-ko. Bara no tamago mo 10-ko aru kara, awasete 50-ko da yo!",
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
            instructionRomaji: "Shikaku ni au suuji wo kakimashou.",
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
            questionRomaji: "45 no juu no kurai no suuji wa [ ] desu.",
            questionMn: "45-ын аравтын оронгийн цифр нь [ ] юм.",
            hintJa: "45の ひだりがわの すうじが 十（じゅう）のくらい だよ。",
            hintRomaji: "45 no hidarigawa no suuji ga juu no kurai da yo.",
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
            instructionRomaji: "Shikaku ni au suuji wo kakimashou.",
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
            questionRomaji: "80 no ichi no kurai no suuji wa [ ] desu.",
            questionMn: "80-ын нэгжийн оронгийн цифр нь [ ] юм.",
            hintJa: "80の みぎがわの すうじが 一（いち）のくらい だよ。",
            hintRomaji: "80 no migigawa no suuji ga ichi no kurai da yo.",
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
        titleRomaji: "17. renshuu shiyou!",
        titleMn: "Хуудас 17 — Давтлага бодлого",
        pages: "p.91〜95",
        problems: [
          {
            id: "14-17b-1-1",
            sectionBadge: "1",
            subBadge: "①",
            instructionParts: [t("かずを かきましょう。")],
            instructionSpeech: "かずを かきましょう。",
            instructionRomaji: "Kazu wo kakimashou.",
            instructionMn: "Тоог бичээрэй.",
            questionParts: [
              t("ブロックの かずは "),
              blank(0),
              t(" です。"),
            ],
            questionSpeech: "ブロックの かずは いくつですか。",
            solvedSpeech: "ブロックの かずは よんじゅうなな です。",
            questionRomaji: "Burokku no kazu wa [ ] desu.",
            questionMn: "Шоо дөрвөлжнүүдийн тоо нь [ ] юм.",
            hintJa: "10の ぼうが 4ほんと、1が 7こ だよ。40と 7で 47！",
            hintRomaji: "10 no bou ga 4-hon to, 1 ga 7-ko da yo. 40 to 7 de 47!",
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
            instructionRomaji: "Kazu wo kakimashou.",
            instructionMn: "Тоог бичээрэй.",
            questionParts: [
              t("ブロックの かずは "),
              blank(0),
              t(" です。"),
            ],
            questionSpeech: "ブロックの かずは いくつですか。",
            solvedSpeech: "ブロックの かずは ろくじゅう です。",
            questionRomaji: "Burokku no kazu wa [ ] desu.",
            questionMn: "Шоо дөрвөлжнүүдийн тоо нь [ ] юм.",
            hintJa: "10の ぼうが 6ほん あるよ！じゅう、にじゅう…とかぞえてみよう。",
            hintRomaji:
              "10 no bou ga 6-hon aru yo! Juu, nijuu... to kazoete miyou.",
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
            instructionRomaji: "Shikaku ni au suuji wo kakimashou.",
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
            questionRomaji:
              "54 no juu no kurai no suuji wa [ ], ichi no kurai no suuji wa [ ] desu.",
            questionMn:
              "54-ын аравтын оронгийн цифр нь [ ], нэгжийн оронгийн цифр нь [ ] юм.",
            hintJa: "54の ひだりが 十のくらい（5）、みぎが 一のくらい（4）だよ。",
            hintRomaji:
              "54 no hidari ga juu no kurai (5), migi ga ichi no kurai (4) da yo.",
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
            instructionRomaji: "Shikaku ni au suuji wo kakimashou.",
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
            questionRomaji: "70 no juu no kurai no suuji wa [ ] desu.",
            questionMn: "70-ын аравтын оронгийн цифр нь [ ] юм.",
            hintJa: "70の ひだりがわの すうじが 十（じゅう）のくらい だよ。",
            hintRomaji: "70 no hidarigawa no suuji ga juu no kurai da yo.",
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
        titleRomaji: "18. kihon mondai",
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
            instructionRomaji: "Shikaku ni au kazu wo kakimashou.",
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
            questionRomaji:
              "Burokku no kazu wa, 10 ga [ ] ko to 1 ga [ ] ko de [ ]",
            questionMn:
              "Шоо дөрвөлжнүүдийн тоо нь 10 нь [ ] ширхэг, 1 нь [ ] ширхэг болоод [ ] болно.",
            hintJa: "きいろい 10の ぼうが 5ほんと、1が 6こ あるよ！",
            hintRomaji: "Kiiroi 10 no bou ga 5-hon to, 1 ga 6-ko aru yo!",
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
            instructionRomaji: "Shikaku ni au kazu wo kakimashou.",
            instructionMn: "Дөрвөлжинд тохирох тоог бичээрэй.",
            questionParts: [
              t("10が 8こと 1が 7こで "),
              blank(0),
            ],
            questionSpeech: "じゅうが はちこと いちが ななこで いくつですか。",
            solvedSpeech: "じゅうが はちこと いちが ななこで はちじゅうなな。",
            questionRomaji: "10 ga 8-ko to 1 ga 7-ko de [ ]",
            questionMn: "10 нь 8 ширхэг, 1 нь 7 ширхэг болоод [ ] болно.",
            hintJa: "10が 8こで 80、それに 7を たすと 87 だよ。",
            hintRomaji: "10 ga 8-ko de 80, sore ni 7 wo tasu to 87 da yo.",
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
            instructionRomaji: "Shikaku ni au kazu wo kakimashou.",
            instructionMn: "Дөрвөлжинд тохирох тоог бичээрэй.",
            questionParts: [t("10が 7こで "), blank(0)],
            questionSpeech: "じゅうが ななこで いくつですか。",
            solvedSpeech: "じゅうが ななこで ななじゅう。",
            questionRomaji: "10 ga 7-ko de [ ]",
            questionMn: "10 нь 7 ширхэг болоод [ ] болно.",
            hintJa: "10を 7かい たすと 70 だよ。",
            hintRomaji: "10 wo 7-kai tasu to 70 da yo.",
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
            instructionRomaji: "Shikaku ni au kazu wo kakimashou.",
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
            questionRomaji: "49 wa, 10 ga [ ] ko to 1 ga [ ] ko",
            questionMn: "49 нь 10 нь [ ] ширхэг, 1 нь [ ] ширхэг байна.",
            hintJa: "49は 40と 9に わかれるよ。10が 4こ、1が 9こ！",
            hintRomaji: "49 wa 40 to 9 ni wakareru yo. 10 ga 4-ko, 1 ga 9-ko!",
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
            instructionRomaji: "Shikaku ni au kazu wo kakimashou.",
            instructionMn: "Дөрвөлжинд тохирох тоог бичээрэй.",
            questionParts: [
              num("80", true),
              t("は、10が "),
              blank(0),
              t("こ"),
            ],
            questionSpeech: "はちじゅうは、じゅうが いくつですか。",
            solvedSpeech: "はちじゅうは、じゅうが はちこ。",
            questionRomaji: "80 wa, 10 ga [ ] ko",
            questionMn: "80 нь 10 нь [ ] ширхэг байна.",
            hintJa: "80の 十のくらいを みてみよう！",
            hintRomaji: "80 no juu no kurai wo mite miyou!",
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
            instructionRomaji: "Tsugi no kazu wo kakimashou.",
            instructionMn: "Дараах тоог бичээрэй.",
            questionParts: [
              r("十", "じゅう"),
              t("のくらいが 6、"),
              r("一", "いち"),
              t("のくらいが 7の かず "),
              blank(0),
            ],
            questionSpeech:
              "じゅうのくらいが ろく、いちのくらいが ななの かずは いくつですか。",
            solvedSpeech:
              "じゅうのくらいが ろく、いちのくらいが ななの かずは ろくじゅうなな です。",
            questionRomaji: "Juu no kurai ga 6, ichi no kurai ga 7 no kazu [ ]",
            questionMn: "Аравтын орон нь 6, нэгжийн орон нь 7 байх тоо: [ ]",
            hintJa: "ひだりに 6、みぎに 7を かくと 67 だよ！",
            hintRomaji: "Hidari ni 6, migi ni 7 wo kaku to 67 da yo!",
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
            instructionRomaji: "Tsugi no kazu wo kakimashou.",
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
            questionRomaji: "Juu no kurai ga 9, ichi no kurai ga 0 no kazu [ ]",
            questionMn: "Аравтын орон нь 9, нэгжийн орон нь 0 байх тоо: [ ]",
            hintJa: "ひだりに 9、みぎに 0を かくと 90 だよ！",
            hintRomaji: "Hidari ni 9, migi ni 0 wo kaku to 90 da yo!",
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
        titleRomaji: "18. renshuu · tsukau chikara",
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
            instructionRomaji: "Shikaku ni au kazu ya suuji wo kakimashou.",
            instructionMn: "Дөрвөлжинд тохирох тоо эсвэл цифрийг бичээрэй.",
            questionParts: [
              t("10が 9こと 1が 2こで "),
              blank(0),
            ],
            questionSpeech: "じゅうが きゅうこと いちが にこで いくつですか。",
            solvedSpeech: "じゅうが きゅうこと いちが にこで きゅうじゅうに。",
            questionRomaji: "10 ga 9-ko to 1 ga 2-ko de [ ]",
            questionMn: "10 нь 9 ширхэг, 1 нь 2 ширхэг болоод [ ] болно.",
            hintJa: "90と 2を あわせると 92 だよ。",
            hintRomaji: "90 to 2 wo awaseru to 92 da yo.",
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
            instructionRomaji: "Shikaku ni au kazu ya suuji wo kakimashou.",
            instructionMn: "Дөрвөлжинд тохирох тоо эсвэл цифрийг бичээрэй.",
            questionParts: [t("10が 4こで "), blank(0)],
            questionSpeech: "じゅうが よんこで いくつですか。",
            solvedSpeech: "じゅうが よんこで よんじゅう。",
            questionRomaji: "10 ga 4-ko de [ ]",
            questionMn: "10 нь 4 ширхэг болоод [ ] болно.",
            hintJa: "じゅう、にじゅう、さんじゅう、よんじゅう！",
            hintRomaji: "Juu, nijuu, sanjuu, yonjuu!",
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
            instructionRomaji: "Shikaku ni au kazu ya suuji wo kakimashou.",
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
            questionRomaji: "58 wa, 10 ga [ ] ko to 1 ga [ ] ko",
            questionMn: "58 нь 10 нь [ ] ширхэг, 1 нь [ ] ширхэг байна.",
            hintJa: "58は 50と 8。だから 10が 5こ、1が 8こ だよ。",
            hintRomaji: "58 wa 50 to 8. Dakara 10 ga 5-ko, 1 ga 8-ko da yo.",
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
            instructionRomaji: "Shikaku ni au kazu ya suuji wo kakimashou.",
            instructionMn: "Дөрвөлжинд тохирох тоо эсвэл цифрийг бичээрэй.",
            questionParts: [
              num("60", true),
              t("は、10が "),
              blank(0),
              t("こ"),
            ],
            questionSpeech: "ろくじゅうは、じゅうが いくつですか。",
            solvedSpeech: "ろくじゅうは、じゅうが ろっこ。",
            questionRomaji: "60 wa, 10 ga [ ] ko",
            questionMn: "60 нь 10 нь [ ] ширхэг байна.",
            hintJa: "60は 10が 6こ あつまった かずだよ。",
            hintRomaji: "60 wa 10 ga 6-ko atsumatta kazu da yo.",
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
            instructionRomaji: "Shikaku ni au kazu ya suuji wo kakimashou.",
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
            questionRomaji:
              "30 no juu no kurai no suuji wa [ ], ichi no kurai no suuji wa [ ]",
            questionMn:
              "30-ын аравтын оронгийн цифр нь [ ], нэгжийн оронгийн цифр нь [ ] юм.",
            hintJa: "30の ひだりが 十のくらい（3）、みぎが 一のくらい（0）だよ。",
            hintRomaji:
              "30 no hidari ga juu no kurai (3), migi ga ichi no kurai (0) da yo.",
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
            instructionRomaji:
              "Shikaku no bun ni au e wa, a, i, u no dore desu ka.",
            instructionMn:
              "Хайрцаг доторх өгүүлбэрт тохирох зураг нь あ, い, う-ийн аль нь вэ?",
            questionParts: [
              t("10ぽんの まとまりが 2こと、ばらが 3ぼんで 23ぼんです。"),
            ],
            questionSpeech:
              "じゅっぽんの まとまりが にこと、ばらが さんぼんで、にじゅうさんぼんです。",
            solvedSpeech:
              "せいかいは い です。じゅっぽんの まとまりが にこと、ばらが さんぼんで にじゅうさんぼんです。",
            questionRomaji:
              "Juppon no matomari ga 2-ko to, bara ga 3-bon de 23-bon desu.",
            questionMn:
              "10 ширхэгтэй багц 2 ширхэг, задгай 3 ширхэг болоод нийт 23 ширхэг байна.",
            hintJa:
              "「10」と かいてある はこが 2つと、ばらの えんぴつが 3ぼんの えを さがそう！",
            hintRomaji:
              "\"10\" to kaite aru hako ga 2-tsu to, bara no enpitsu ga 3-bon no e wo sagasou!",
            hintMn:
              "「10」гэж бичсэн 2 хайрцаг + 3 ширхэг задгай харандаатай зургийг олоорой!",
            visual: {
              type: "pencil-choices",
              boxParts: [
                t("10ぽんの まとまりが 2こと、ばらが 3ぼんで 23ぼんです。"),
              ],
              boxSpeech:
                "じゅっぽんの まとまりが にこと、ばらが さんぼんで、にじゅうさんぼんです。",
              boxRomaji:
                "Juppon no matomari ga 2-ko to, bara ga 3-bon de 23-bon desu.",
              boxMn:
                "10 ширхэгтэй багц 2 ширхэг, задгай 3 ширхэг болоод нийт 23 ширхэг байна.",
              choices: [
                {
                  id: "あ",
                  label: "あ",
                  descriptionJa: "10ぽんの はこが 1つ、ばらが 3ぼん（13ぼん）",
                  descriptionRomaji:
                    "Juppon no hako ga 1-tsu, bara ga 3-bon (13-bon)",
                  descriptionMn: "10-тын хайрцаг 1, задгай 3 (13 ширхэг)",
                  kind: "one-ten-three",
                },
                {
                  id: "い",
                  label: "い",
                  descriptionJa: "10ぽんの はこが 2つ、ばらが 3ぼん（23ぼん）",
                  descriptionRomaji:
                    "Juppon no hako ga 2-tsu, bara ga 3-bon (23-bon)",
                  descriptionMn: "10-тын хайрцаг 2, задгай 3 (23 ширхэг)",
                  kind: "two-tens-three",
                },
                {
                  id: "う",
                  label: "う",
                  descriptionJa: "2ほんの たばが 10こ、ばらが 3ぼん（23ぼん）",
                  descriptionRomaji:
                    "2-hon no taba ga 10-ko, bara ga 3-bon (23-bon)",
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
                romaji: "Oshii! \"A\" wa 10 no hako ga 1-tsu dakara 13-bon da yo.",
                mn: "Дөхлөө! 「あ」 нь 10-тын хайрцаг ердөө 1 ширхэг тул 13 байна.",
              },
              い: {
                ja: "だいせいかい！10の はこが 2つと ばら3ぼんで 23ぼんだね！",
                romaji:
                  "Daiseikai! 10 no hako ga 2-tsu to bara 3-bon de 23-bon da ne!",
                mn: "Маш зөв! 10-тын хайрцаг 2 + задгай 3 = 23 ширхэг!",
              },
              う: {
                ja: "よく みてみよう！ぜんぶで 23ぼんだけど、「2」の たばで 10の まとまり じゃないよ！",
                romaji:
                  "Yoku mite miyou! Zenbu de 23-bon dakedo, \"2\" no taba de 10 no matomari ja nai yo!",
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
