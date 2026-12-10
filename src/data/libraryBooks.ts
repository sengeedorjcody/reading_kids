export interface LibraryTextBlock {
  id: string;
  /** Display text preserving book line breaks */
  text: string;
  /** Natural text sent to TTS (with pauses where appropriate) */
  spokenText: string;
  /** Optional Mongolian translation */
  mn: string;
  /** Which side of the spread this block belongs to */
  side: "cover" | "left" | "right";
  /** Clickable hotspot box on the page image (percentages 0..100) */
  box: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

export interface LibraryPage {
  id: string;
  /** Page label shown in header, e.g. "表紙" or "2–3" */
  label: string;
  image: string;
  /** True for two-page spread, false for single cover page */
  isSpread: boolean;
  blocks: LibraryTextBlock[];
}

export interface LibraryBook {
  id: string;
  title: string;
  titleMn: string;
  author: string;
  descriptionMn: string;
  language: "ja-JP" | "en-US" | "mn-MN";
  coverImage: string;
  accentColor: string;
  pages: LibraryPage[];
}

export const LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: "watashi",
    title: "わたし",
    titleMn: "Би (Ваташи)",
    author: "谷川俊太郎 ぶん ・ 長 新太 え",
    descriptionMn:
      "Өөр өөр хүмүүс, амьтдын нүдээр «би» хэн болж харагддаг вэ? Хуудсын текст дээр дарж эсвэл бүтнээр нь сонсоорой.",
    language: "ja-JP",
    coverImage: "/library/watashi/cover.jpg",
    accentColor: "#e65100",
    pages: [
      {
        id: "cover",
        label: "表紙",
        image: "/library/watashi/cover.jpg",
        isSpread: false,
        blocks: [
          {
            id: "cover-title",
            text: "わたし",
            spokenText: "わたし",
            mn: "Би",
            side: "cover",
            box: { x: 25, y: 7, w: 50, h: 15 },
          },
          {
            id: "cover-author",
            text: "谷川俊太郎ぶん　長 新太え",
            spokenText: "たにかわしゅんたろう ぶん、ちょう しんた え",
            mn: "Зохиолч: Таникава Шүнтаро · Зураач: Чо Шинта",
            side: "cover",
            box: { x: 26, y: 22, w: 48, h: 9 },
          },
        ],
      },
      {
        id: "spread-01",
        label: "2–3",
        image: "/library/watashi/spread-01.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s01-left",
            text: "わたし",
            spokenText: "わたし",
            mn: "Би",
            side: "left",
            box: { x: 18, y: 30, w: 12, h: 9 },
          },
          {
            id: "s01-right",
            text: "おとこのこから　みると\nおんなのこ",
            spokenText: "おとこのこから みると、おんなのこ",
            mn: "Хүүгийн нүдээр харвал охин",
            side: "right",
            box: { x: 63, y: 29, w: 22, h: 14 },
          },
        ],
      },
      {
        id: "spread-02",
        label: "4–5",
        image: "/library/watashi/spread-02.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s02-right-1",
            text: "あかちゃんから　みると\nおねえちゃん",
            spokenText: "あかちゃんから みると、おねえちゃん",
            mn: "Нялх хүүхдийн нүдээр харвал эгч",
            side: "right",
            box: { x: 50, y: 55, w: 22, h: 14 },
          },
          {
            id: "s02-right-2",
            text: "おにいちゃんから　みると\nいもうと",
            spokenText: "おにいちゃんから みると、いもうと",
            mn: "Ахын нүдээр харвал охин дүү",
            side: "right",
            box: { x: 76, y: 17, w: 21, h: 14 },
          },
        ],
      },
      {
        id: "spread-03",
        label: "6–7",
        image: "/library/watashi/spread-03.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s03-right-1",
            text: "おかあさんから　みると\nむすめの　みちこ",
            spokenText: "おかあさんから みると、むすめの みちこ",
            mn: "Ээжийн нүдээр харвал охин Мичико",
            side: "right",
            box: { x: 47, y: 12, w: 21, h: 15 },
          },
          {
            id: "s03-right-2",
            text: "おとうさんから　みても\nむすめの　みちこ",
            spokenText: "おとうさんから みても、むすめの みちこ",
            mn: "Аавын нүдээр харсан ч охин Мичико",
            side: "right",
            box: { x: 70, y: 8, w: 22, h: 15 },
          },
        ],
      },
      {
        id: "spread-04",
        label: "8–9",
        image: "/library/watashi/spread-04.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s04-right-1",
            text: "おばあちゃんから　みると\nまごの　みちこ",
            spokenText: "おばあちゃんから みると、まごの みちこ",
            mn: "Эмээгийн нүдээр харвал ач охин Мичико",
            side: "right",
            box: { x: 48, y: 30, w: 22, h: 15 },
          },
          {
            id: "s04-right-2",
            text: "けんいちおじさんから　みると\nめいの　みっちゃん",
            spokenText: "けんいちおじさんから みると、めいの みっちゃん",
            mn: "Кэнъичи ахын нүдээр харвал зээ охин Миччан",
            side: "right",
            box: { x: 71, y: 14, w: 24, h: 15 },
          },
        ],
      },
      {
        id: "spread-05",
        label: "10–11",
        image: "/library/watashi/spread-05.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s05-left",
            text: "わたし",
            spokenText: "わたし",
            mn: "Би",
            side: "left",
            box: { x: 18, y: 30, w: 12, h: 9 },
          },
          {
            id: "s05-right-1",
            text: "さっちゃんから　みると\nおともだち",
            spokenText: "さっちゃんから みると、おともだち",
            mn: "Саччаны нүдээр харвал найз",
            side: "right",
            box: { x: 50, y: 23, w: 22, h: 14 },
          },
          {
            id: "s05-right-2",
            text: "せんせいから　みると\nせいと",
            spokenText: "せんせいから みると、せいと",
            mn: "Багшийн нүдээр харвал сурагч",
            side: "right",
            box: { x: 76, y: 9, w: 20, h: 14 },
          },
        ],
      },
      {
        id: "spread-06",
        label: "12–13",
        image: "/library/watashi/spread-06.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s06-right-1",
            text: "となりのおばさんから　みると\nやまぐちさんの　したの\nおこさん",
            spokenText:
              "となりのおばさんから みると、やまぐちさんの したの おこさん",
            mn: "Хөрш эгчийн нүдээр харвал Ямагүчигийн бага хүүхэд",
            side: "right",
            box: { x: 48, y: 12, w: 24, h: 19 },
          },
          {
            id: "s06-right-2",
            text: "ごろうから　みると\nにんげん",
            spokenText: "ごろうから みると、にんげん",
            mn: "Горо нохойны нүдээр харвал хүн",
            side: "right",
            box: { x: 75, y: 57, w: 20, h: 14 },
          },
        ],
      },
      {
        id: "spread-07",
        label: "14–15",
        image: "/library/watashi/spread-07.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s07-left",
            text: "きりんから　みると\nちび",
            spokenText: "きりんから みると、ちび",
            mn: "Анаашийн нүдээр харвал жижигхэн",
            side: "left",
            box: { x: 18, y: 18, w: 18, h: 13 },
          },
          {
            id: "s07-right",
            text: "ありから　みると\nでか",
            spokenText: "ありから みると、でか",
            mn: "Шоргоолжны нүдээр харвал аварга том",
            side: "right",
            box: { x: 53, y: 60, w: 17, h: 15 },
          },
        ],
      },
      {
        id: "spread-08",
        label: "16–17",
        image: "/library/watashi/spread-08.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s08-right-1",
            text: "がいじんから　みると\nにほんじん",
            spokenText: "がいじんから みると、にほんじん",
            mn: "Гадаад хүний нүдээр харвал япон хүн",
            side: "right",
            box: { x: 51, y: 1, w: 20, h: 13 },
          },
          {
            id: "s08-right-2",
            text: "うちゅうじんから　みると\nちきゅうじん",
            spokenText: "うちゅうじんから みると、ちきゅうじん",
            mn: "Харь гаригийн хүний нүдээр харвал дэлхийн хүн",
            side: "right",
            box: { x: 75, y: 14, w: 22, h: 14 },
          },
        ],
      },
      {
        id: "spread-09",
        label: "18–19",
        image: "/library/watashi/spread-09.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s09-right-1",
            text: "えかきさんから　みると\nもでる",
            spokenText: "えかきさんから みると、もでる",
            mn: "Зураачийн нүдээр харвал загвар",
            side: "right",
            box: { x: 50, y: 16, w: 21, h: 14 },
          },
          {
            id: "s09-right-2",
            text: "おまわりさんから　みると\nまいご？",
            spokenText: "おまわりさんから みると、まいご？",
            mn: "Цагдаагийн нүдээр харвал төөрсөн хүүхэд үү?",
            side: "right",
            box: { x: 72, y: 11, w: 23, h: 14 },
          },
        ],
      },
      {
        id: "spread-10",
        label: "20–21",
        image: "/library/watashi/spread-10.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s10-left",
            text: "わたし",
            spokenText: "わたし",
            mn: "Би",
            side: "left",
            box: { x: 19, y: 30, w: 12, h: 9 },
          },
          {
            id: "s10-right-1",
            text: "おいしゃさんから　みると\nやまぐちみちこ　5さい",
            spokenText: "おいしゃさんから みると、やまぐちみちこ ごさい",
            mn: "Эмчийн нүдээр харвал Ямагүчи Мичико, 5 настай",
            side: "right",
            box: { x: 50, y: 17, w: 22, h: 14 },
          },
          {
            id: "s10-right-2",
            text: "れんとげんでみると\n！",
            spokenText: "れんとげんで みると！",
            mn: "Рентгенээр харвал !",
            side: "right",
            box: { x: 77, y: 12, w: 19, h: 13 },
          },
        ],
      },
      {
        id: "spread-11",
        label: "22–23",
        image: "/library/watashi/spread-11.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s11-right-1",
            text: "おもちゃやさんへ　いくと\nおきゃくさん",
            spokenText: "おもちゃやさんへ いくと、おきゃくさん",
            mn: "Тоглоомын дэлгүүрт очвол үйлчлүүлэгч",
            side: "right",
            box: { x: 49, y: 15, w: 22, h: 15 },
          },
          {
            id: "s11-right-2",
            text: "れすとらんへ　いくと\nおじょうさん",
            spokenText: "れすとらんへ いくと、おじょうさん",
            mn: "Ресторанд очвол хатагтай охин",
            side: "right",
            box: { x: 73, y: 5, w: 21, h: 15 },
          },
        ],
      },
      {
        id: "spread-12",
        label: "24–25",
        image: "/library/watashi/spread-12.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s12-right-1",
            text: "えいがかんへ　いくと\nこども",
            spokenText: "えいがかんへ いくと、こども",
            mn: "Кино театрт очвол хүүхэд",
            side: "right",
            box: { x: 50, y: 8, w: 21, h: 14 },
          },
          {
            id: "s12-right-2",
            text: "どこかの　みちこちゃんから\nみると\nおんなじ　なまえのこ",
            spokenText:
              "どこかの みちこちゃんから みると、おんなじ なまえのこ",
            mn: "Хаа нэгтээх Мичико охины нүдээр харвал ижил нэртэй охин",
            side: "right",
            box: { x: 74, y: 19, w: 22, h: 19 },
          },
        ],
      },
      {
        id: "spread-13",
        label: "26–27",
        image: "/library/watashi/spread-13.jpg",
        isSpread: true,
        blocks: [
          {
            id: "s13-left",
            text: "わたし",
            spokenText: "わたし",
            mn: "Би",
            side: "left",
            box: { x: 20, y: 30, w: 12, h: 9 },
          },
          {
            id: "s13-right-1",
            text: "しらないひとから　みると\nだれ？",
            spokenText: "しらないひとから みると、だれ？",
            mn: "Танихгүй хүний нүдээр харвал хэн бэ?",
            side: "right",
            box: { x: 50, y: 9, w: 22, h: 14 },
          },
          {
            id: "s13-right-2",
            text: "ほこうしゃてんごく　では\nおおぜいの　ひとり",
            spokenText: "ほこうしゃてんごく では、おおぜいの ひとり",
            mn: "Явган хүний гудамжинд бол олон хүний нэг",
            side: "right",
            box: { x: 74, y: 4, w: 22, h: 15 },
          },
        ],
      },
    ],
  },
];

export function getLibraryBook(id: string): LibraryBook | undefined {
  return LIBRARY_BOOKS.find((b) => b.id === id);
}
