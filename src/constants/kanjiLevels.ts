export interface KanjiItem {
  kanji: string;
  kunyomi: string;
  onyomi: string;
  romaji: string;
  english: string;
  mongolian: string;
  strokes: number;
  emoji: string;
  example: string;
  exampleReading: string;
  compounds: string[];
  imageUrl?: string;
}

export interface KanjiLevel {
  level: number;
  title: string;
  titleMongolian: string;
  titleJapanese: string;
  icon: string;
  gradient: string;
  items: KanjiItem[];
}

export const KANJI_LEVELS: KanjiLevel[] = [
  {
    level: 1,
    title: "Numbers 1–8",
    titleMongolian: "Тоо 1–8",
    titleJapanese: "かず ①",
    icon: "🔢",
    gradient: "from-orange-500 to-rose-500",
    items: [
      { kanji: "一", kunyomi: "ひと・つ", onyomi: "イチ", romaji: "ichi", english: "one", mongolian: "Нэг", strokes: 1, emoji: "1️⃣", example: "りんごが 一つ あります。", exampleReading: "Ringo ga hitotsu arimasu.", compounds: ["一年生 (いちねんせい)", "一日 (ついたち)"] },
      { kanji: "二", kunyomi: "ふた・つ", onyomi: "ニ", romaji: "ni", english: "two", mongolian: "Хоёр", strokes: 2, emoji: "2️⃣", example: "ねこが 二ひき います。", exampleReading: "Neko ga nihiki imasu.", compounds: ["二日 (ふつか)", "二まい (にまい)"] },
      { kanji: "三", kunyomi: "みっ・つ", onyomi: "サン", romaji: "san", english: "three", mongolian: "Гурав", strokes: 3, emoji: "3️⃣", example: "三じに おやつを たべます。", exampleReading: "San-ji ni oyatsu wo tabemasu.", compounds: ["三月 (さんがつ)", "三日月 (みかづき)"] },
      { kanji: "四", kunyomi: "よっ・つ", onyomi: "シ / よん", romaji: "yon / shi", english: "four", mongolian: "Дөрөв", strokes: 5, emoji: "4️⃣", example: "いすが 四つ あります。", exampleReading: "Isu ga yottsu arimasu.", compounds: ["四月 (しがつ)", "四人 (よにん)"] },
      { kanji: "五", kunyomi: "いつ・つ", onyomi: "ゴ", romaji: "go", english: "five", mongolian: "Тав", strokes: 4, emoji: "5️⃣", example: "ての ゆびは 五ほん です。", exampleReading: "Te no yubi wa gohon desu.", compounds: ["五人 (ごにん)", "五日 (いつか)"] },
      { kanji: "六", kunyomi: "むっ・つ", onyomi: "ロク", romaji: "roku", english: "six", mongolian: "Зургаа", strokes: 4, emoji: "6️⃣", example: "六さいに なりました。", exampleReading: "Roku-sai ni narimashita.", compounds: ["六月 (ろくがつ)", "六日 (むいか)"] },
      { kanji: "七", kunyomi: "なな・つ", onyomi: "シチ", romaji: "nana / shichi", english: "seven", mongolian: "Долоо", strokes: 2, emoji: "7️⃣", example: "にじは 七いろ です。", exampleReading: "Niji wa nanairo desu.", compounds: ["七五三 (しちごさん)", "七日 (なのか)"] },
      { kanji: "八", kunyomi: "やっ・つ", onyomi: "ハチ", romaji: "hachi", english: "eight", mongolian: "Найм", strokes: 2, emoji: "8️⃣", example: "たこの あしは 八ほん です。", exampleReading: "Tako no ashi wa happon desu.", compounds: ["八人 (はちにん)", "八日 (ようか)"] },
    ],
  },
  {
    level: 2,
    title: "Big Numbers & Elements",
    titleMongolian: "Тоо ба Байгаль",
    titleJapanese: "かず ② ・ しぜん ①",
    icon: "☀️",
    gradient: "from-amber-500 to-orange-500",
    items: [
      { kanji: "九", kunyomi: "ここの・つ", onyomi: "キュウ / ク", romaji: "kyuu / ku", english: "nine", mongolian: "Ес", strokes: 2, emoji: "9️⃣", example: "九じに ねます。", exampleReading: "Ku-ji ni nemasu.", compounds: ["九日 (ここのか)", "九こ (きゅうこ)"] },
      { kanji: "十", kunyomi: "とお", onyomi: "ジュウ", romaji: "juu", english: "ten", mongolian: "Арав", strokes: 2, emoji: "🔟", example: "十まで かぞえよう！", exampleReading: "Juu made kazoeyou!", compounds: ["十月 (じゅうがつ)", "二十日 (はつか)"] },
      { kanji: "百", kunyomi: "もも", onyomi: "ヒャク", romaji: "hyaku", english: "hundred", mongolian: "Зуу", strokes: 6, emoji: "💯", example: "テストで 百てんを とったよ！", exampleReading: "Tesuto de hyakuten wo totta yo!", compounds: ["百円 (ひゃくえん)", "百日 (ひゃくにち)"] },
      { kanji: "千", kunyomi: "ち", onyomi: "セン", romaji: "sen", english: "thousand", mongolian: "Мянга", strokes: 3, emoji: "✨", example: "ほしが 千こ きらきら ひかる。", exampleReading: "Hoshi ga senko kirakira hikaru.", compounds: ["千円 (せんえん)", "千よがみ (ちよがみ)"] },
      { kanji: "日", kunyomi: "ひ / か", onyomi: "ニチ / ジツ", romaji: "hi / nichi", english: "sun / day", mongolian: "Нар / өдөр", strokes: 4, emoji: "☀️", example: "きょうは いい 日だね。", exampleReading: "Kyou wa ii hi da ne.", compounds: ["朝日 (あさひ)", "日よう日 (にちようび)"] },
      { kanji: "月", kunyomi: "つき", onyomi: "ゲツ / ガツ", romaji: "tsuki / getsu", english: "moon / month", mongolian: "Сар", strokes: 4, emoji: "🌙", example: "まるい 月が でたよ。", exampleReading: "Marui tsuki ga deta yo.", compounds: ["月よう日 (げつようび)", "一月 (いちがつ)"] },
      { kanji: "火", kunyomi: "ひ", onyomi: "カ", romaji: "hi / ka", english: "fire", mongolian: "Гал", strokes: 4, emoji: "🔥", example: "キャンプの 火が あたたかい。", exampleReading: "Kyanpu no hi ga atatakai.", compounds: ["火山 (かざん)", "はな火 (はなび)"] },
      { kanji: "水", kunyomi: "みず", onyomi: "スイ", romaji: "mizu / sui", english: "water", mongolian: "Ус", strokes: 4, emoji: "💧", example: "つめたい 水を のみます。", exampleReading: "Tsumetai mizu wo nomimasu.", compounds: ["水よう日 (すいようび)", "水中 (すいちゅう)"] },
    ],
  },
  {
    level: 3,
    title: "Earth & Sky",
    titleMongolian: "Газар ба Тэнгэр",
    titleJapanese: "しぜん ②",
    icon: "⛰️",
    gradient: "from-emerald-500 to-teal-500",
    items: [
      { kanji: "木", kunyomi: "き", onyomi: "モク / ボク", romaji: "ki / moku", english: "tree / wood", mongolian: "Мод", strokes: 4, emoji: "🌳", example: "おおきな 木の したで あそぶ。", exampleReading: "Ookina ki no shita de asobu.", compounds: ["大木 (たいぼく)", "木よう日 (もくようび)"] },
      { kanji: "金", kunyomi: "かね", onyomi: "キン / コン", romaji: "kane / kin", english: "gold / money", mongolian: "Алт / мөнгө", strokes: 8, emoji: "🪙", example: "金いろの ほしが きれい。", exampleReading: "Kin-iro no hoshi ga kirei.", compounds: ["お金 (おかね)", "金よう日 (きんようび)"] },
      { kanji: "土", kunyomi: "つち", onyomi: "ド / ト", romaji: "tsuchi / do", english: "soil / earth", mongolian: "Хөрс / шороо", strokes: 3, emoji: "🌱", example: "土を ほって むしを みつけた。", exampleReading: "Tsuchi wo hotte mushi wo mitsuketa.", compounds: ["土よう日 (どようび)", "土ち (とち)"] },
      { kanji: "山", kunyomi: "やま", onyomi: "サン", romaji: "yama / san", english: "mountain", mongolian: "Уул", strokes: 3, emoji: "⛰️", example: "たかい 山に のぼります。", exampleReading: "Takai yama ni noborimasu.", compounds: ["ふじ山 (ふじさん)", "火山 (かざん)"] },
      { kanji: "川", kunyomi: "かわ", onyomi: "セン", romaji: "kawa", english: "river", mongolian: "Гол", strokes: 3, emoji: "🏞️", example: "川で さかなが およいでいる。", exampleReading: "Kawa de sakana ga oyoide iru.", compounds: ["小川 (おがわ)", "川上 (かわかみ)"] },
      { kanji: "田", kunyomi: "た", onyomi: "デン", romaji: "ta", english: "rice field", mongolian: "Будааны талбай", strokes: 5, emoji: "🌾", example: "田んぼに かえるが います。", exampleReading: "Tanbo ni kaeru ga imasu.", compounds: ["田んぼ (たんぼ)", "すい田 (すいでん)"] },
      { kanji: "雨", kunyomi: "あめ", onyomi: "ウ", romaji: "ame", english: "rain", mongolian: "Бороо", strokes: 8, emoji: "🌧️", example: "雨が ざあざあ ふっています。", exampleReading: "Ame ga zaazaa futte imasu.", compounds: ["大雨 (おおあめ)", "雨もり (あまもり)"] },
      { kanji: "空", kunyomi: "そら / あ・く", onyomi: "クウ", romaji: "sora / kuu", english: "sky / empty", mongolian: "Тэнгэр / хоосон", strokes: 8, emoji: "🌤️", example: "あおい 空に くもが うかぶ。", exampleReading: "Aoi sora ni kumo ga ukabu.", compounds: ["青空 (あおぞら)", "空いろ (そらいろ)"] },
    ],
  },
  {
    level: 4,
    title: "Nature & Plants",
    titleMongolian: "Байгаль ба Ургамал",
    titleJapanese: "しぜん ③ ・ しょくぶつ",
    icon: "🌸",
    gradient: "from-green-500 to-emerald-600",
    items: [
      { kanji: "天", kunyomi: "あま / あめ", onyomi: "テン", romaji: "ten", english: "heaven / sky", mongolian: "Огторгуй / тэнгэр", strokes: 4, emoji: "☁️", example: "きょうは いい 天き です。", exampleReading: "Kyou wa ii tenki desu.", compounds: ["天気 (てんき)", "天の川 (あまのがわ)"] },
      { kanji: "気", kunyomi: "き", onyomi: "キ / ケ", romaji: "ki", english: "spirit / energy / air", mongolian: "Сэтгэл / эрч хүч", strokes: 6, emoji: "⚡", example: "げん気 いっぱい あそぼう！", exampleReading: "Genki ippai asobou!", compounds: ["天気 (てんき)", "気をつける (きをつける)"] },
      { kanji: "石", kunyomi: "いし", onyomi: "セキ / シャク", romaji: "ishi", english: "stone / rock", mongolian: "Чулуу", strokes: 5, emoji: "🪨", example: "まるい 石を ひろいました。", exampleReading: "Marui ishi wo hiroimashita.", compounds: ["小石 (こいし)", "石ころ (いしころ)"] },
      { kanji: "林", kunyomi: "はやし", onyomi: "リン", romaji: "hayashi", english: "woods / grove", mongolian: "Төгөл / бага ой", strokes: 8, emoji: "🌲", example: "林の なかで とりが なく。", exampleReading: "Hayashi no naka de tori ga naku.", compounds: ["竹林 (ちくりん)", "森林 (しんりん)"] },
      { kanji: "森", kunyomi: "もり", onyomi: "シン", romaji: "mori", english: "forest", mongolian: "Ой мод", strokes: 12, emoji: "🌳", example: "おおきな 森に くまが すむ。", exampleReading: "Ookina mori ni kuma ga sumu.", compounds: ["森林 (しんりん)", "大森 (おおもり)"] },
      { kanji: "花", kunyomi: "はな", onyomi: "カ", romaji: "hana", english: "flower", mongolian: "Цэцэг", strokes: 7, emoji: "🌸", example: "かわいい 花が さきました。", exampleReading: "Kawaii hana ga sakimashita.", compounds: ["花見 (はなみ)", "花火 (はなび)"] },
      { kanji: "草", kunyomi: "くさ", onyomi: "ソウ", romaji: "kusa", english: "grass", mongolian: "Өвс", strokes: 9, emoji: "🌿", example: "みどりの 草の うえで ごろん。", exampleReading: "Midori no kusa no ue de goron.", compounds: ["草むら (くさむら)", "野草 (やそう)"] },
      { kanji: "竹", kunyomi: "たけ", onyomi: "チク", romaji: "take", english: "bamboo", mongolian: "Хулс", strokes: 6, emoji: "🎋", example: "パンダは 竹が だいすき。", exampleReading: "Panda wa take ga daisuki.", compounds: ["竹うま (たけうま)", "竹林 (ちくりん)"] },
    ],
  },
  {
    level: 5,
    title: "People & Body",
    titleMongolian: "Хүн ба Биеийн хэсэг",
    titleJapanese: "ひと ・ からだ",
    icon: "🧑",
    gradient: "from-cyan-500 to-blue-500",
    items: [
      { kanji: "人", kunyomi: "ひと", onyomi: "ジン / ニン", romaji: "hito / nin", english: "person", mongolian: "Хүн", strokes: 2, emoji: "🧑", example: "やさしい 人が たすけてくれた。", exampleReading: "Yasashii hito ga tasukete kureta.", compounds: ["三人 (さんにん)", "人口 (じんこう)"] },
      { kanji: "口", kunyomi: "くち", onyomi: "コウ / ク", romaji: "kuchi", english: "mouth", mongolian: "Ам", strokes: 3, emoji: "👄", example: "おおきな 口を あけて あーん！", exampleReading: "Ookina kuchi wo akete aan!", compounds: ["出口 (でぐち)", "入口 (いりぐち)"] },
      { kanji: "目", kunyomi: "め", onyomi: "モク", romaji: "me", english: "eye", mongolian: "Нүд", strokes: 5, emoji: "👀", example: "ぱっちり 目を あけました。", exampleReading: "Pacchiri me wo akemashita.", compounds: ["目玉 (めだま)", "一目 (ひとめ)"] },
      { kanji: "耳", kunyomi: "みみ", onyomi: "ジ", romaji: "mimi", english: "ear", mongolian: "Чих", strokes: 6, emoji: "👂", example: "うさぎの 耳は ながいね。", exampleReading: "Usagi no mimi wa nagai ne.", compounds: ["耳をすます (みみをすます)"] },
      { kanji: "手", kunyomi: "て", onyomi: "シュ", romaji: "te", english: "hand", mongolian: "Гар", strokes: 4, emoji: "✋", example: "ごはんの まえに 手を あらおう。", exampleReading: "Gohan no mae ni te wo araou.", compounds: ["右手 (みぎて)", "左手 (ひだりて)"] },
      { kanji: "足", kunyomi: "あし / た・りる", onyomi: "ソク", romaji: "ashi", english: "foot / leg", mongolian: "Хөл", strokes: 7, emoji: "🦶", example: "足が はやい ねこちゃん。", exampleReading: "Ashi ga hayai neko-chan.", compounds: ["手足 (てあし)", "足あと (あしあと)"] },
      { kanji: "子", kunyomi: "こ", onyomi: "シ / ス", romaji: "ko", english: "child", mongolian: "Хүүхэд", strokes: 3, emoji: "🧒", example: "げんきな 子どもが はしる。", exampleReading: "Genki na kodomo ga hashiru.", compounds: ["子ども (こども)", "男の子 (おとこのこ)"] },
      { kanji: "女", kunyomi: "おんな", onyomi: "ジョ / ニョ", romaji: "onna", english: "woman / girl", mongolian: "Эмэгтэй / охин", strokes: 3, emoji: "👧", example: "女の こが うたっています。", exampleReading: "Onna no ko ga utatte imasu.", compounds: ["女の子 (おんなのこ)", "女子 (じょし)"] },
    ],
  },
  {
    level: 6,
    title: "Animals & Things",
    titleMongolian: "Амьтан ба Эд зүйл",
    titleJapanese: "いきもの ・ もの",
    icon: "🐶",
    gradient: "from-pink-500 to-rose-500",
    items: [
      { kanji: "男", kunyomi: "おとこ", onyomi: "ダン / ナン", romaji: "otoko", english: "man / boy", mongolian: "Эрэгтэй / хүү", strokes: 7, emoji: "👦", example: "男の こが サッカーを する。", exampleReading: "Otoko no ko ga sakkaa wo suru.", compounds: ["男の子 (おとこのこ)", "男子 (だんし)"] },
      { kanji: "王", kunyomi: "おう", onyomi: "オウ", romaji: "ou", english: "king", mongolian: "Хаан", strokes: 4, emoji: "👑", example: "ライオンは もりの 王さま。", exampleReading: "Raion wa mori no ousama.", compounds: ["王さま (おうさま)", "女王 (じょおう)"] },
      { kanji: "犬", kunyomi: "いぬ", onyomi: "ケン", romaji: "inu", english: "dog", mongolian: "Нохой", strokes: 4, emoji: "🐶", example: "犬が わんわんと ほえます。", exampleReading: "Inu ga wanwan to hoemasu.", compounds: ["子犬 (こいぬ)", "犬ごや (いぬごや)"] },
      { kanji: "虫", kunyomi: "むし", onyomi: "チュウ", romaji: "mushi", english: "insect / bug", mongolian: "Шавж / хорхой", strokes: 6, emoji: "🐞", example: "てんとう虫が とんでいます。", exampleReading: "Tentoumushi ga tonde imasu.", compounds: ["青虫 (あおむし)", "こん虫 (こんちゅう)"] },
      { kanji: "貝", kunyomi: "かい", onyomi: "バイ", romaji: "kai", english: "shell / shellfish", mongolian: "Дун / хясаа", strokes: 7, emoji: "🐚", example: "うみで きれいな 貝を ひろった。", exampleReading: "Umi de kirei na kai wo hirotta.", compounds: ["貝がら (かいがら)"] },
      { kanji: "糸", kunyomi: "いと", onyomi: "シ", romaji: "ito", english: "thread / string", mongolian: "Утас", strokes: 6, emoji: "🧵", example: "あかい 糸で むすびます。", exampleReading: "Akai ito de musubimasu.", compounds: ["青い糸 (あおいいと)", "け糸 (けいと)"] },
      { kanji: "玉", kunyomi: "たま", onyomi: "ギョク", romaji: "tama", english: "ball / jewel", mongolian: "Бөмбөлөг / сувд", strokes: 5, emoji: "🫧", example: "しゃぼん玉が ふわふわ とぶ。", exampleReading: "Shabondama ga fuwafuwa tobu.", compounds: ["しゃぼん玉 (しゃぼんだま)", "目玉 (めだま)"] },
      { kanji: "車", kunyomi: "くるま", onyomi: "シャ", romaji: "kuruma / sha", english: "car / vehicle", mongolian: "Машин", strokes: 7, emoji: "🚗", example: "あかい 車が ぶーんと はしる。", exampleReading: "Akai kuruma ga buun to hashiru.", compounds: ["じてん車 (じてんしゃ)", "でん車 (でんしゃ)"] },
    ],
  },
  {
    level: 7,
    title: "Study & Daily",
    titleMongolian: "Хичээл ба Өдөр тутам",
    titleJapanese: "べんきょう ・ まいにち",
    icon: "📚",
    gradient: "from-violet-500 to-purple-600",
    items: [
      { kanji: "本", kunyomi: "もと", onyomi: "ホン", romaji: "hon", english: "book / origin", mongolian: "Ном", strokes: 5, emoji: "📖", example: "え本を よむのが すきです。", exampleReading: "Ehon wo yomu no ga suki desu.", compounds: ["日本 (にほん)", "え本 (えほん)"] },
      { kanji: "字", kunyomi: "あざ", onyomi: "ジ", romaji: "ji", english: "letter / character", mongolian: "Үсэг / тэмдэгт", strokes: 6, emoji: "🔤", example: "きれいに 字を かきました。", exampleReading: "Kirei ni ji wo kakimashita.", compounds: ["かん字 (かんじ)", "文字 (もじ)"] },
      { kanji: "文", kunyomi: "ふみ", onyomi: "ブン / モン", romaji: "bun", english: "sentence / writing", mongolian: "Өгүүлбэр / бичвэр", strokes: 4, emoji: "📝", example: "みじかい 文を よみましょう。", exampleReading: "Mijikai bun wo yomimashou.", compounds: ["作文 (さくぶん)", "文じ (もじ)"] },
      { kanji: "名", kunyomi: "な", onyomi: "メイ / ミョウ", romaji: "na / mei", english: "name", mongolian: "Нэр", strokes: 6, emoji: "🏷️", example: "あなたの 名まえは なんですか？", exampleReading: "Anata no namae wa nan desu ka?", compounds: ["名前 (なまえ)", "名人 (めいじん)"] },
      { kanji: "音", kunyomi: "おと / ね", onyomi: "オン / イン", romaji: "oto / on", english: "sound", mongolian: "Дуу чимээ / авиа", strokes: 9, emoji: "🎵", example: "ピアノの 音が きこえます。", exampleReading: "Piano no oto ga kikoemasu.", compounds: ["音がく (おんがく)", "足音 (あしおと)"] },
      { kanji: "力", kunyomi: "ちから", onyomi: "リョク / リキ", romaji: "chikara", english: "power / strength", mongolian: "Хүч чадал", strokes: 2, emoji: "💪", example: "力を あわせて がんばろう！", exampleReading: "Chikara wo awasete ganbarou!", compounds: ["たい力 (たいりょく)", "力もち (ちからもち)"] },
      { kanji: "円", kunyomi: "まる・い", onyomi: "エン", romaji: "en", english: "yen / circle", mongolian: "Иен / дугуй", strokes: 4, emoji: "💴", example: "百円で アイスを かいました。", exampleReading: "Hyaku-en de aisu wo kaimashita.", compounds: ["百円 (ひゃくえん)", "千円 (せんえん)"] },
      { kanji: "年", kunyomi: "とし", onyomi: "ネン", romaji: "toshi / nen", english: "year", mongolian: "Жил / он", strokes: 6, emoji: "📅", example: "あたらしい 年が はじまるよ。", exampleReading: "Atarashii toshi ga hajimaru yo.", compounds: ["一年 (いちねん)", "今年 (ことし)"] },
    ],
  },
  {
    level: 8,
    title: "School & Places",
    titleMongolian: "Сургууль ба Газар",
    titleJapanese: "がっこう ・ ばしょ",
    icon: "🏫",
    gradient: "from-indigo-500 to-blue-600",
    items: [
      { kanji: "夕", kunyomi: "ゆう", onyomi: "セキ", romaji: "yuu", english: "evening", mongolian: "Орой / үдэш", strokes: 3, emoji: "🌇", example: "夕やけの そらが オレンジいろ。", exampleReading: "Yuuyake no sora ga orenji-iro.", compounds: ["夕方 (ゆうがた)", "夕日 (ゆうひ)"] },
      { kanji: "町", kunyomi: "まち", onyomi: "チョウ", romaji: "machi", english: "town", mongolian: "Хот / дүүрэг", strokes: 7, emoji: "🏘️", example: "にぎやかな 町を さんぽする。", exampleReading: "Nigiyaka na machi wo sanpo suru.", compounds: ["下町 (したまち)", "町中 (まちなか)"] },
      { kanji: "村", kunyomi: "むら", onyomi: "ソン", romaji: "mura", english: "village", mongolian: "Тосгон", strokes: 7, emoji: "🏡", example: "ちいさな 村に おばあちゃんが すむ。", exampleReading: "Chiisana mura ni obaa-chan ga sumu.", compounds: ["山村 (さんそん)", "村人 (むらびと)"] },
      { kanji: "学", kunyomi: "まな・ぶ", onyomi: "ガク", romaji: "manabu / gaku", english: "study / learning", mongolian: "Сурах / эрдэм", strokes: 8, emoji: "🎓", example: "たのしく にほんごを 学びます。", exampleReading: "Tanoshiku nihongo wo manabimasu.", compounds: ["学校 (がっこう)", "小学校 (しょうがっこう)"] },
      { kanji: "校", kunyomi: "こう", onyomi: "コウ", romaji: "kou", english: "school", mongolian: "Сургууль", strokes: 10, emoji: "🏫", example: "あさ がっ校へ いきます。", exampleReading: "Asa gakkou e ikimasu.", compounds: ["学校 (がっこう)", "校門 (こうもん)"] },
      { kanji: "先", kunyomi: "さき", onyomi: "セン", romaji: "saki / sen", english: "ahead / previous", mongolian: "Өмнө / түрүүнд", strokes: 6, emoji: "👩‍🏫", example: "先せい、おはようございます！", exampleReading: "Sensei, ohayou gozaimasu!", compounds: ["先生 (せんせい)", "先月 (せんげつ)"] },
      { kanji: "生", kunyomi: "い・きる / う・まれる", onyomi: "セイ / ショウ", romaji: "ikiru / sei", english: "life / to live / birth", mongolian: "Амьдрах / төрөх", strokes: 5, emoji: "🌱", example: "げんきに 生きている むしさん。", exampleReading: "Genki ni ikite iru mushi-san.", compounds: ["先生 (せんせい)", "一生 (いっしょう)"] },
      { kanji: "見", kunyomi: "み・る", onyomi: "ケン", romaji: "miru", english: "to see / to look", mongolian: "Харах / үзэх", strokes: 7, emoji: "👁️", example: "おほしさまを 見てごらん！", exampleReading: "Ohoshisama wo mite goran!", compounds: ["花見 (はなみ)", "見学 (けんがく)"] },
    ],
  },
  {
    level: 9,
    title: "Actions & Sizes",
    titleMongolian: "Үйлдэл ба Хэмжээ",
    titleJapanese: "うごき ・ おおきさ",
    icon: "🏃",
    gradient: "from-fuchsia-500 to-pink-600",
    items: [
      { kanji: "立", kunyomi: "た・つ", onyomi: "リツ", romaji: "tatsu", english: "to stand", mongolian: "Зогсох / босох", strokes: 5, emoji: "🧍", example: "まっすぐ 立ってください。", exampleReading: "Massugu tatte kudasai.", compounds: ["立つ (たつ)", "立木 (たちき)"] },
      { kanji: "休", kunyomi: "やす・む", onyomi: "キュウ", romaji: "yasumu", english: "to rest / holiday", mongolian: "Амрах / амралт", strokes: 6, emoji: "😴", example: "きの したで すこし 休みます。", exampleReading: "Ki no shita de sukoshi yasumimasu.", compounds: ["休日 (きゅうじつ)", "夏休み (なつやすみ)"] },
      { kanji: "入", kunyomi: "はい・る / い・れる", onyomi: "ニュウ", romaji: "hairu", english: "to enter / put in", mongolian: "Орох / хийх", strokes: 2, emoji: "🚪", example: "おふろに 入ります。", exampleReading: "Ofuro ni hairimasu.", compounds: ["入口 (いりぐち)", "入学 (にゅうがく)"] },
      { kanji: "出", kunyomi: "で・る / だ・す", onyomi: "シュツ", romaji: "deru / dasu", english: "to exit / go out", mongolian: "Гарах / гаргах", strokes: 5, emoji: "🚶", example: "おそとに 出ましょう！", exampleReading: "Osoto ni demashou!", compounds: ["出口 (でぐち)", "日の出 (ひので)"] },
      { kanji: "大", kunyomi: "おお・きい", onyomi: "ダイ / タイ", romaji: "ookii", english: "big / large", mongolian: "Том", strokes: 3, emoji: "🐘", example: "ぞうさんは とても 大きいね。", exampleReading: "Zou-san wa totemo ookii ne.", compounds: ["大人 (おとな)", "大小 (だいしょう)"] },
      { kanji: "小", kunyomi: "ちい・さい / こ", onyomi: "ショウ", romaji: "chiisai", english: "small / little", mongolian: "Жижиг", strokes: 3, emoji: "🐜", example: "小さい ありさんが あるいてる。", exampleReading: "Chiisai ari-san ga aruiteru.", compounds: ["小川 (おがわ)", "小学校 (しょうがっこう)"] },
      { kanji: "中", kunyomi: "なか", onyomi: "チュウ / ジュウ", romaji: "naka / chuu", english: "inside / middle", mongolian: "Дотор / дунд", strokes: 4, emoji: "📦", example: "はこの 中に なにが あるかな？", exampleReading: "Hako no naka ni nani ga aru kana?", compounds: ["水中 (すいちゅう)", "一日中 (いちにちじゅう)"] },
      { kanji: "上", kunyomi: "うえ / あ・がる", onyomi: "ジョウ", romaji: "ue", english: "up / above / on top", mongolian: "Дээр / дээш", strokes: 3, emoji: "⬆️", example: "つくえの 上に ほんが ある。", exampleReading: "Tsukue no ue ni hon ga aru.", compounds: ["上下 (じょうげ)", "川上 (かわかみ)"] },
    ],
  },
  {
    level: 10,
    title: "Directions & Colors",
    titleMongolian: "Чиглэл ба Өнгө",
    titleJapanese: "ほうこう ・ いろ",
    icon: "🎨",
    gradient: "from-red-500 to-amber-500",
    items: [
      { kanji: "下", kunyomi: "した / さ・がる", onyomi: "カ / ゲ", romaji: "shita", english: "down / below / under", mongolian: "Доор / доош", strokes: 3, emoji: "⬇️", example: "いすの 下に ねこが かくれた。", exampleReading: "Isu no shita ni neko ga kakureta.", compounds: ["上下 (じょうげ)", "下山 (げざん)"] },
      { kanji: "左", kunyomi: "ひだり", onyomi: "サ", romaji: "hidari", english: "left", mongolian: "Зүүн", strokes: 5, emoji: "⬅️", example: "左の てを あげてね。", exampleReading: "Hidari no te wo agete ne.", compounds: ["左手 (ひだりて)", "左右 (さゆう)"] },
      { kanji: "右", kunyomi: "みぎ", onyomi: "ウ / ユウ", romaji: "migi", english: "right", mongolian: "Баруун", strokes: 5, emoji: "➡️", example: "右の みちを まがります。", exampleReading: "Migi no michi wo magarimasu.", compounds: ["右手 (みぎて)", "左右 (さゆう)"] },
      { kanji: "早", kunyomi: "はや・い", onyomi: "ソウ", romaji: "hayai", english: "early / fast", mongolian: "Эрт / хурдан", strokes: 6, emoji: "⏰", example: "あさ 早く おきました。", exampleReading: "Asa hayaku okimashita.", compounds: ["早おき (はやおき)", "早口 (はやぐち)"] },
      { kanji: "正", kunyomi: "ただ・しい", onyomi: "セイ / ショウ", romaji: "tadashii", english: "correct / right", mongolian: "Зөв / шударга", strokes: 5, emoji: "✅", example: "正しい こたえを えらぼう！", exampleReading: "Tadashii kotae wo erabou!", compounds: ["正月 (しょうがつ)", "正しい (ただしい)"] },
      { kanji: "赤", kunyomi: "あか・い", onyomi: "セキ", romaji: "aka", english: "red", mongolian: "Улаан", strokes: 7, emoji: "🍎", example: "赤い りんごが おいしそう。", exampleReading: "Akai ringo ga oishisou.", compounds: ["赤ちゃん (あかちゃん)", "赤い (あかい)"] },
      { kanji: "青", kunyomi: "あお・い", onyomi: "セイ / ショウ", romaji: "ao", english: "blue", mongolian: "Цэнхэр / хөх", strokes: 8, emoji: "🌊", example: "青い うみで およぎたいな。", exampleReading: "Aoi umi de oyogitai na.", compounds: ["青空 (あおぞら)", "青虫 (あおむし)"] },
      { kanji: "白", kunyomi: "しろ・い", onyomi: "ハク", romaji: "shiro", english: "white", mongolian: "Цагаан", strokes: 5, emoji: "🐇", example: "白い うさぎが ぴょんぴょん。", exampleReading: "Shiroi usagi ga pyonpyon.", compounds: ["白くま (しろくま)", "白鳥 (はくちょう)"] },
    ],
  },
  {
    level: 11,
    title: "Visual Fun ①",
    titleMongolian: "Дүрс ба Хөгжим",
    titleJapanese: "かたち ①",
    icon: "✨",
    gradient: "from-teal-500 to-cyan-500",
    items: [
      { kanji: "磨", kunyomi: "みが・く", onyomi: "マ", romaji: "migaku", english: "to brush / polish", mongolian: "Сойздох / өнгөлөх", strokes: 16, emoji: "🪥", example: "はを ぴかぴかに 磨きます。", exampleReading: "Ha wo pikapika ni migakimasu.", compounds: ["は磨き (はみがき)"] },
      { kanji: "終", kunyomi: "お・わる", onyomi: "シュウ", romaji: "owaru / owatte", english: "to finish / over", mongolian: "Дуусах", strokes: 11, emoji: "🏁", example: "ゲームが 終わりました！", exampleReading: "Geemu ga owarimashita!", compounds: ["終わる (おわる)", "最後 (さいご)"] },
      { kanji: "傘", kunyomi: "かさ", onyomi: "サン", romaji: "kasa", english: "umbrella", mongolian: "Шүхэр", strokes: 12, emoji: "☂️", example: "あめの ひに 傘を さします。", exampleReading: "Ame no hi ni kasa wo sashimasu.", compounds: ["雨がさ (あまがさ)"] },
      { kanji: "門", kunyomi: "かど", onyomi: "モン", romaji: "mon", english: "gate", mongolian: "Хаалга", strokes: 8, emoji: "⛩️", example: "がっこうの 門を はいります。", exampleReading: "Gakkou no mon wo hairimasu.", compounds: ["校門 (こうもん)", "正門 (せいもん)"] },
      { kanji: "明", kunyomi: "あか・るい", onyomi: "メイ", romaji: "akarui", english: "bright", mongolian: "Гэрэлтэй / тод", strokes: 8, emoji: "🌞", example: "あかるい へやで ほんを よむ。", exampleReading: "Akarui heya de hon wo yomu.", compounds: ["明るい (あかるい)", "明日 (あした)"] },
      { kanji: "好", kunyomi: "す・き", onyomi: "コウ", romaji: "suki", english: "to like / love", mongolian: "Дуртай / хайртай", strokes: 6, emoji: "💖", example: "いちごが 大好きです！", exampleReading: "Ichigo ga daisuki desu!", compounds: ["大好き (だいすき)", "好き (すき)"] },
      { kanji: "笑", kunyomi: "わら・う", onyomi: "ショウ", romaji: "warau", english: "to laugh / smile", mongolian: "Инээх", strokes: 10, emoji: "😄", example: "みんなで ニコニコ 笑います。", exampleReading: "Minna de nikoniko waraimasu.", compounds: ["笑顔 (えがお)", "笑う (わらう)"] },
      { kanji: "楽", kunyomi: "たの・しい", onyomi: "ガク / ラク", romaji: "tanoshii / gaku", english: "fun / music", mongolian: "Хөгжилтэй / хөгжим", strokes: 13, emoji: "🎶", example: "おん楽は とても 楽しいね！", exampleReading: "Ongaku wa totemo tanoshii ne!", compounds: ["音楽 (おんがく)", "楽しい (たのしい)"] },
    ],
  },
  {
    level: 12,
    title: "Visual Fun ②",
    titleMongolian: "Байгаль ба Амьтан",
    titleJapanese: "かたち ②",
    icon: "🌟",
    gradient: "from-purple-500 to-indigo-600",
    items: [
      { kanji: "電", kunyomi: "いなずま", onyomi: "デン", romaji: "denki / den", english: "electricity", mongolian: "Цахилгаан", strokes: 13, emoji: "⚡", example: "電きを つけて あかるくしよう。", exampleReading: "Denki wo tsukete akaruku shiyou.", compounds: ["電気 (でんき)", "電車 (でんしゃ)"] },
      { kanji: "魚", kunyomi: "さかな / うお", onyomi: "ギョ", romaji: "sakana", english: "fish", mongolian: "Загас", strokes: 11, emoji: "🐟", example: "うみで 魚が およいでいる。", exampleReading: "Umi de sakana ga oyoide iru.", compounds: ["金魚 (きんぎょ)", "魚つり (さかなつり)"] },
      { kanji: "鳥", kunyomi: "とり", onyomi: "チョウ", romaji: "tori", english: "bird", mongolian: "Шувуу", strokes: 11, emoji: "🐦", example: "あおい 鳥が そらを とぶ。", exampleReading: "Aoi tori ga sora wo tobu.", compounds: ["小鳥 (ことり)", "白鳥 (はくちょう)"] },
      { kanji: "星", kunyomi: "ほし", onyomi: "セイ", romaji: "hoshi", english: "star", mongolian: "Од", strokes: 9, emoji: "⭐", example: "よぞらに 星が きらきら ひかる。", exampleReading: "Yozora ni hoshi ga kirakira hikaru.", compounds: ["星空 (ほしぞら)", "流れ星 (ながれぼし)"] },
      { kanji: "雪", kunyomi: "ゆき", onyomi: "セツ", romaji: "yuki", english: "snow", mongolian: "Цас", strokes: 11, emoji: "❄️", example: "しろい 雪で 雪だるまを つくろう！", exampleReading: "Shiroi yuki de yukidaruma wo tsukurou!", compounds: ["雪だるま (ゆきだるま)", "大雪 (おおゆき)"] },
      { kanji: "海", kunyomi: "うみ", onyomi: "カイ", romaji: "umi", english: "sea / ocean", mongolian: "Далай", strokes: 9, emoji: "🌊", example: "なつに 海で およぎます。", exampleReading: "Natsu ni umi de oyogimasu.", compounds: ["海水 (かいすい)", "海べ (うみべ)"] },
      { kanji: "食", kunyomi: "た・べる", onyomi: "ショク", romaji: "taberu / shoku", english: "to eat / food", mongolian: "Идэх / хоол", strokes: 9, emoji: "🍽️", example: "おいしい ごはんを 食べよう！", exampleReading: "Oishii gohan wo tabeyou!", compounds: ["食べる (たべる)", "食べ物 (たべもの)"] },
      { kanji: "歩", kunyomi: "ある・く", onyomi: "ホ", romaji: "aruku", english: "to walk", mongolian: "Алхах", strokes: 8, emoji: "🚶", example: "こうえんを たのしく 歩きます。", exampleReading: "Kouen wo tanoshiku arukimasu.", compounds: ["歩く (あるく)", "散歩 (さんぽ)"] },
    ],
  },
  {
    level: 13,
    title: "Wordplay Fun",
    titleMongolian: "Англи хошигнол",
    titleJapanese: "ことばあそび",
    icon: "🎭",
    gradient: "from-amber-500 to-pink-500",
    items: [
      { kanji: "買", kunyomi: "か・う", onyomi: "バイ", romaji: "kau", english: "to buy (COW!)", mongolian: "Худалдаж авах", strokes: 12, emoji: "🐮", example: "りんごを 買いました。", exampleReading: "Ringo wo kaimashita.", compounds: ["買い物 (かいもの)", "買う (かう)"] },
      { kanji: "飲", kunyomi: "の・む", onyomi: "イン", romaji: "nomu", english: "to drink (NOM-NOM!)", mongolian: "Уух", strokes: 12, emoji: "🧃", example: "つめたい ジュースを 飲みます。", exampleReading: "Tsumetai juusu wo nomimasu.", compounds: ["飲み物 (のみもの)", "飲む (のむ)"] },
      { kanji: "夏", kunyomi: "なつ", onyomi: "カ", romaji: "natsu", english: "summer (NUTS!)", mongolian: "Зун", strokes: 10, emoji: "🥥", example: "夏やすみに うみへ いこう！", exampleReading: "Natsuyasumi ni umi e ikou!", compounds: ["夏休み (なつやすみ)", "真夏 (まなつ)"] },
      { kanji: "冬", kunyomi: "ふゆ", onyomi: "トウ", romaji: "fuyu", english: "winter (PHEW!)", mongolian: "Өвөл", strokes: 5, emoji: "🐧", example: "冬は ゆきが ふります。", exampleReading: "Fuyu wa yuki ga furimasu.", compounds: ["冬休み (ふゆやすみ)", "真冬 (まふゆ)"] },
      { kanji: "猫", kunyomi: "ねこ", onyomi: "ビョウ", romaji: "neko", english: "cat (NECK bell!)", mongolian: "Муур", strokes: 11, emoji: "🐱", example: "かわいい 猫が ねています。", exampleReading: "Kawaii neko ga nete imasu.", compounds: ["子猫 (こねこ)", "黒猫 (くろねこ)"] },
      { kanji: "春", kunyomi: "はる", onyomi: "シュン", romaji: "haru", english: "spring (HELLO!)", mongolian: "Хавар", strokes: 9, emoji: "🌷", example: "春に さくらが さきます。", exampleReading: "Haru ni sakura ga sakimasu.", compounds: ["春休み (はるやすみ)", "春風 (はるかぜ)"] },
      { kanji: "走", kunyomi: "はし・る", onyomi: "ソウ", romaji: "hashiru", english: "to run (HURRY!)", mongolian: "Гүйх", strokes: 7, emoji: "🏃", example: "こうえんを 元気に 走ります！", exampleReading: "Kouen wo genki ni hashirimasu!", compounds: ["走る (はしる)", "競争 (きょうそう)"] },
      { kanji: "道", kunyomi: "みち", onyomi: "ドウ", romaji: "michi", english: "road / path (MEET!)", mongolian: "Зам", strokes: 12, emoji: "🛣️", example: "まっすぐな 道を あるこう。", exampleReading: "Massugu na michi wo arukou.", compounds: ["近道 (ちかみち)", "歩道 (ほどう)"] },
    ],
  },
];

export function getKanjiLevel(levelNum: number): KanjiLevel | undefined {
  return KANJI_LEVELS.find((l) => l.level === levelNum);
}
