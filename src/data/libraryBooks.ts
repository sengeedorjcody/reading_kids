export interface LibraryTextBlock {
  id: string;
  /** Display text preserving book line breaks */
  text: string;
  /** Natural text sent to TTS (with pauses where appropriate) */
  spokenText: string;
  /** Optional Mongolian translation */
  mn: string;
  /** Which side of the spread this block belongs to */
  side: "cover" | "left" | "right" | "center";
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
    coverImage: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/cover.jpg",
    accentColor: "#e65100",
    pages: [
      {
        id: "cover",
        label: "表紙",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/cover.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-01.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-02.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-03.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-04.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-05.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-06.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-07.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-08.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-09.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-10.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-11.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-12.jpg",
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
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/watashi/spread-13.jpg",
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
  {
    id: "weslandia",
    title: "ウエズレーの国",
    titleMn: "Уэзлигийн орон",
    author: "ポール・フライシュマン 作 ・ ケビン・ホークス 絵 ・ 千葉茂樹 訳",
    descriptionMn:
      "Өөрийн гэсэн ургамал тарьж, шинэ соёл иргэншил, хэл бичиг, тоглоом бүтээсэн хүү Уэзлигийн гайхамшигт зуны түүх.",
    language: "ja-JP",
    coverImage: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/cover.jpg",
    accentColor: "#2563eb",
    pages: [
      {
        id: "cover",
        label: "表紙",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/cover.jpg",
        isSpread: false,
        blocks: [
          {
            id: "w-cover-title",
            text: "ウエズレーの国",
            spokenText: "ウエズレーの くに",
            mn: "Уэзлигийн орон",
            side: "center",
            box: { x: 8, y: 3, w: 86, h: 15 },
          },
          {
            id: "w-cover-author",
            text: "ポール・フライシュマン 作\nケビン・ホークス 絵\n千葉茂樹 訳",
            spokenText:
              "ポール・フライシュマン さく、ケビン・ホークス え、ちば しげき やく",
            mn: "Зохиолч: Пол Флайшман · Зураач: Кевин Хоукс · Орчуулсан: Чиба Шигэки",
            side: "right",
            box: { x: 76, y: 22, w: 22, h: 12 },
          },
        ],
      },
      {
        id: "page-01",
        label: "扉",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/page-01.jpg",
        isSpread: false,
        blocks: [
          {
            id: "w-p01-title",
            text: "ウエズレーの国\nポール・フライシュマン 作\nケビン・ホークス 絵\n千葉茂樹 訳\nあすなろ書房",
            spokenText:
              "ウエズレーの くに。ポール・フライシュマン さく、ケビン・ホークス え、ちば しげき やく、あすなろしょぼう",
            mn: "Уэзлигийн орон — Асүнаро Шобо хэвлэлийн газар",
            side: "center",
            box: { x: 19, y: 47, w: 58, h: 37 },
          },
        ],
      },
      {
        id: "page-02",
        label: "2",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/page-02.jpg",
        isSpread: false,
        blocks: [
          {
            id: "w-p02-1",
            text: "「あの子ったら、かわいそう。\nいつもひとりだけ、はみだしてるわ」\nおかあさんが、そういった。\n「たしかに、あの子はういてるな」\nおとうさんは、そういった。",
            spokenText:
              "あのこったら、かわいそう。いつも ひとりだけ、はみだしてるわ。おかあさんが、そういった。たしかに、あのこは ういてるな。おとうさんは、そういった。",
            mn: "«Хөөрхий тэр хүү. Дандаа ганцаараа бусдаас тасарч явах юм» гэж ээж хэллээ. «Үнэхээр л бусдаас өөр юм даа» гэж аав хэлэв.",
            side: "center",
            box: { x: 38, y: 20, w: 36, h: 20 },
          },
        ],
      },
      {
        id: "page-03",
        label: "3",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/page-03.jpg",
        isSpread: false,
        blocks: [
          {
            id: "w-p03-1",
            text: "「そのとおりかもしれないな」\nぬすみぎきしていたウエズレーは、うなずいた。",
            spokenText:
              "そのとおりかもしれないな。ぬすみぎきしていた ウエズレーは、うなずいた。",
            mn: "«Тийм ч байж магадгүй шүү» гэж сэмхэн сонсож байсан Уэзли толгой дохив.",
            side: "right",
            box: { x: 52, y: 12, w: 38, h: 8 },
          },
          {
            id: "w-p03-2",
            text: "ウエズレーは、町のほかの子とはちがっていた。\nピザもコーラもだいきらい。\nサッカーなんて、ばかばかしい。\nかみがただって、へんてこだ。\n男の子だったら、あたまのりょうがわを\nツルツルにそりあげるのが、この町の常識なのに。",
            spokenText:
              "ウエズレーは、まちの ほかのこ とは ちがっていた。ピザも コーラも だいきらい。サッカーなんて、ばかばかしい。かみがただって、へんてこだ。おとこのこ だったら、あたまの りょうがわを ツルツルに そりあげるのが、このまちの じょうしき なのに。",
            mn: "Уэзли хотын бусад хүүхдүүдээс өөр байлаа. Пицца, коланд дургүй. Хөлбөмбөг ч түүнд утгагүй санагддаг. Үсний засалт нь ч хачин — энэ хотод хөвгүүд толгойнхоо хоёр талыг гөлгөр хусуулдаг заншилтай байтал.",
            side: "right",
            box: { x: 52, y: 21, w: 40, h: 22 },
          },
        ],
      },
      {
        id: "spread-04-05",
        label: "4–5",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-04-05.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s04-left",
            text: "この町では、家のかたちはどれもおなじだ。\n「じぶんだけの、かっこいいかくれ家があったらなあ」\n学校のいきかえり、ウエズレーはいつもかんがえた。\nウエズレーに、ともだちはいない。\nちょっかいをだしてくる子なら、たくさんいたけれど。",
            spokenText:
              "このまちでは、いえの かたちは どれも おなじだ。じぶんだけの、かっこいい かくれが が あったらなあ。がっこうの いきかえり、ウエズレーは いつも かんがえた。ウエズレーに、ともだちは いない。ちょっかいを だしてくる こ なら、たくさん いたけれど。",
            mn: "Энэ хотын бүх байшин яг ижил хэлбэртэй. «Өөрийн гэсэн гоё нуувчтай байсан ч болоосой» гэж Уэзли сургууль руугаа явах, буцах замдаа үргэлж боддог байлаа. Уэзлид найз байхгүй ч түүнийг шоглодог хүүхэд олон байв.",
            side: "left",
            box: { x: 21, y: 9, w: 22, h: 20 },
          },
          {
            id: "w-s04-right",
            text: "でも、だいじょうぶ。にげるのは、とくいだから。",
            spokenText: "でも、だいじょうぶ。にげるのは、とくいだから。",
            mn: "Гэхдээ зүгээр ээ. Зугтахдаа тэр гаргуун болохоор.",
            side: "right",
            box: { x: 73, y: 84, w: 20, h: 7 },
          },
        ],
      },
      {
        id: "spread-06-07",
        label: "6–7",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-06-07.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s06-left",
            text: "学校からかえると、おかあさんは、まいにちきいた。\n「きょうは、なにをならったの？」\n「草や木のたねは、風にのって、うんと遠くまではこばれるんだって」\n水曜日には、そうこたえた。\n「いまにきっと、やくだつさ」と、おとうさん。\n木曜日には、こうこたえた。\n「文明がさかえるためには、いい作物が必要なんだって」\n「いまにきっと、やくだつさ」と、おとうさん。\n「来週からは夏休み。宿題に自由研究が\nあるんだって」これは金曜日のこたえ。\nおとうさんは、いつものようにつぶやいた。\n「いまにきっと、やくだつさ」",
            spokenText:
              "がっこうから かえると、おかあさんは、まいにち きいた。きょうは、なにを ならったの？ くさや きの たねは、かぜに のって、うんと とおくまで はこばれるんだって。すいようびには、そう こたえた。いまに きっと、やくだつさ、と おとうさん。もくようびには、こう こたえた。ぶんめいが さかえる ためには、いい さくもつが ひつよう なんだって。いまに きっと、やくだつさ、と おとうさん。らいしゅうからは なつやすみ。しゅくだいに じゆうけんきゅうが あるんだって。これは きんようびの こたえ。おとうさんは、いつものように つぶやいた。いまに きっと、やくだつさ。",
            mn: "Сургуулиасаа ирэх бүрд ээж нь «Өнөөдөр юу сурав?» гэж асуудаг байв. Лхагва гарагт «Өвс модны үр салхиар хол зөөгддөг гэнэ», Пүрэв гарагт «Соёл иргэншил хөгжихөд сайн ургамал хэрэгтэй гэнэ», Баасан гарагт «Ирэх долоо хоногоос зуны амралт эхэлнэ, чөлөөт судалгааны даалгавар өгсөн» гэж хариулах бүрд аав нь «Хэзээ нэгэн цагт заавал хэрэг болно доо» гэдэг байлаа.",
            side: "left",
            box: { x: 14, y: 7, w: 28, h: 42 },
          },
          {
            id: "w-s06-right",
            text: "そのとき、とつぜんひらめいた。\nおとうさんのいうとおり！\n学校の勉強が、やくだつときがやってきた。\nじぶんだけの作物をそだてて、\nじぶんだけの文明をつくるんだ！\nすごい自由研究になりそうだ。",
            spokenText:
              "そのとき、とつぜん ひらめいた。おとうさんの いうとおり！ がっこうの べんきょうが、やくだつ ときが やってきた。じぶんだけの さくもつを そだてて、じぶんだけの ぶんめいを つくるんだ！ すごい じゆうけんきゅうに なりそうだ。",
            mn: "Тэр мөчид түүнд гэнэт гайхалтай санаа төрлөө! Аавын хэлсэн үнэн байна! Өөрийн гэсэн ургамал тарьж, өөрийн гэсэн соёл иргэншлийг бүтээе! Гайхалтай чөлөөт судалгаа болох нь дээ.",
            side: "right",
            box: { x: 74, y: 7, w: 20, h: 22 },
          },
        ],
      },
      {
        id: "spread-08-09",
        label: "8–9",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-08-09.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s08-left",
            text: "つぎの日、ウエズレーは庭をたがやした。\n夜になると、つよい西風がふいてきた。\n風は草木をゆらし、カーテンをバタバタはためかせた。\nウエズレーは、耳をすまして、風の音をきいていた。\n「ほら、ぼくのはたけに、たねがとんできた」",
            spokenText:
              "つぎのひ、ウエズレーは にわを たがやした。よるに なると、つよい にしかぜが ふいてきた。かぜは くさきを ゆらし、カーテンを バタバタ はためかせた。ウエズレーは、みみを すまして、かぜの おとを きいていた。ほら、ぼくの はたけに、たねが とんできた。",
            mn: "Маргааш нь Уэзли хашааныхаа хөрсийг хагаллаа. Шөнө болоход хүчтэй баруун салхи салхилж, мод өвс найган хөшиг дэрвэлзэнэ. Уэзли салхины чимээг чагнан «Хараач, миний талбайд үр нисээд ирлээ» гэж хэлэв.",
            side: "left",
            box: { x: 7, y: 10, w: 23, h: 20 },
          },
        ],
      },
      {
        id: "spread-10-11",
        label: "10–11",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-10-11.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s10-left",
            text: "五日後、さいしょの芽がでた。\n「その雑草、さっさとひっこぬいちまいな」\nとなりのおじさんがいった。\n「これは、雑草なんかじゃないんだよ」\nウエズレーはこたえた。\n近所の人たちは、みんなおなじようなものをそだてている。\nトマトにカボチャ、マメにナス……。\nウエズレーは、わくわくしていた。\nじぶんの庭で、だれもみたことのない、あたらしい作物を\nそだてているんだから。",
            spokenText:
              "いつかご、さいしょの めが でた。その ざっそう、さっさと ひっこぬいちまいな。となりの おじさんが いった。これは、ざっそう なんかじゃないんだよ。ウエズレーは こたえた。きんじょの ひとたちは、みんな おなじような ものを そだてている。トマトに カボチャ、マメに ナス。ウエズレーは、わくわく していた。じぶんの にわで、だれも みたことのない、あたらしい さくもつを そだてているんだから。",
            mn: "Тав хоногийн дараа анхны нахиа цухуйлаа. Хөрш ах «Тэр хогийн ургамлаа хурдан зулгааж хая» гэхэд Уэзли «Энэ хогийн ургамал биш ээ» гэж хариулав. Хөршүүд бүгд улаан лооль, хулуу, шош гээд ижилхэн зүйл тарьдаг бол Уэзли хэний ч харж байгаагүй цоо шинэ ургамал тарьж байгаадаа догдолж байлаа.",
            side: "left",
            box: { x: 6, y: 9, w: 26, h: 36 },
          },
        ],
      },
      {
        id: "spread-12-13",
        label: "12–13",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-12-13.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s12-left",
            text: "ウエズレーの作物は、いつのまにか、\nひざよりも、こしよりも大きくなった。\n百科事典でさがしても、この作物は\nどこにも、のっていなかった。",
            spokenText:
              "ウエズレーの さくもつは、いつのまにか、ひざよりも、こしよりも おおきくなった。ひゃっかじてんで さがしても、この さくもつは どこにも、のっていなかった。",
            mn: "Уэзлигийн ургамал нэг л мэдэхэд өвдөгнөөс нь, бэлхүүснээс нь ч өндөр ургажээ. Нэвтэрхий толиос хайгаад ч энэ ургамал хаана ч байсангүй.",
            side: "left",
            box: { x: 7, y: 12, w: 18, h: 17 },
          },
          {
            id: "w-s12-right",
            text: "「こいつはマメかい、トマトかい、\nそれともナスのばけものかい？」\nとなりのおじさんはたずねた。\n「どれでもないよ」と、ウエズレー。",
            spokenText:
              "こいつは マメかい、トマトかい、それとも ナスの ばけものかい？ となりの おじさんは たずねた。どれでもないよ、と ウエズレー。",
            mn: "«Энэ чинь шош юм уу, улаан лооль юм уу, эсвэл хашны мангас уу?» гэж хөрш ах асуулаа. «Аль нь ч биш ээ» гэж Уэзли хариулав.",
            side: "right",
            box: { x: 74, y: 13, w: 18, h: 17 },
          },
        ],
      },
      {
        id: "spread-14-15",
        label: "14–15",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-14-15.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s14-left",
            text: "やがて、実がなった。\n黄色の実は、だんだん赤く色づいた。\nはんぶんにきると、中はむらさき色で\nなんともいえない、いいかおり。\nひとくち食べると、とろりとろけて、\nモモとイチゴとリンゴがまざったような、\nあまいあじが、くちいっぱいにひろがった。",
            spokenText:
              "やがて、みが なった。きいろの みは、だんだん あかく いろづいた。はんぶんに きると、なかは むらさきいろで、なんともいえない、いい かおり。ひとくち たべると、とろり とろけて、モモと イチゴと リンゴが まざったような、あまい あじが、くちいっぱいに ひろがった。",
            mn: "Удалгүй жимс ургаж, шар жимс аажмаар улаан болов. Таслаад үзэхэд дотор нь ягаан өнгөтэй, гайхалтай анхилуун үнэртэй байлаа. Нэг хазахад тоор, гүзээлзгэнэ, алим холилдсон мэт амтат шүүс аманд дүүрэн тархав.",
            side: "left",
            box: { x: 27, y: 12, w: 19, h: 27 },
          },
          {
            id: "w-s14-right-1",
            text: "ウエズレーは、まいあさ、\nこのくだものを食べた。\nコーンフレークなんて、もういらない。\nかたいかわは、かわかすとカップになった。\nじぶんで発明した「きかい」で実をしぼって、\n一日中、ジュースののみほうだい。",
            spokenText:
              "ウエズレーは、まいあさ、この くだものを たべた。コーンフレーク なんて、もう いらない。かたい かわは、かわかすと カップに なった。じぶんで はつめいした きかい で みを しぼって、いちにちじゅう、ジュースの のみほうだい。",
            mn: "Уэзли өглөө бүр энэ жимсээ иддэг болов. Хатуу хальсыг нь хатаагаад аяга хийж, өөрөө зохион бүтээсэн машинаараа шүүс шахан өдөржин ууна.",
            side: "right",
            box: { x: 57, y: 20, w: 20, h: 24 },
          },
          {
            id: "w-s14-right-2",
            text: "ふとくそだった根っこの先は、\n大きなイモのようだった。\nゆでても、やいても、フライにしても、\nおいしいこと、このうえなし。\nはっぱをちぎって、パラパラかけると、\nとてもすてきなかおりがついた。",
            spokenText:
              "ふとく そだった ねっこの さきは、おおきな イモの ようだった。ゆでても、やいても、フライに しても、おいしいこと、このうえなし。はっぱを ちぎって、パラパラ かけると、とても すてきな かおりが ついた。",
            mn: "Бүдүүн ургасан үндэсний үзүүр нь том төмс шиг байв. Чанасан ч, шарсан ч гайхалтай амттай, дээр нь навчийг нь жижиглэн цацахад сайхан үнэр ордог байлаа.",
            side: "right",
            box: { x: 76, y: 55, w: 19, h: 24 },
          },
        ],
      },
      {
        id: "spread-16-17",
        label: "16–17",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-16-17.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s16-left",
            text: "夏の畑仕事は、あつくてたいへんだ。\nつよいひざしをさけるために、\nくきからとったせんいで、ぼうしをあんだ。\nぼうしのできには、だいまんぞく。\nそこで、服もつくることにした。\n糸をまくのも、はたをおるのも、\nじぶんでつくった「きかい」をつかう。",
            spokenText:
              "なつの はたけしごとは、あつくて たいへんだ。つよい ひざしを さける ために、くきから とった せんいで、ぼうしを あんだ。ぼうしの できには、だいまんぞく。そこで、ふくも つくることにした。いとを まくのも、はたを おるのも、じぶんで つくった きかい を つかう。",
            mn: "Зуны тариалангийн ажил халуун бөгөөд хэцүү. Нарнаас хамгаалахын тулд ишний ширхэгээр малгай сүлжиж, дараа нь хувцас ч хийхээр шийдэв. Утас ээрэх, нэхэхдээ өөрийн хийсэн төхөөрөмжөө ашиглалаа.",
            side: "left",
            box: { x: 13, y: 14, w: 18, h: 28 },
          },
          {
            id: "w-s16-right",
            text: "かるくてやわらかくて、すずしい服ができあがった。\nごわごわしたおもたいジーンズとは、大ちがいだ。\nポケットもたくさんつけて、とてもべんり。",
            spokenText:
              "かるくて やわらかくて、すずしい ふくが できあがった。ごわごわした おもたい ジーンズ とは、おおちがいだ。ポケットも たくさん つけて、とても べんり。",
            mn: "Хөнгөн, зөөлөн, сэрүүхэн хувцас бэлэн болов. Хатуу хүнд жийнснээс шал өөр, олон халаастай болохоор тун эвтэйхэн.",
            side: "right",
            box: { x: 52, y: 17, w: 23, h: 13 },
          },
        ],
      },
      {
        id: "spread-18-19",
        label: "18–19",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-18-19.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s18-left",
            text: "近所の子たちは、はじめは遠くからながめているだけだった。\nでも、だんだん、おもしろそうだと、気づきはじめた。\n「しかたないな。ひとり十分ずつだからね」ウエズレーはそういって、\nたねをくだいて油をとる仕事を、てつだわせてあげることにした。\n油は、さわやかないいにおいがする。\nはだにぬると日焼けをふせいで、いやな虫をよせつけない。\nウエズレーはまいあさ、じぶんのはだにぬった。\nそれから、ちいさなビンにいれて、もといじめっこたちにも、\nわけてあげた。もちろん、お金はもらうけど。",
            spokenText:
              "きんじょの こたちは、はじめは とおくから ながめている だけだった。でも、だんだん、おもしろそうだと、きづきはじめた。しかたないな、ひとり じゅっぷん ずつだからね。ウエズレーは そういって、たねを くだいて あぶらを とる しごとを、てつだわせて あげることにした。あぶらは、さわやかな いい においが する。はだに ぬると ひやけを ふせいで、いやな むしを よせつけない。ウエズレーは まいあさ、じぶんの はだに ぬった。それから、ちいさな ビンに いれて、もと いじめっこ たちにも、わけてあげた。もちろん、おかねは もらうけど。",
            mn: "Хөршийн хүүхдүүд эхэндээ холоос харж байснаа аажмаар сонирхож эхлэв. Уэзли тэдэнд үр нухаж тос гаргах ажилд арван минутаар туслууллаа. Энэ тос сайхан үнэртэй, нарнаас болон шавжнаас хамгаалдаг тул жижиг саванд хийж өмнө нь өөрийг нь шоглодог байсан хүүхдүүдэд ч зарж өгөв.",
            side: "left",
            box: { x: 3, y: 10, w: 28, h: 35 },
          },
        ],
      },
      {
        id: "spread-20-21",
        label: "20–21",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-20-21.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s20-left-1",
            text: "「ちかごろ、うで時計を\nしてないんじゃない？」\nある日、おかあさんがいった。\n「ぼく、日時計をつくったんだ。\nだから、うで時計はもういらない」\nウエズレーは、一日を八つにわけて、\nじぶんだけの時間をきめた。\nあたらしいかずのかぞえかたも発明した。",
            spokenText:
              "ちかごろ、うでどけいを してないんじゃない？ あるひ、おかあさんが いった。ぼく、ひどけいを つくったんだ。だから、うでどけいは もう いらない。ウエズレーは、いちにちを やっつに わけて、じぶんだけの じかんを きめた。あたらしい かずの かぞえかたも はつめいした。",
            mn: "«Сүүлийн үед бугуйн цагаа зүүхгүй байна уу?» гэж ээж асуухад «Би нарны цаг хийсэн, тиймээс бугуйн цаг хэрэггүй» гэв. Уэзли нэг өдрийг найм хуваан өөрийн цаг хугацаа болон тоолох шинэ аргаа зохиов.",
            side: "left",
            box: { x: 6, y: 24, w: 18, h: 32 },
          },
          {
            id: "w-s20-left-2",
            text: "「ウエズランディア」\nウエズレーはじぶんの庭を、\nそう名づけることにした。\nウエズレーの国という意味だ。",
            spokenText:
              "ウエズランディア。ウエズレーは じぶんの にわを、そう なづけることにした。ウエズレーの くに、という いみだ。",
            mn: "«Уэзландиа» — Уэзли өөрийн цэцэрлэгээ «Уэзлигийн орон» гэсэн утгатай ингэж нэрлэхээр шийдлээ.",
            side: "left",
            box: { x: 6, y: 58, w: 16, h: 17 },
          },
        ],
      },
      {
        id: "spread-22-23",
        label: "22–23",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-22-23.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s22-left",
            text: "ウエズレーは、ひとりであそべる\nあたらしいゲームをかんがえだした。\n道具はぜんぶ、庭の作物をつかってつくった。\n近所の子たちは、うらやましくてしょうがない。\n「みんなでやるのも、おもしろいかもしれないな」\nそうおもったウエズレーは、\nおおぜいでできるゲームもかんがえた。\nウエズレーは、しんぼうづよく、\nみんなにおしえてあげた。",
            spokenText:
              "ウエズレーは、ひとりで あそべる あたらしい ゲームを かんがえだした。どうぐは ぜんぶ、にわの さくもつを つかって つくった。きんじょの こたちは、うらやましくて しょうがない。みんなで やるのも、おもしろいかもしれないな。そう おもった ウエズレーは、おおぜいで できる ゲームも かんがえた。ウエズレーは、しんぼうづよく、みんなに おしえてあげた。",
            mn: "Уэзли цэцэрлэгийнхээ ургамлаар хэрэгсэл хийж шинэ тоглоом зохиожээ. Хөршийн хүүхдүүд атаархан харахыг үзээд олуулаа тоглох тоглоом ч бодож олон, бүгдэд нь тэвчээртэйгээр зааж өглөө.",
            side: "left",
            box: { x: 5, y: 24, w: 22, h: 35 },
          },
        ],
      },
      {
        id: "spread-24-25",
        label: "24–25",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-24-25.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s24-right",
            text: "とってもあつい夏だった。\nウエズレーは、たかいところに\nやねもかべもないへやをつくって、\n夜はそこでねることにした。\nウエズランディアの空中ベッドだ。\nくきでつくった笛をふいたり、\n夜空をみあげて、あたらしい星座を\nつくったりしながら、\nまいばん、まいばん、すずしくすごした。",
            spokenText:
              "とっても あつい なつ だった。ウエズレーは、たかい ところに やねも かべも ない へやを つくって、よるは そこで ねることにした。ウエズランディアの くうちゅうベッドだ。くきで つくった ふえを ふいたり、よぞらを みあげて、あたらしい せいざを つくったり しながら、まいばん、まいばん、すずしく すごした。",
            mn: "Маш халуун зун байлаа. Уэзли өндөр дээр дээвэр ч, хана ч үгүй өрөө буюу Уэзландиагийн агаарын орыг бүтээж, шөнө бүр ишээр хийсэн лимбэ үлээн, оддын шинэ орд зохиож сэрүүхэн хонодог болов.",
            side: "right",
            box: { x: 64, y: 11, w: 21, h: 34 },
          },
        ],
      },
      {
        id: "spread-26-27",
        label: "26–27",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-26-27.jpg",
        isSpread: true,
        blocks: [],
      },
      {
        id: "spread-28-29",
        label: "28–29",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-28-29.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s28-left",
            text: "おとうさんとおかあさんは、ウエズレーが\nかわったことに気がついた。\n「あんなにしあわせそうな顔、はじめてみたわ」\nおかあさんは、そういった。\nウエズレーは、おとうさんとおかあさんを、\nウエズランディアにしょうたいした。\n「この植物は、なんていう名前なんだい？」\nおとうさんがきいた。\n「ぼくは、サルーシュってよんでるんだ」\n風にそよぐ、はっぱの音からとった名前だ。\nウエズレーは、服にもゲームにも食べものにも、\nなにからなにまで、あたらしい名前をつけた。\nそして、とうとう、「ウエズレー語」が\nできあがった。",
            spokenText:
              "おとうさんと おかあさんは、ウエズレーが かわったことに きがついた。あんなに しあわせそうな かお、はじめて みたわ。おかあさんは、そういった。ウエズレーは、おとうさんと おかあさんを、ウエズランディアに しょうたいした。この しょくぶつは、なんていう なまえ なんだい？ おとうさんが きいた。ぼくは、サルーシュ って よんでるんだ。かぜに そよぐ、はっぱの おとから とった なまえだ。ウエズレーは、ふくにも ゲームにも たべものにも、なにからなにまで、あたらしい なまえを つけた。そして、とうとう、ウエズレーご が できあがった。",
            mn: "Аав ээж хоёр Уэзли өөрчлөгдсөнийг анзаарч, ээж нь «Ийм жаргалтай царайг нь анх удаа харж байна» гэлээ. Уэзли аав ээжээ Уэзландиад урьж, ургамлаа салхинд сэрчигнэх навчны чимээнээс санаа аван «Сарүш» гэж нэрлэснээ хэлэв. Ингээд бүх зүйлд шинэ нэр өгч, эцэст нь «Уэзли хэл» бүтээгдлээ.",
            side: "left",
            box: { x: 4, y: 7, w: 22, h: 48 },
          },
        ],
      },
      {
        id: "spread-30-31",
        label: "30–31",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-30-31.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s30-left-1",
            text: "自由研究のしあげに、ウエズレーは、\nウエズランディアの歴史を、ウエズレー語で書いた。\n八十個の文字も、ぜんぶ、じぶんでつくったものだ。\nインクは、たねからとった油に、ススをまぜてつくった。",
            spokenText:
              "じゆうけんきゅうの しあげに、ウエズレーは、ウエズランディアの れきしを、ウエズレーごで かいた。はちじゅっこの もじも、ぜんぶ、じぶんで つくった ものだ。インクは、たねから とった あぶらに、ススを まぜて つくった。",
            mn: "Чөлөөт судалгаагаа дуусгахдаа Уэзли Уэзландиагийн түүхийг өөрөө зохиосон 80 үсэгтэй Уэзли хэлээр, үрийн тосыг хөөтэй хольсон бэхээр бичлээ.",
            side: "left",
            box: { x: 5, y: 12, w: 24, h: 17 },
          },
          {
            id: "w-s30-left-2",
            text: "九月になって、学校がはじまった。",
            spokenText: "くがつに なって、がっこうが はじまった。",
            mn: "Есдүгээр сар болж, сургууль эхэллээ.",
            side: "left",
            box: { x: 5, y: 31, w: 17, h: 6 },
          },
        ],
      },
      {
        id: "spread-32-33",
        label: "32–33",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/weslandia/spread-32-33.jpg",
        isSpread: true,
        blocks: [
          {
            id: "w-s32-right",
            text: "ウエズレーは、もう、ひとりぼっちじゃなかった。",
            spokenText: "ウエズレーは、もう、ひとりぼっち じゃなかった。",
            mn: "Уэзли дахиж хэзээ ч ганцаардахааргүй болжээ.",
            side: "right",
            box: { x: 63, y: 42, w: 21, h: 8 },
          },
        ],
      },
    ],
  },
  {
    id: "chameleon-kakigori",
    title: "カメレオンのかきごおりや",
    titleMn: "Хамелеоны мөсөн зайрмагийн мухлаг",
    author: "谷口智則",
    descriptionMn:
      "Дэлхий даяар аялж, өнгө өнгийн шидэт сироптой мөсөн зайрмагаар амьтдыг баярлуулдаг хамелеоны дулаахан үлгэр.",
    language: "ja-JP",
    coverImage: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/cover.jpg",
    accentColor: "#16a34a",
    pages: [
      {
        id: "cover",
        label: "表紙",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/cover.jpg",
        isSpread: false,
        blocks: [
          {
            id: "ck-cover-title",
            text: "カメレオンの\nかきごおりや",
            spokenText: "カメレオンの かきごおりや",
            mn: "Хамелеоны мөсөн зайрмагийн мухлаг",
            side: "cover",
            box: { x: 10, y: 3, w: 76, h: 19 },
          },
          {
            id: "ck-cover-author",
            text: "谷口智則",
            spokenText: "たにぐち とものり",
            mn: "Зохиолч, зураач: Танигүчи Томонори",
            side: "cover",
            box: { x: 64, y: 21, w: 16, h: 5 },
          },
        ],
      },
      {
        id: "page-01",
        label: "扉",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/page-01.jpg",
        isSpread: false,
        blocks: [
          {
            id: "ck-p01-title",
            text: "カメレオンの\nかきごおりや\n谷口智則",
            spokenText: "カメレオンの かきごおりや。たにぐち とものり",
            mn: "Хамелеоны мөсөн зайрмагийн мухлаг — Танигүчи Томонори",
            side: "center",
            box: { x: 9, y: 5, w: 74, h: 24 },
          },
        ],
      },
      {
        id: "spread-02-03",
        label: "2–3",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-02-03.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s02-left",
            text: "ぼくは　たびする　かきごおりや。\nうちのじまんは　せかいじゅうで　あつめた　いろとりどりの　シロップさ。",
            spokenText:
              "ぼくは たびする かきごおりや。うちの じまんは せかいじゅうで あつめた いろとりどりの シロップさ。",
            mn: "Би аялж явдаг мөсөн зайрмаг зардаг хамелеон. Манай бахархал бол дэлхий даяар цуглуулсан олон өнгийн сиропууд юм даа.",
            side: "left",
            box: { x: 6, y: 10, w: 43, h: 10 },
          },
        ],
      },
      {
        id: "spread-04-05",
        label: "4–5",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-04-05.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s04-left",
            text: "「いらっしゃい　サルくん。どうしたんだい？\nげんきないね」\n「そうなんだ。ちょっと　おちこんでて…」",
            spokenText:
              "いらっしゃい サルくん。どうしたんだい？ げんき ないね。そうなんだ。ちょっと おちこんでて。",
            mn: "«Тавтай морил, Сармагчин минь. Юу болсон бэ? Нэг л унжуу харагдах юм» — «Тийм ээ. Жаахан сэтгэлээр унаад…»",
            side: "left",
            box: { x: 14, y: 7, w: 28, h: 13 },
          },
          {
            id: "ck-s04-right",
            text: "「それなら　この　きいろいかきごおり！\nレモンにバナナ、はちみつを　つかった　“たいようかきごおり”を\nめしあがれ」",
            spokenText:
              "それなら この きいろい かきごおり！ レモンに バナナ、はちみつを つかった たいよう かきごおり を めしあがれ。",
            mn: "«Тэгвэл энэ шар мөсөн зайрмагийг! Нимбэг, гадил, зөгийн балаар хийсэн “Нарны мөсөн зайрмаг”-ийг зооглоорой»",
            side: "right",
            box: { x: 52, y: 10, w: 38, h: 14 },
          },
        ],
      },
      {
        id: "spread-06-07",
        label: "6–7",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-06-07.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s06-left",
            text: "さばくの　たいようを　たっぷり　あびて\nぼくの　からだも　きいろに　なる。",
            spokenText:
              "さばくの たいようを たっぷり あびて、ぼくの からだも きいろに なる。",
            mn: "Цөлийн наранд хангалттай ээгээд миний бие ч шар өнгөтэй боллоо.",
            side: "left",
            box: { x: 12, y: 8, w: 27, h: 9 },
          },
          {
            id: "ck-s06-right",
            text: "「うわー！　なんか　げんきに　なった」",
            spokenText: "うわー！ なんか げんきに なった。",
            mn: "«Хөөх! Нэг л сэргээд ирлээ шүү!»",
            side: "right",
            box: { x: 60, y: 8, w: 24, h: 6 },
          },
        ],
      },
      {
        id: "spread-08-09",
        label: "8–9",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-08-09.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s08-left",
            text: "「いらっしゃい　シロクマくん。どうしたんだい？\nかおが　まっかじゃないか」\n「あつくて　なつばて　しちゃって。\nうみに　とびこんで　みずあびしたい　きぶんさ」",
            spokenText:
              "いらっしゃい シロクマくん。どうしたんだい？ かおが まっか じゃないか。あつくて なつばて しちゃって。うみに とびこんで みずあび したい きぶんさ。",
            mn: "«Тавтай морил, Цагаан баавгай минь. Юу болов? Царай чинь улайчихсан байна шүү дээ» — «Халууцаад ядарч орхилоо. Далай руу үсэрч ороод сэрүүцмээр санагдаж байна»",
            side: "left",
            box: { x: 13, y: 15, w: 32, h: 17 },
          },
          {
            id: "ck-s08-right",
            text: "「それなら　この　あおいかきごおり！\nあまいソーダと　うみのしおを　つかった\n“うみかぜかきごおり”を\nめしあがれ」",
            spokenText:
              "それなら この あおい かきごおり！ あまい ソーダと うみの しおを つかった うみかぜ かきごおり を めしあがれ。",
            mn: "«Тэгвэл энэ цэнхэр мөсөн зайрмагийг! Амтат сода, далайн давсаар хийсэн “Далайн салхи мөсөн зайрмаг”-ийг зооглоорой»",
            side: "right",
            box: { x: 52, y: 16, w: 26, h: 17 },
          },
        ],
      },
      {
        id: "spread-10-11",
        label: "10–11",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-10-11.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s10-left",
            text: "みなみのしまの　そらのした　うみのかぜを　たっぷりあびて\nぼくの　からだも　あおく　なる。",
            spokenText:
              "みなみの しまの そらの した、うみの かぜを たっぷり あびて、ぼくの からだも あおく なる。",
            mn: "Өмнөдийн арлын тэнгэр доор далайн салхинд хангалттай сэрүүцээд миний бие ч цэнхэр өнгөтэй боллоо.",
            side: "left",
            box: { x: 7, y: 80, w: 36, h: 11 },
          },
          {
            id: "ck-s10-right",
            text: "「うわー！　ほんとうに　うみに　いったみたいだ」",
            spokenText: "うわー！ ほんとうに うみに いったみたいだ。",
            mn: "«Хөөх! Үнэхээр далайд оччихсон юм шиг л байна!»",
            side: "right",
            box: { x: 50, y: 73, w: 32, h: 6 },
          },
        ],
      },
      {
        id: "spread-12-13",
        label: "12–13",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-12-13.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s12-left",
            text: "「いらっしゃい　コアラさん。\nどうしたんだい？　めが　はれてるよ」\n「ここすうじつ　ねむれなくって…」",
            spokenText:
              "いらっしゃい コアラさん。どうしたんだい？ めが はれてるよ。ここ すうじつ ねむれなくって。",
            mn: "«Тавтай морил, Коала минь. Юу болов? Нүд чинь хавдчихсан байна» — «Сүүлийн хэдэн хоног нойр хүрэхгүй…»",
            side: "left",
            box: { x: 15, y: 8, w: 26, h: 13 },
          },
          {
            id: "ck-s12-right",
            text: "「それなら　この　むらさきのかきごおり！\nぶどうと　ブルーベリーを　つかった“よあけかきごおり”を　めしあがれ」",
            spokenText:
              "それなら この むらさきの かきごおり！ ぶどうと ブルーベリーを つかった よあけ かきごおり を めしあがれ。",
            mn: "«Тэгвэл энэ нил ягаан мөсөн зайрмагийг! Усан үзэм, нэрсээр хийсэн “Үүрийн гэгээ мөсөн зайрмаг”-ийг зооглоорой»",
            side: "right",
            box: { x: 52, y: 10, w: 43, h: 10 },
          },
        ],
      },
      {
        id: "spread-14-15",
        label: "14–15",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-14-15.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s14-left",
            text: "はるのひの　よあけの　くうきに　つつまれて\nぼくの　からだも　むらさきに　なる。",
            spokenText:
              "はるの ひの よあけの くうきに つつまれて、ぼくの からだも むらさきに なる。",
            mn: "Хаврын үүрийн агаарт бүрхэгдээд миний бие ч нил ягаан өнгөтэй боллоо.",
            side: "left",
            box: { x: 6, y: 8, w: 28, h: 9 },
          },
          {
            id: "ck-s14-right",
            text: "「ぐーぐーぐー」",
            spokenText: "ぐーぐーぐー",
            mn: "«Хурр-хурр-хурр…» (бөх гэгч нь унтлаа)",
            side: "right",
            box: { x: 74, y: 49, w: 12, h: 6 },
          },
        ],
      },
      {
        id: "spread-16-17",
        label: "16–17",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-16-17.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s16-left",
            text: "「しょくよくがない　ウサギさんには\nいちごと　りんごを　つかった\n“ゆうやけかきごおり”」\nあきのおやまの　ゆうやけに　そまって\nぼくのからだも　あかく　なる。",
            spokenText:
              "しょくよくが ない ウサギさんには、いちごと りんごを つかった ゆうやけ かきごおり。あきの おやまの ゆうやけに そまって、ぼくの からだも あかく なる。",
            mn: "«Хоолны дуршилгүй болсон Туулайд гүзээлзгэнэ, алимаар хийсэн “Үдшийн туяа мөсөн зайрмаг”». Намрын уулын үдшийн туяанд будагдаад миний бие ч улаан өнгөтэй боллоо.",
            side: "left",
            box: { x: 24, y: 54, w: 24, h: 20 },
          },
          {
            id: "ck-s16-right",
            text: "「たべすぎた　ライオンくんには\nメロンと　ライムと　ミントを　つかった\n“しんりんかきごおり”」\nジャングルのもりの　こもれびを　あびて\nぼくのからだも　みどりに　なる。",
            spokenText:
              "たべすぎた ライオンくんには、メロンと ライムと ミントを つかった しんりん かきごおり。ジャングルの もりの こもれびを あびて、ぼくの からだも みどりに なる。",
            mn: "«Хэтрүүлж идсэн Арсланд амтат гуа, лайм, гаагаар хийсэн “Ойн мөсөн зайрмаг”». Ширэнгэн ойн навчсын завсраар тусах наранд ээгээд миний бие ч ногоон өнгөтэй боллоо.",
            side: "right",
            box: { x: 55, y: 54, w: 27, h: 20 },
          },
        ],
      },
      {
        id: "spread-18-19",
        label: "18–19",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-18-19.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s18-left",
            text: "いろんないろに　であうたび\nぼくのからだも　いろんないろに　なる。\n\nだけど　くらいよる　ぼくは　まっくろに　なって　おもうんだ。\n「おつきさま。ぼくって　いったい　なにいろなんだい？」",
            spokenText:
              "いろんな いろに であうたび、ぼくの からだも いろんな いろに なる。だけど くらい よる、ぼくは まっくろに なって おもうんだ。おつきさま、ぼくって いったい なにいろ なんだい？",
            mn: "Олон өнгөтэй учрах бүрд миний бие ч олон өнгөтэй болдог. Гэвч харанхуй шөнө би тас хар болчихоод «Сар минь, би ер нь яг ямар өнгөтэй юм бэ?» гэж боддог.",
            side: "left",
            box: { x: 10, y: 7, w: 39, h: 22 },
          },
        ],
      },
      {
        id: "spread-20-21",
        label: "20–21",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-20-21.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s20-left",
            text: "さむいふゆが　きたら　おみせは　しばらく　おやすみ。\nだけど　ふゆのあいだは　こおりを　たくさん　あつめなきゃ。\nゆきのなか　ぼくのからだも　まっしろになる。",
            spokenText:
              "さむい ふゆが きたら、おみせは しばらく おやすみ。だけど ふゆの あいだは、こおりを たくさん あつめなきゃ。ゆきの なか、ぼくの からだも まっしろに なる。",
            mn: "Хүйтэн өвөл ирэхээр мухлаг маань хэсэгтээ амарна. Гэхдээ өвлийн турш их мөс цуглуулах ёстой. Цасан дунд миний бие ч цав цагаан боллоо.",
            side: "left",
            box: { x: 6, y: 6, w: 40, h: 16 },
          },
        ],
      },
      {
        id: "spread-22-23",
        label: "22–23",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-22-23.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s22-left",
            text: "きたの　きたの　さむいくに。\nこおりは　なるべく　とうめいなものを　さがさなきゃ。\n\nそして　ぼくも　とうめいになる。",
            spokenText:
              "きたの きたの さむい くに。こおりは なるべく とうめいな ものを さがさなきゃ。そして ぼくも とうめいに なる。",
            mn: "Алс хойд зүгийн хүйтэн орон. Аль болох тунгалаг мөс олох хэрэгтэй. Тэгээд би ч бас тунгалаг боллоо.",
            side: "left",
            box: { x: 6, y: 5, w: 35, h: 17 },
          },
        ],
      },
      {
        id: "spread-24-25",
        label: "24–25",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-24-25.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s24-left",
            text: "こおりくん。きみは　いったい　なにいろなんだい？\nきみの　まねをしていると\nぼくも　きえて　なくなりそうだよ。",
            spokenText:
              "こおりくん。きみは いったい なにいろ なんだい？ きみの まねを していると、ぼくも きえて なくなりそうだよ。",
            mn: "Мөс минь, чи ер нь яг ямар өнгөтэй юм бэ? Чамайг дуурайгаад байхаар би ч бас алга болчих юм шиг санагдаад байна.",
            side: "left",
            box: { x: 15, y: 20, w: 30, h: 14 },
          },
          {
            id: "ck-s24-right",
            text: "そのとき…",
            spokenText: "そのとき",
            mn: "Яг тэр мөчид…",
            side: "right",
            box: { x: 69, y: 60, w: 12, h: 7 },
          },
        ],
      },
      {
        id: "spread-26-27",
        label: "26–27",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-26-27.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s26-left",
            text: "そらに　おおきな　にじが　かかって\nぼくのからだは　にじいろに。\n\nこおりくんも　にじいろに。",
            spokenText:
              "そらに おおきな にじが かかって、ぼくの からだは にじいろに。こおりくんも にじいろに。",
            mn: "Тэнгэрт том солонго татаж, миний бие солонгын өнгөтэй боллоо. Мөс ч бас солонгын өнгөтэй боллоо.",
            side: "left",
            box: { x: 10, y: 12, w: 26, h: 18 },
          },
        ],
      },
      {
        id: "spread-28-29",
        label: "28–29",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-28-29.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s28-left",
            text: "こおりくん。きみも　ぼくと　おんなじだ。\nみんなの　いろを　あつめて、\nぼくたちは　なにいろにでも　なれる。",
            spokenText:
              "こおりくん。きみも ぼくと おんなじだ。みんなの いろを あつめて、ぼくたちは なにいろにでも なれる。",
            mn: "Мөс минь, чи ч бас надтай адилхан юм байна. Бүх хүний өнгийг цуглуулаад бид ямар ч өнгөтэй болж чадна.",
            side: "left",
            box: { x: 6, y: 6, w: 26, h: 15 },
          },
        ],
      },
      {
        id: "spread-30-31",
        label: "30–31",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/spread-30-31.jpg",
        isSpread: true,
        blocks: [
          {
            id: "ck-s30-right",
            text: "ぼくは　たびする　かきごおりや\nもしも　じぶんに　じしんを　なくしたら…",
            spokenText:
              "ぼくは たびする かきごおりや。もしも じぶんに じしんを なくしたら。",
            mn: "Би аялж явдаг мөсөн зайрмаг зардаг хамелеон. Хэрвээ чи өөртөө итгэх итгэлээ алдвал…",
            side: "right",
            box: { x: 69, y: 7, w: 26, h: 11 },
          },
        ],
      },
      {
        id: "page-32",
        label: "32",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/chameleon-kakigori/page-32.jpg",
        isSpread: false,
        blocks: [
          {
            id: "ck-p32-1",
            text: "この“にじいろかきごおり”を　めしあがれ。\nきみを　どこへでも　つれていってあげる。",
            spokenText:
              "この にじいろ かきごおり を めしあがれ。きみを どこへでも つれていってあげる。",
            mn: "Энэ “Солонгын мөсөн зайрмаг”-ийг зооглоорой. Чамайг хаашаа ч хамаагүй аваад явж өгье.",
            side: "center",
            box: { x: 24, y: 9, w: 56, h: 11 },
          },
        ],
      },
    ],
  },
  {
    id: "nawatobi-ninja",
    title: "なわとびにんじゃ",
    titleMn: "Дээс үсэрдэг нинжа",
    author: "杉原やす",
    descriptionMn:
      "Дээс үсрэхдээ гарамгай нинжа Тобимарү болон түүний хамтрагч азарган тахиа Гинжи нар өрсөлдөгч Кагэторатай хөгжилтэйгөөр өрсөлдөх түүх.",
    language: "ja-JP",
    coverImage: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/cover.jpg",
    accentColor: "#1d4ed8",
    pages: [
      {
        id: "cover",
        label: "表紙",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/cover.jpg",
        isSpread: false,
        blocks: [
          {
            id: "nn-cover-title",
            text: "なわとびにんじゃ",
            spokenText: "なわとび にんじゃ",
            mn: "Дээс үсэрдэг нинжа",
            side: "cover",
            box: { x: 4, y: 4, w: 88, h: 16 },
          },
          {
            id: "nn-cover-author",
            text: "杉原やす",
            spokenText: "すぎはら やす",
            mn: "Зохиолч, зураач: Сүгихара Ясү",
            side: "cover",
            box: { x: 74, y: 17, w: 16, h: 6 },
          },
        ],
      },
      {
        id: "page-01",
        label: "扉",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/page-01.jpg",
        isSpread: false,
        blocks: [
          {
            id: "nn-p01-title",
            text: "なわとびにんじゃ\n杉原やす",
            spokenText: "なわとび にんじゃ。すぎはら やす",
            mn: "Дээс үсэрдэг нинжа — Сүгихара Ясү",
            side: "center",
            box: { x: 12, y: 11, w: 74, h: 17 },
          },
        ],
      },
      {
        id: "spread-02-03",
        label: "2–3",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-02-03.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s02-left",
            text: "なわとびにんじゃの　とびまるは、なわとびが　だいすき。\nあさから　ばんまで　にわとりの　ぎんじと\nぴょん　ぴょん　ぴょーん。\n「いくぞ　ぎんじ！」\n「コケー」",
            spokenText:
              "なわとび にんじゃの とびまるは、なわとびが だいすき。あさから ばんまで にわとりの ぎんじと ぴょん ぴょん ぴょーん。いくぞ ぎんじ！ コケー。",
            mn: "Дээс үсэрдэг нинжа Тобимарү дээс үсрэхдээ маш дуртай. Өглөөнөөс орой хүртэл азарган тахиа Гинжитэйгээ хамт үсрэнэ. «Хөдлөе, Гинжи!» — «Кокээ!»",
            side: "left",
            box: { x: 7, y: 12, w: 38, h: 25 },
          },
        ],
      },
      {
        id: "spread-04-05",
        label: "4–5",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-04-05.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s04-left",
            text: "あいぼうの　ぎんじは、とっても　しっかりもの。\nなわとびに　むちゅうで　ついつい　ごはんを　たべわすれる\nとびまるは、ぎんじに　おこられっぱなしである。\n「ぎんじ、じかんに　なったら　おしえてくれるかの」\n「コケー」\nひるめしの　あとも　もちろん　なわとび。\nと、そのとき！",
            spokenText:
              "あいぼうの ぎんじは、とっても しっかりもの。なわとびに むちゅうで ついつい ごはんを たべわすれる とびまるは、ぎんじに おこられっぱなし である。ぎんじ、じかんに なったら おしえてくれるかの。コケー。ひるめしの あとも もちろん なわとび。と、そのとき！",
            mn: "Хамтрагч Гинжи нь маш нямбай. Дээсэндээ улайраад хоолоо идэхээ мартчихдаг Тобимарүг Гинжи дандаа загнадаг. «Гинжи, цаг болохоор хэлээрэй» — «Кокээ!» Өдрийн хоолны дараа ч мэдээж дээс үсэрнэ. Гэтэл яг тэр үед!",
            side: "left",
            box: { x: 5, y: 6, w: 39, h: 31 },
          },
          {
            id: "nn-s04-right",
            text: "「やいやい、おまえが　とびまるじゃな！」\nしげみから　なぞの　にんじゃが　あらわれた。\n「はて、おぬしは　だれじゃ？」\n「おれさまは　かげとら。\nおまえ、なわとびにんじゃと　いうらしいの。\nひひひ　おもしろい。おれさまと　しょうぶじゃ！」",
            spokenText:
              "やいやい、おまえが とびまる じゃな！ しげみから なぞの にんじゃが あらわれた。はて、おぬしは だれじゃ？ おれさまは かげとら。おまえ、なわとび にんじゃ と いうらしいの。ひひひ、おもしろい。おれさまと しょうぶじゃ！",
            mn: "«Хөөе, чи Тобимарү мөн үү!» гээд бутнаас нууцлаг нинжа гарч ирэв. «Чи хэн бэ?» — «Би бол Кагэтора. Чамайг дээс үсэрдэг нинжа гэдэг гэл үү? Хиххи, сонирхолтой юм. Надтай тулалдъя!»",
            side: "right",
            box: { x: 57, y: 62, w: 39, h: 32 },
          },
        ],
      },
      {
        id: "spread-06-07",
        label: "6–7",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-06-07.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s06-left",
            text: "「それっ　かげとら　かみひこうき！\nひひひ　よけられるものなら　よけてみろ〜」",
            spokenText:
              "それっ、かげとら かみひこうき！ ひひひ、よけられるものなら よけてみろー。",
            mn: "«Май, Кагэторагийн цаасан онгоц! Хиххи, бултаж чадах бол бултаад үзээрэй!»",
            side: "left",
            box: { x: 13, y: 7, w: 33, h: 12 },
          },
        ],
      },
      {
        id: "spread-08-09",
        label: "8–9",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-08-09.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s08-left",
            text: "忍法綾跳之術\nにんぽう　あやとびの　じゅつ",
            spokenText: "にんぽう、あやとびの じゅつ！",
            mn: "Нинжагийн эрдэм: Зөрүүлж үсрэх урлаг!",
            side: "left",
            box: { x: 5, y: 31, w: 42, h: 20 },
          },
          {
            id: "nn-s08-right",
            text: "「ものすごく　はやく　あやとびをして、かぜを　おこすのだ〜」\n「ああっ　おれさまの　かみひこうき、どこへ　いくー」",
            spokenText:
              "ものすごく はやく あやとびを して、かぜを おこすのだー。ああっ、おれさまの かみひこうき、どこへ いくー。",
            mn: "«Маш хурдан зөрүүлж үсрээд салхи үүсгэнэ дээ!» — «Өө, миний цаасан онгоцнууд хаашаа нисчихэв ээ!»",
            side: "right",
            box: { x: 54, y: 6, w: 42, h: 12 },
          },
        ],
      },
      {
        id: "spread-10-11",
        label: "10–11",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-10-11.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s10-left",
            text: "「これなら　どうじゃ。それっ　かげとら　みずふうせん！\nうまく　とらないと　われちゃうぞ〜い」",
            spokenText:
              "これなら どうじゃ。それっ、かげとら みずふうせん！ うまく とらないと われちゃうぞーい。",
            mn: "«Тэгвэл энэ ямар байна? Май, Кагэторагийн усан бөмбөлөг! Эвтэйхэн барихгүй бол хагарчихна шүү!»",
            side: "left",
            box: { x: 9, y: 16, w: 38, h: 12 },
          },
        ],
      },
      {
        id: "spread-12-13",
        label: "12–13",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-12-13.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s12-left",
            text: "忍法石鋏紙跳之術\nにんぽう　ぐーちょきぱーとびの　じゅつ",
            spokenText: "にんぽう、ぐー ちょき ぱー とびの じゅつ！",
            mn: "Нинжагийн эрдэм: Чулуу-хайч-даавуу үсрэлтийн урлаг!",
            side: "left",
            box: { x: 5, y: 26, w: 42, h: 29 },
          },
          {
            id: "nn-s12-right",
            text: "「リズムが　だいじなのだ〜」\n「ああっ　みずふうせん、われちゃった・・・」",
            spokenText:
              "リズムが だいじなのだー。ぐー、ちょき、ぱあー。ああっ、みずふうせん、われちゃった。",
            mn: "«Хэмнэл хамгийн чухал шүү дээ!» (Чулуу, хайч, даавуу!) — «Өө, усан бөмбөлөг хагарчихлаа…»",
            side: "right",
            box: { x: 52, y: 6, w: 34, h: 13 },
          },
        ],
      },
      {
        id: "spread-14-15",
        label: "14–15",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-14-15.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s14-left",
            text: "「こうなったら　おくのてじゃ」\nそういうと、かげとらたちは　ぐるりと　とびまるを　とりかこんだ。",
            spokenText:
              "こうなったら おくのて じゃ。そう いうと、かげとらたちは ぐるりと とびまるを とりかこんだ。",
            mn: "«Иймдээ тулсан бол нууц мэхээ гаргая!» гээд Кагэтора болон нөхөд нь Тобимарүг тойрон бүслэв.",
            side: "left",
            box: { x: 4, y: 9, w: 43, h: 13 },
          },
          {
            id: "nn-s14-right",
            text: "「ひひひ\nこの　かげとらふろしきで\nメロメロに　してやる。\nそれっ　かかれ！」",
            spokenText:
              "ひひひ、この かげとら ふろしき で メロメロに してやる。それっ、かかれ！",
            mn: "«Хиххи, энэ Кагэторагийн алчуураар чамайг буулгаж авна даа. За, дайраарай!»",
            side: "right",
            box: { x: 76, y: 54, w: 20, h: 18 },
          },
        ],
      },
      {
        id: "spread-16-17",
        label: "16–17",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-16-17.jpg",
        isSpread: false,
        blocks: [
          {
            id: "nn-s16-top",
            text: "忍法一十百千万跳之術\nにんぽう　いち・じゅう・ひゃく・せん・まんとびの　じゅつ",
            spokenText: "にんぽう、いち、じゅう、ひゃく、せん、まんとびの じゅつ！",
            mn: "Нинжагийн эрдэм: Нэг, арав, зуу, мянга, түмэн үсрэлтийн урлаг!",
            side: "center",
            box: { x: 3, y: 2, w: 94, h: 11 },
          },
          {
            id: "nn-s16-bottom",
            text: "「なわとびなら\nそらを　とぶことだって　できるのだ〜」\n「そんな　ばかな――！」",
            spokenText:
              "なわとび なら、そらを とぶことだって できるのだー。そんな ばかなー！",
            mn: "«Дээс үсэрч байхад тэнгэрээр нисэж ч болдог юм даа!» — «Тийм юм гэж юу байдаг юм бэ!»",
            side: "center",
            box: { x: 49, y: 74, w: 46, h: 10 },
          },
        ],
      },
      {
        id: "spread-18-19",
        label: "18–19",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-18-19.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s18-left",
            text: "「ちくしょう、にげるな　とびまる！」\n「おら、なわとびで　いそがしいんじゃ〜」",
            spokenText:
              "ちくしょう、にげるな とびまる！ おら、なわとびで いそがしいんじゃー。",
            mn: "«Чөтгөр ав, бүү зугтаа Тобимарү!» — «Би дээс үсрэх завгүй ажилтай байна аа!»",
            side: "left",
            box: { x: 7, y: 12, w: 28, h: 13 },
          },
          {
            id: "nn-s18-right",
            text: "「まだ　しょうぶは　おわっとらんぞ！\nその　へなちょこ　なわとびで、\nせいせいどうどう　おれさまに　むかってこぬか！」\n「・・・・へなちょこ？」",
            spokenText:
              "まだ しょうぶは おわっとらんぞ！ その へなちょこ なわとび で、せいせいどうどう おれさまに むかってこぬか！ へなちょこ？",
            mn: "«Тулаан хараахан дуусаагүй байна! Тэр шалчгар дээсээрээ надтай шударгаар тулалдаач!» — «…Шалчгар гэнэ ээ?»",
            side: "right",
            box: { x: 57, y: 10, w: 36, h: 21 },
          },
        ],
      },
      {
        id: "spread-20-21",
        label: "20–21",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-20-21.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s20-left",
            text: "「そうじゃろう？\nくやしかったら　おれさまを　たおしてみろ」",
            spokenText: "そうじゃろう？ くやしかったら おれさまを たおしてみろ。",
            mn: "«Тийм биз дээ? Уур чинь хүрвэл намайг ялаад үз!»",
            side: "left",
            box: { x: 4, y: 31, w: 30, h: 12 },
          },
          {
            id: "nn-s20-right-1",
            text: "「なわとびを　ばかに　しよったな・・・。\nふう、ならば　みせてやろう。\nなわとびの　おそろしさを　おもいしるのじゃ」",
            spokenText:
              "なわとびを ばかに しよったな。ふう、ならば みせてやろう。なわとびの おそろしさを おもいしるのじゃ。",
            mn: "«Дээс үсрэхийг доромжиллоо доо… За тэгвэл үзүүлээд өгье. Дээсний сүр хүчийг мэдрэх болно доо!»",
            side: "right",
            box: { x: 58, y: 7, w: 34, h: 16 },
          },
          {
            id: "nn-s20-right-2",
            text: "とびまるの　ふところから\nいっぽんの　なわが　うねうねと　はいでてきた。",
            spokenText:
              "とびまるの ふところから、いっぽんの なわが うねうねと はいでてきた。",
            mn: "Тобимарүгийн өврөөс нэгэн урт дээс мушгиран гарч ирлээ.",
            side: "right",
            box: { x: 57, y: 84, w: 36, h: 11 },
          },
        ],
      },
      {
        id: "spread-22-23",
        label: "22–23",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-22-23.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s22-top",
            text: "忍法大縄跳之術\nにんぽう　おおなわとびの　じゅつ",
            spokenText: "にんぽう、おおなわとびの じゅつ！",
            mn: "Нинжагийн эрдэм: Том дээс үсрэлтийн урлаг!",
            side: "left",
            box: { x: 3, y: 2, w: 91, h: 14 },
          },
          {
            id: "nn-s22-mid",
            text: "か〜げと〜らさ〜ん　お〜はいんなさ〜い\nコケー　コケー",
            spokenText: "かーげとーらさーん、おーはいんなさーい。コケー、コケー。",
            mn: "«Кагэтора гуай, ороод ирээрэй!» — «Кокээ, кокээ!»",
            side: "right",
            box: { x: 22, y: 18, w: 69, h: 22 },
          },
          {
            id: "nn-s22-bottom",
            text: "かげとらの　からだが　じりじりと　おおなわに　ひきよせられていく。\n「いやじゃ　いやじゃ、はいりたくない。はいってなるものか――！」",
            spokenText:
              "かげとらの からだが じりじりと おおなわに ひきよせられていく。いやじゃ いやじゃ、はいりたくない。はいって なるものかー！",
            mn: "Кагэторагийн бие аажмаар том дээс рүү татагдан орж байлаа. «Үгүй ээ үгүй, ормооргүй байна! Орохгүй шүү!»",
            side: "right",
            box: { x: 51, y: 85, w: 46, h: 12 },
          },
        ],
      },
      {
        id: "spread-24-25",
        label: "24–25",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-24-25.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s24-left",
            text: "はい　ぴょーん　ぴょん♪\nはい　ぴょん　ぴょん　ぴょーん♪",
            spokenText: "はい、ぴょーん ぴょん。はい、ぴょん ぴょん ぴょーん。",
            mn: "За, үсрээрэй, үсрээрэй♪ Нэг, хоёр, гурав♪",
            side: "left",
            box: { x: 20, y: 9, w: 25, h: 10 },
          },
          {
            id: "nn-s24-right",
            text: "かげとらたちは　おおなわとびの　じゅつに\nあっさりと　はまってしまった！",
            spokenText:
              "かげとらたちは おおなわとびの じゅつに あっさりと はまってしまった！",
            mn: "Кагэтора болон түүний нөхөд том дээсний эрдэмд дорхноо автчихлаа!",
            side: "right",
            box: { x: 64, y: 19, w: 30, h: 11 },
          },
        ],
      },
      {
        id: "spread-26-27",
        label: "26–27",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-26-27.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s26-top",
            text: "もっと　はやく　なわを　まわして\nぴょーん　ぴょん♪　はい　ぴょん　ぴょん　ぴょーん♪",
            spokenText:
              "もっと はやく なわを まわして、ぴょーん ぴょん。はい、ぴょん ぴょん ぴょーん。",
            mn: "Дээсээ бүр хурдан эргүүлээд үсрээрэй♪ Нэг, хоёр, гурав♪",
            side: "right",
            box: { x: 52, y: 6, w: 39, h: 11 },
          },
          {
            id: "nn-s26-right",
            text: "「うまいぞ　かげとらどの。\nよっ！　そのちょうし」\n「こんなもの、\nちょちょいの　ちょいよっ・・・」",
            spokenText:
              "うまいぞ かげとらどの。よっ、そのちょうし！ こんなもの、ちょちょいの ちょいよっ。",
            mn: "«Сайн байна шүү, Кагэтора ноёнтоон! Яг ингээд!» — «Иймхэн юмыг бол амархан хийнэ ээ…»",
            side: "right",
            box: { x: 74, y: 26, w: 24, h: 20 },
          },
        ],
      },
      {
        id: "spread-28-29",
        label: "28–29",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-28-29.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s28-left",
            text: "もっともっと　はやく　なわを　まわして\nぴょーん　ぴょん♪\nはい　ぴょん　ぴょん　ぴょーん♪",
            spokenText:
              "もっと もっと はやく なわを まわして、ぴょーん ぴょん。はい、ぴょん ぴょん ぴょーん。",
            mn: "Бүр ч илүү хурдан дээсээ эргүүлээд үсрээрэй♪",
            side: "left",
            box: { x: 18, y: 10, w: 28, h: 14 },
          },
          {
            id: "nn-s28-right-1",
            text: "うずうずした　とびまるは　とおりすがりの　くまに　なわを　わたして、\nいっしょに　ぴょーん　ぴょん♪　はい　ぴょん　ぴょん　ぴょーん♪",
            spokenText:
              "うずうずした とびまるは、とおりすがりの くまに なわを わたして、いっしょに ぴょーん ぴょん。はい、ぴょん ぴょん ぴょーん。",
            mn: "Тэсэж ядсан Тобимарү хажуугаар өнгөрч явсан баавгайд дээсээ атгуулаад өөрөө хамтдаа орж үсэрлээ♪",
            side: "right",
            box: { x: 51, y: 4, w: 46, h: 10 },
          },
          {
            id: "nn-s28-right-2",
            text: "「まだまだ　いけるか？　かげとらどの！」\n「あ、あたりまえよ・・・」というところで、\n「コケ――！」",
            spokenText:
              "まだまだ いけるか？ かげとらどの！ あ、あたりまえよ、という ところで、コケーー！",
            mn: "«Дахиад чадах уу, Кагэтора ноёнтоон?» — «М-мэдээж шүү дээ…» гэтэл «Кокэээ!» гэж дуугарав.",
            side: "right",
            box: { x: 67, y: 14, w: 29, h: 15 },
          },
          {
            id: "nn-s28-bottom",
            text: "どうやら　ばんめしの　じかんが　きたようだ。",
            spokenText: "どうやら ばんめしの じかんが きたようだ。",
            mn: "Оройн хоолны цаг болсон бололтой.",
            side: "right",
            box: { x: 58, y: 90, w: 32, h: 6 },
          },
        ],
      },
      {
        id: "spread-30-31",
        label: "30–31",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/spread-30-31.jpg",
        isSpread: true,
        blocks: [
          {
            id: "nn-s30-left",
            text: "かげとらたちは　すっかり\nくたくたの　へろへろになって　たおれこんだ。",
            spokenText:
              "かげとらたちは すっかり くたくたの へろへろに なって たおれこんだ。",
            mn: "Кагэтора болон нөхөд нь хамаг тамираа бартал ядраад газар унацгаав.",
            side: "left",
            box: { x: 10, y: 11, w: 32, h: 10 },
          },
          {
            id: "nn-s30-right",
            text: "「なわとび・・・おそるべし・・・」\n「そうじゃろ　そうじゃろ」",
            spokenText: "なわとび、おそるべし。そうじゃろ、そうじゃろ。",
            mn: "«Дээс үсрэх гэдэг… үнэхээр аймшигтай юм…» — «Тийм байгаа биз, тийм байгаа биз!»",
            side: "right",
            box: { x: 64, y: 11, w: 24, h: 11 },
          },
        ],
      },
      {
        id: "page-32",
        label: "32",
        image: "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/nawatobi-ninja/page-32.jpg",
        isSpread: false,
        blocks: [
          {
            id: "nn-p32-top",
            text: "「とびまる、おぼえていろよ！　また　あそびに　きてやるからな」\n「うむ、まっておるぞ〜」\nこうして　かげとらたちは\nやまの　むこうへ　かえっていった。",
            spokenText:
              "とびまる、おぼえていろよ！ また あそびに きてやるからな。うむ、まっておるぞー。こうして かげとらたちは やまの むこうへ かえっていった。",
            mn: "«Тобимарү, санаж яваарай! Дахиад тоглохоор ирнэ шүү!» — «За, хүлээж байя!» Ийнхүү Кагэтора нар уулын цааш буцаад явлаа.",
            side: "center",
            box: { x: 5, y: 4, w: 87, h: 21 },
          },
          {
            id: "nn-p32-bottom",
            text: "「さぁ、もうすこし\nなわとび　するかのぅ」",
            spokenText: "さぁ、もうすこし なわとび するかのう。",
            mn: "«За, дахиад жаахан дээс үсэрье дээ!»",
            side: "center",
            box: { x: 49, y: 76, w: 35, h: 10 },
          },
        ],
      },
    ],
  },
  {
    id: "bam-kero-nichiyoubi",
    title: "バムとケロの にちようび",
    titleMn: "Бам, Кэро хоёрын ням гараг",
    author: "島田ゆか",
    descriptionMn:
      "Бороотой ням гарагт гэртээ цэвэрлэгээ хийж, донат хийгээд, дээврийн хөндийгөөс ном авч унших гэсэн Бам, Кэро хоёрын хөгжилтэй адал явдал.",
    language: "ja-JP",
    coverImage:
      "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/cover.jpg",
    accentColor: "#15803d",
    pages: [
      {
        id: "cover",
        label: "表紙",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/cover.jpg",
        isSpread: false,
        blocks: [
          {
            id: "bk-cover-title",
            text: "バムとケロのにちようび",
            spokenText: "バムと ケロの にちようび",
            mn: "Бам, Кэро хоёрын ням гараг",
            side: "cover",
            box: { x: 26, y: 6, w: 53, h: 19 },
          },
          {
            id: "bk-cover-author",
            text: "島田 ゆか",
            spokenText: "しまだ ゆか",
            mn: "Зохиолч, зураач: Шимада Юка",
            side: "cover",
            box: { x: 43, y: 88, w: 17, h: 7 },
          },
        ],
      },
      {
        id: "spread-01",
        label: "2–3",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-01.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s01-right",
            text: "こんな　あめのにちようびは\nサッカーも　すなあそびも　できない",
            spokenText:
              "こんな あめの にちようびは、サッカーも すなあそびも できない。",
            mn: "Ийм бороотой ням гарагт хөлбөмбөг ч, элсэн дээр ч тоглож болохгүй нь.",
            side: "right",
            box: { x: 70, y: 86, w: 22, h: 10 },
          },
        ],
      },
      {
        id: "spread-02",
        label: "4–5",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-02.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s02-left",
            text: "きれいに　かたづいた　へやじゃなくちゃね",
            spokenText: "きれいに かたづいた へやじゃなくちゃね。",
            mn: "Цэвэрхэн эмх цэгцтэй өрөө байх ёстой шүү дээ.",
            side: "left",
            box: { x: 5, y: 5, w: 22, h: 8 },
          },
          {
            id: "bk-s02-right-1",
            text: "さて　これでよし",
            spokenText: "さて、これで よし。",
            mn: "За, ингээд боллоо.",
            side: "right",
            box: { x: 58, y: 74, w: 14, h: 8 },
          },
          {
            id: "bk-s02-right-2",
            text: "つぎは　おやつを　つくって……",
            spokenText: "つぎは おやつを つくって。",
            mn: "Дараа нь амттан хийгээд…",
            side: "right",
            box: { x: 78, y: 6, w: 18, h: 8 },
          },
          {
            id: "bk-s02-right-3",
            text: "……と　おもっていたら",
            spokenText: "と おもっていたら。",
            mn: "…гэж бодож байтал",
            side: "right",
            box: { x: 79, y: 78, w: 18, h: 10 },
          },
        ],
      },
      {
        id: "spread-03",
        label: "6–7",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-03.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s03-left",
            text: "どろんこ　びちゃびちゃの\nケロちゃんが　かえってきた",
            spokenText: "どろんこ びちゃびちゃの ケロちゃんが かえってきた。",
            mn: "Шавар шавхайнд хутгалдаж шалба норсон Кэро буцаад ороод ирлээ.",
            side: "left",
            box: { x: 25, y: 76, w: 20, h: 13 },
          },
          {
            id: "bk-s03-right-1",
            text: "せっかく",
            spokenText: "せっかく",
            mn: "Арай гэж",
            side: "right",
            box: { x: 56, y: 6, w: 12, h: 8 },
          },
          {
            id: "bk-s03-right-2",
            text: "すっかり",
            spokenText: "すっかり",
            mn: "Бүрэн дүүрэн",
            side: "right",
            box: { x: 57, y: 39, w: 12, h: 8 },
          },
          {
            id: "bk-s03-right-3",
            text: "きれいに",
            spokenText: "きれいに",
            mn: "Цэвэрхэн",
            side: "right",
            box: { x: 56, y: 69, w: 12, h: 8 },
          },
          {
            id: "bk-s03-right-4",
            text: "したのに……",
            spokenText: "したのに。",
            mn: "болгосон байтал…",
            side: "right",
            box: { x: 83, y: 69, w: 13, h: 8 },
          },
        ],
      },
      {
        id: "spread-04",
        label: "8–9",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-04.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s04-left",
            text: "とにかく　ケロちゃんも\nみみの　なかまで\nごしごし　きれいに　あらって",
            spokenText:
              "とにかく ケロちゃんも、みみの なかまで ごしごし きれいに あらって。",
            mn: "Ямар ч байсан Кэрог чихнийх нь дотор хүртэл сайн үрж цэвэрхэн угаагаад",
            side: "left",
            box: { x: 24, y: 54, w: 20, h: 16 },
          },
        ],
      },
      {
        id: "spread-05",
        label: "10–11",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-05.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s05-left-1",
            text: "なにもかも",
            spokenText: "なにもかも",
            mn: "Бүх зүйл",
            side: "left",
            box: { x: 8, y: 10, w: 13, h: 8 },
          },
          {
            id: "bk-s05-left-2",
            text: "すっきり",
            spokenText: "すっきり",
            mn: "Цэмцгэр",
            side: "left",
            box: { x: 32, y: 8, w: 11, h: 8 },
          },
          {
            id: "bk-s05-left-3",
            text: "さっぱり",
            spokenText: "さっぱり",
            mn: "Сэргэг цэвэрхэн",
            side: "left",
            box: { x: 18, y: 74, w: 13, h: 8 },
          },
          {
            id: "bk-s05-right-1",
            text: "つるっと",
            spokenText: "つるっと",
            mn: "Гялалзтал",
            side: "right",
            box: { x: 64, y: 38, w: 12, h: 8 },
          },
          {
            id: "bk-s05-right-2",
            text: "きれいになったら",
            spokenText: "きれいに なったら",
            mn: "цэвэрхэн болохоор",
            side: "right",
            box: { x: 63, y: 79, w: 16, h: 8 },
          },
          {
            id: "bk-s05-right-3",
            text: "こんどこそ",
            spokenText: "こんどこそ",
            mn: "энэ удаад л яг",
            side: "right",
            box: { x: 83, y: 33, w: 13, h: 8 },
          },
        ],
      },
      {
        id: "spread-06",
        label: "12–13",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-06.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s06-left",
            text: "おいしい　おやつを　つくろう",
            spokenText: "おいしい おやつを つくろう。",
            mn: "Амттай зууш хийцгээе!",
            side: "left",
            box: { x: 16, y: 78, w: 17, h: 8 },
          },
          {
            id: "bk-s06-right-1",
            text: "こね　こね　こねて",
            spokenText: "こね こね こねて",
            mn: "Нурж нухаад л",
            side: "right",
            box: { x: 76, y: 16, w: 12, h: 8 },
          },
          {
            id: "bk-s06-right-2",
            text: "ぽこん　ぽこん　かたを　ぬいて",
            spokenText: "ぽこん ぽこん、かたを ぬいて",
            mn: "Хэвээрээ дарж гаргаад",
            side: "right",
            box: { x: 52, y: 67, w: 17, h: 8 },
          },
        ],
      },
      {
        id: "spread-07",
        label: "14–15",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-07.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s07-right-1",
            text: "ぽい　ぽいっ　とあげれば",
            spokenText: "ぽい ぽいっ と あげれば",
            mn: "Тосонд шидэж шараад гаргахад",
            side: "right",
            box: { x: 59, y: 12, w: 16, h: 8 },
          },
          {
            id: "bk-s07-right-2",
            text: "こんがり　ドーナツの　できあがり",
            spokenText: "こんがり ドーナツの できあがり。",
            mn: "Шаргал донатнууд бэлэн боллоо!",
            side: "right",
            box: { x: 77, y: 6, w: 19, h: 8 },
          },
        ],
      },
      {
        id: "spread-08",
        label: "16–17",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-08.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s08-left",
            text: "つぎは　よむほんを　えらぼう\nもってる　ほんは　みんな\nよんじゃったから　きょうは\nこのなかから　とってこよう",
            spokenText:
              "つぎは よむ ほんを えらぼう。もってる ほんは みんな よんじゃったから、きょうは この なかから とってこよう。",
            mn: "Одоо унших номоо сонгоё. Байгаа бүх номоо уншчихсан болохоор өнөөдөр эндээс аваад ирье.",
            side: "left",
            box: { x: 24, y: 38, w: 20, h: 20 },
          },
          {
            id: "bk-s08-right-1",
            text: "この　やねうらべやには\nふるいものが　いっぱい\nしまってある",
            spokenText:
              "この やねうらべや には、ふるい ものが いっぱい しまってある。",
            mn: "Энэ дээврийн хөндийд хуучин зүйлс дүүрэн хураалттай байдаг.",
            side: "right",
            box: { x: 71, y: 20, w: 18, h: 16 },
          },
          {
            id: "bk-s08-right-2",
            text: "たしか　おじいちゃんが\nたいせつにしていた\nひこうきの　ほんが\nあったはず",
            spokenText:
              "たしか おじいちゃんが たいせつに していた ひこうきの ほんが あったはず。",
            mn: "Өвөөгийн нандигнадаг байсан онгоцны тухай ном энд байсан санагдана.",
            side: "right",
            box: { x: 76, y: 69, w: 18, h: 18 },
          },
        ],
      },
      {
        id: "spread-09",
        label: "18–19",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-09.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s09-right",
            text: "ほんの　なまえは\n「ふしぎな　ひこうきじいさん」",
            spokenText: "ほんの なまえは、ふしぎな ひこうき じいさん。",
            mn: "Номын нэр нь «Гайхамшигт нисгэгч өвөө».",
            side: "right",
            box: { x: 54, y: 72, w: 22, h: 14 },
          },
        ],
      },
      {
        id: "spread-10",
        label: "20–21",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-10.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s10-left-1",
            text: "これこれ　やっと　みつけた\nだけど　ひょうしが\nほこりで　ぜんぜん　みえない",
            spokenText:
              "これこれ、やっと みつけた。だけど ひょうしが ほこりで ぜんぜん みえない。",
            mn: "Энэ байна, арай гэж оллоо! Гэхдээ хавтас нь тоосонд дарагдаад огт харагдахгүй юм.",
            side: "left",
            box: { x: 11, y: 21, w: 14, h: 14 },
          },
          {
            id: "bk-s10-left-2",
            text: "そのとき　きゅうに\nはなが　むずむずして\nハクション！　クショッ",
            spokenText:
              "そのとき きゅうに はなが むずむずして、ハクション！ クショッ。",
            mn: "Тэр мөчид гэнэт хамар нь ирвэгнээд «Апчхи!» гээд найтаачихлаа.",
            side: "left",
            box: { x: 29, y: 73, w: 14, h: 16 },
          },
          {
            id: "bk-s10-right-1",
            text: "すると　ほんの　ひょうしから\nたくさんの　ガが　ばたばた\nまいあがった",
            spokenText:
              "すると ほんの ひょうしから、たくさんの ガが ばたばた まいあがった。",
            mn: "Гэтэл номын хавтаснаас олон эрвээхий дэрвэн нисэж бослоо!",
            side: "right",
            box: { x: 79, y: 7, w: 14, h: 13 },
          },
          {
            id: "bk-s10-right-2",
            text: "ひょうしが　みえなかったのは\nほこりの　せいだけじゃ\nなかったみたい",
            spokenText:
              "ひょうしが みえなかったのは、ほこりの せいだけじゃ なかったみたい。",
            mn: "Хавтас харагдахгүй байсан нь зөвхөн тоосноос болоогүй бололтой.",
            side: "right",
            box: { x: 65, y: 73, w: 16, h: 14 },
          },
        ],
      },
      {
        id: "spread-11",
        label: "22–23",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-11.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s11-left-1",
            text: "よくみると",
            spokenText: "よく みると",
            mn: "Сайн харвал",
            side: "left",
            box: { x: 14, y: 20, w: 12, h: 8 },
          },
          {
            id: "bk-s11-left-2",
            text: "ねずみや",
            spokenText: "ねずみや",
            mn: "Хулгана болон",
            side: "left",
            box: { x: 35, y: 27, w: 11, h: 8 },
          },
          {
            id: "bk-s11-left-3",
            text: "むしなんかも",
            spokenText: "むし なんかも",
            mn: "шавжнууд ч бас",
            side: "left",
            box: { x: 20, y: 63, w: 14, h: 8 },
          },
          {
            id: "bk-s11-right",
            text: "うじゃうじゃいる",
            spokenText: "うじゃうじゃ いる！",
            mn: "ялаа шиг шаваад дүүрчихсэн байна!",
            side: "right",
            box: { x: 79, y: 38, w: 14, h: 9 },
          },
        ],
      },
      {
        id: "spread-12",
        label: "24–25",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-12.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s12-left-1",
            text: "ぎゃ――っ!!",
            spokenText: "ぎゃーーっ！",
            mn: "Ааай!!",
            side: "left",
            box: { x: 25, y: 32, w: 18, h: 12 },
          },
          {
            id: "bk-s12-left-2",
            text: "はぁ……はぁ……あーびっくりした\nだけど　せっかくの　ほんを　おいてきちゃった",
            spokenText:
              "はぁ、はぁ、あー びっくりした。だけど せっかくの ほんを おいてきちゃった。",
            mn: "Өө… өө… ямар их цочив оо! Гэхдээ арай гэж олсон номоо орхичихлоо шүү дээ.",
            side: "left",
            box: { x: 6, y: 51, w: 20, h: 13 },
          },
          {
            id: "bk-s12-left-3",
            text: "あれ……？",
            spokenText: "あれ？",
            mn: "Хөөе…?",
            side: "left",
            box: { x: 35, y: 50, w: 11, h: 8 },
          },
          {
            id: "bk-s12-right-1",
            text: "ドーナツにねずみ",
            spokenText: "ドーナツに ねずみ。",
            mn: "Донат дээр хулгана!",
            side: "right",
            box: { x: 54, y: 12, w: 15, h: 8 },
          },
          {
            id: "bk-s12-right-2",
            text: "そうだ!!　いいかんがえがある",
            spokenText: "そうだ！ いい かんがえが ある。",
            mn: "Тийм шүү!! Сайхан санаа төрлөө!",
            side: "right",
            box: { x: 75, y: 10, w: 18, h: 9 },
          },
          {
            id: "bk-s12-right-3",
            text: "もういっかい　あのほんを　とりにいこう",
            spokenText: "もう いっかい あの ほんを とりに いこう。",
            mn: "Дахиад нэг удаа тэр номыг авахаар явъя!",
            side: "right",
            box: { x: 64, y: 74, w: 24, h: 9 },
          },
        ],
      },
      {
        id: "spread-13",
        label: "26–27",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-13.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s13-left",
            text: "まず　できるだけ　ほんから　はなれたところに\nドーナツを　おいて",
            spokenText:
              "まず できるだけ ほんから はなれた ところに、ドーナツを おいて。",
            mn: "Эхлээд номноос аль болох хол газар донат тавиад",
            side: "left",
            box: { x: 8, y: 69, w: 24, h: 12 },
          },
          {
            id: "bk-s13-right-1",
            text: "ほんをとったら　いそいで　にげる",
            spokenText: "ほんを とったら いそいで にげる。",
            mn: "Номоо шүүрч аваад хурдан зугтана!",
            side: "right",
            box: { x: 57, y: 29, w: 20, h: 8 },
          },
          {
            id: "bk-s13-right-2",
            text: "ほら　はやく　はやく",
            spokenText: "ほら、はやく はやく！",
            mn: "За хурдлаарай, хурдлаарай!",
            side: "right",
            box: { x: 57, y: 76, w: 16, h: 8 },
          },
        ],
      },
      {
        id: "spread-14",
        label: "28–29",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/spread-14.jpg",
        isSpread: true,
        blocks: [
          {
            id: "bk-s14-left-1",
            text: "やれやれ　なんとか　ほんも\nとってきたし　あとは",
            spokenText: "やれやれ、なんとか ほんも とってきたし、あとは",
            mn: "Ашгүй дээ, ямар ч байсан номоо аваад ирлээ, одоо үлдсэн нь",
            side: "left",
            box: { x: 5, y: 75, w: 14, h: 11 },
          },
          {
            id: "bk-s14-left-2",
            text: "てを　あらって",
            spokenText: "てを あらって",
            mn: "Гараа угаагаад",
            side: "left",
            box: { x: 25, y: 10, w: 9, h: 7 },
          },
          {
            id: "bk-s14-left-3",
            text: "おちゃの　じゅんびを　したら",
            spokenText: "おちゃの じゅんびを したら",
            mn: "Цайгаа бэлдчихвэл",
            side: "left",
            box: { x: 27, y: 83, w: 16, h: 8 },
          },
          {
            id: "bk-s14-right-1",
            text: "こんどこそ　やっと",
            spokenText: "こんどこそ やっと",
            mn: "Энэ удаад л арай гэж",
            side: "right",
            box: { x: 86, y: 20, w: 10, h: 8 },
          },
          {
            id: "bk-s14-right-2",
            text: "ゆっくり　じっくり",
            spokenText: "ゆっくり じっくり",
            mn: "Тайван тухтай",
            side: "right",
            box: { x: 52, y: 65, w: 11, h: 8 },
          },
        ],
      },
      {
        id: "page-30",
        label: "30",
        image:
          "https://aktstore-cdn.s3.ap-southeast-1.amazonaws.com/library/bam-kero-nichiyoubi/page-30.jpg",
        isSpread: false,
        blocks: [
          {
            id: "bk-p30-1",
            text: "ほんが　よめる……",
            spokenText: "ほんが よめる。",
            mn: "номоо уншиж чадах нь дээ… (гээд хоёулаа унтчихлаа!)",
            side: "center",
            box: { x: 24, y: 86, w: 25, h: 8 },
          },
        ],
      },
    ],
  },
];

export function getLibraryBook(id: string): LibraryBook | undefined {
  return LIBRARY_BOOKS.find((b) => b.id === id);
}
