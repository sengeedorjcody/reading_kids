export type PracticalSeverity = "critical" | "important" | "tip";

export interface PracticalTip {
  id: string;
  severity: PracticalSeverity;
  titleMn: string;
  ja: string;
  romaji: string;
  detailMn: string;
  stepsMn?: string[];
}

export interface PracticalSection {
  id: string;
  icon: string;
  titleMn: string;
  ja: string;
  romaji: string;
  tips: PracticalTip[];
}

export interface ExaminerPhrase {
  ja: string;
  romaji: string;
  mn: string;
}

export const PRACTICAL_SECTIONS: PracticalSection[] = [
  {
    id: "stop",
    icon: "🛑",
    titleMn: "«Зогс» (止まれ) тэмдэг ба түр зогсолт",
    ja: "一時停止（止まれ）",
    romaji: "Ichiji teishi (Tomare)",
    tips: [
      {
        id: "stop-head-turn",
        severity: "critical",
        titleMn: "«Зогс» дээр зогсоод толгойгоо эргүүлж харах ЁСТОЙ юу? — ТИЙМ, ЗААВАЛ!",
        ja: "止まれで必ず頭を大きく動かして左右確認",
        romaji: "Tomare de kanarazu atama o ookiku ugokashite sayuu kakunin",
        detailMn:
          "Японы практик шалгалтад нүдээ гүйлгэж харах нь ХАНГАЛТГҮЙ. Шалгагч таны толгойн хөдөлгөөнийг харж оноо өгдөг тул зогссоны дараа толгойгоо зүүн, баруун тийш тод, мэдэгдэхүйц эргүүлж шалгах ёстой.",
        stepsMn: [
          "Зогсох шугамын (停止線) яг өмнө машины урд хэсгийг шугам давуулахгүйгээр БҮРЭН зогсоно (хөдөлгөөн 0 болж ~3 секунд хүлээнэ).",
          "Толгойгоо ЗҮҮН → БАРУУН → дахин ЗҮҮН тийш тод эргүүлж хөндлөн замыг шалгана.",
          "Хэрэв булангаас хөндлөн зам сайн харагдахгүй байвал шугамын өмнө бүрэн зогссоны дараа аажмаар урагш ахиж дахин зогсоод (二段階停止) урагш тонгойж зүүн, баруун тийш толгойгоо эргүүлж шалгаад хөдөлнө.",
        ],
      },
      {
        id: "stop-line",
        severity: "critical",
        titleMn: "Зогсох шугам дээр дугуй эсвэл бампер гаргаж болохгүй",
        ja: "停止線の手前で完全に停止する",
        romaji: "Teishisen no temae de kanzen ni teishi suru",
        detailMn:
          "Машины урд бампер зогсох шугамыг давбал эсвэл бүрэн зогсолгүй удаашраад өнгөрвөл «一時不停止» буюу шууд шалгалтаас унах (一発中止) эрсдэлтэй.",
      },
    ],
  },
  {
    id: "boarding",
    icon: "🚗",
    titleMn: "Машинд суух ба хөдлөх",
    ja: "乗車と発進の手順",
    romaji: "Jousha to hasshin no tejun",
    tips: [
      {
        id: "board-around",
        severity: "important",
        titleMn: "Машинд суухаасаа өмнө урд, хойд доогуур шалгана",
        ja: "乗車前の車体前後・下回りの安全確認",
        romaji: "Jousha mae no shatai zengo / shitamawari no anzen kakunin",
        detailMn:
          "Шалгалт машинд ойртох мөчөөс эхэлдэг. Машины урд болон хойд доогуур тонгойж хараад, жолоочийн хаалга нээхийн өмнө ар талын хөдөлгөөнийг толгойгоо эргүүлж шалгана.",
        stepsMn: [
          "Машины урд болон ард тонгойж доогуур нь шалгана.",
          "Хаалга нээхийн өмнө ар талыг толгой эргүүлж шалгана.",
          "Хурдан суугаад хаалгаа хагас хааж түр зогсоод дахин хүчтэй хаана (2 үе шаттай).",
          "Хаалгаа түгжих (доорх lock), суудал тохируулах, дотор болон 2 хажуу толио гараар хүрч шалгах, суудлын бүс зүүх.",
        ],
      },
      {
        id: "board-start",
        severity: "important",
        titleMn: "Хөдлөхийн өмнөх дараалал (発進)",
        ja: "右合図 → ミラー → 右後方の目視確認 → 発進",
        romaji: "Migi aizu → mirā → migi kouhou no mokushi kakunin → hasshin",
        detailMn:
          "Тоормос гишгэж хөдөлгүүр асаагаад араагаа D-д оруулж, гар тоормосоо буулгана. Дараа нь шууд хөдөлж болохгүй!",
        stepsMn: [
          "Баруун дохио (ウインカー) асаана.",
          "Дотор толь → баруун хажуу толь харна.",
          "Толгойгоо баруун мөр давуулан эргүүлж сохор бүсийг нүдээрээ шалгана (目視確認).",
          "Аюулгүй бол зөөлөн хөдөлж, замдаа ормогц дохиогоо унтраана.",
        ],
      },
    ],
  },
  {
    id: "checks",
    icon: "👀",
    titleMn: "Толгой эргүүлж шалгах ба Дохио өгөх (安全確認)",
    ja: "安全確認・目視・合図",
    romaji: "Anzen kakunin / Mokushi / Aizu",
    tips: [
      {
        id: "check-exaggerate",
        severity: "critical",
        titleMn: "Шалгагчид харагдахаар толгойгоо тод хөдөлгө",
        ja: "目線だけでなく、顔と頭をしっかり動かす",
        romaji: "Mesen dake de naku, kao to atama o shikkari ugokasu",
        detailMn:
          "Нүдээ л толь руу хөдөлгөвөл шалгагч анзаарахгүй тул оноо хасна. Толь харахдаа эрүүгээ, сохор бүс шалгахдаа мөр давуулан толгойгоо тод эргүүлж харуул.",
      },
      {
        id: "check-left-turn",
        severity: "critical",
        titleMn: "Зүүн эргэх (左折) — «Хавчигдах» шалгалт (巻き込み確認)",
        ja: "30m手前で左合図 → 幅寄せ → 左後方の巻き込み確認",
        romaji: "30m temae de hidari aizu → habayose → hidari kouhou no makikomi kakunin",
        detailMn:
          "Зүүн эргэхээс 30 метрийн өмнө дохио өгч зүүн захад (≤50 см) шахна. Яг эргэхийн өмнө ЗҮҮН МӨР ДАВУУЛАН толгойгоо эргүүлж дугуй, мопед байгаа эсэхийг заавал шалгана!",
        stepsMn: [
          "Дотор толь → зүүн толь → зүүн дохио (эргэхээс 30м өмнө).",
          "Зүүн мөр давуулан шалгаад замын зүүн захад ≤50 см зайтай шахна (хашлага шүргэхгүй).",
          "Хурдаа сааруулж (徐行), яг эргэхийн өмнө дахин зүүн мөр давуулан шалгана (巻き込み確認).",
          "Уулзварын зүүн ирмэгийг дагаж жижиг тойргоор зүүн эргэнэ.",
        ],
      },
      {
        id: "check-right-turn",
        severity: "critical",
        titleMn: "Баруун эргэх (右折) ба төв цэг",
        ja: "30m手前で右合図 → 中央寄り → 交差点中心のすぐ内側を通過",
        romaji: "30m temae de migi aizu → chuuou yori → kousaten chuushin no sugu uchigawa o tsuuka",
        detailMn:
          "Баруун эргэхдээ эхлээд төв шугам руу шахаж, уулзварын төвийн тэмдгийн (ромбо/төв цэг) ЯГ ДОТОР ТАЛААР өнгөрч эргэнэ. Төвийн дотор оролгүй эрт огтолж эргэвэл (ショートカット) оноо хасна!",
        stepsMn: [
          "Дотор толь → баруун толь → баруун дохио (30м өмнө) → баруун мөр давуулж шалгаад төв шугамд шахна.",
          "Эсрэг чиглэлийн чигээрээ явах болон зүүн эргэх машинд заавал зам тавьж өгнө.",
          "Уулзварын төвийн цэгийн яг дотор талаар аажуухан баруун эргэж, эргэх чиглэлийн зүүн эгнээ рүү орно.",
        ],
      },
      {
        id: "check-lane-change",
        severity: "important",
        titleMn: "Эгнээ солихдоо дохио өгөөд 3 секунд хүлээнэ",
        ja: "進路変更は合図を出してから3秒後に開始",
        romaji: "Shinro henkou wa aizu o dashite kara 3-byou go ni kaishi",
        detailMn:
          "Дохио асаамагцаа шууд жолоо мушгиж болохгүй. Дараалал: Дотор толь → хажуу толь → дохио асаах → 3 секунд хүлээх → мөр давуулан нүдээр шалгах → эгнээ солих.",
      },
    ],
  },
  {
    id: "driving",
    icon: "↪️",
    titleMn: "Байрлал, Хурд, S-муруй ба Кранк",
    ja: "通行位置・速度・S字・クランク",
    romaji: "Tsuukou ichi / Sokudo / S-ji / Kuranku",
    tips: [
      {
        id: "drive-keep-left",
        severity: "important",
        titleMn: "Үргэлж ЗҮҮН тал барьж яв (キープレフト)",
        ja: "道路の左側（左端から約0.5〜1m）を走行する",
        romaji: "Douro no hidarigawa (hidarihashi kara yaku 0.5–1m) o soukou suru",
        detailMn:
          "Замын голд эсвэл төв шугамд хэт ойр явбал «通行帯違反 / キープレフト違反» гэж оноо хасна. Зүүн ирмэгээс ойролцоогоор 0.5–1 метрийн зайтай яв.",
      },
      {
        id: "drive-speed",
        severity: "important",
        titleMn: "Шулуун замд заасан хурдад хүрч яв (メリハリ運転)",
        ja: "直線では指示速度（40km/hなど）までしっかり加速",
        romaji: "Chokusen de wa shiji sokudo (40km/h nado) made shikkari kasoku",
        detailMn:
          "Хэт болгоомжлоод 20–25 км/ц-аар гэлдрээд байвал шалгагч жолоодох чадваргүй гэж үзнэ. Шулуун хэсэгт 40 км/ц (заасан хурд) хүртэл итгэлтэй хурдасгаад, эргэлтийн өмнө зөөлөн удаашруул.",
      },
      {
        id: "drive-s-crank",
        severity: "critical",
        titleMn: "S-муруй (S字) ба Кранк (クランク) — шүргэх гээд байвал ухарч зас!",
        ja: "脱輪しそうなら無理せず停止して切り返し",
        romaji: "Datsurin shi sou nara muri sezu teishi shite kirikaeshi",
        detailMn:
          "Хашлага дээр дугуй гарвал (脱輪) шууд унах эрсдэлтэй. Харин шүргэхээс өмнө зогсоод 1 удаа ухарч засах (切り返し) нь оноо ХАСАХГҮЙ! Ухрахдаа заавал ар талыг толгой эргүүлж шалгана.",
        stepsMn: [
          "Маш удаан (хагас тоормос / creep хурд) орно.",
          "Дотор дугуйн зөрүүг (内輪差) бодолцож эргэлтийн гадна талаас бага зэрэг өргөн орж эргүүлнэ.",
          "Шүргэх гээд байвал шууд зогсоод, араа R, ар талыг толгой эргүүлж шалгаад бага зэрэг ухарч засна.",
        ],
      },
      {
        id: "drive-blind-intersection",
        severity: "important",
        titleMn: "Үзэгдэх орчин муутай уулзварт удаашруулж зүүн/баруун хар",
        ja: "見通しの悪い交差点では徐行して左右確認",
        romaji: "Mitooshi no warui kousaten de wa jokou shite sayuu kakunin",
        detailMn:
          "Гэрлэн дохио, 止まれ байхгүй байсан ч хажуу тийш харагдахгүй уулзварт хурдаа хасаж (徐行) толгойгоо зүүн, баруун эргүүлж шалгана.",
      },
    ],
  },
  {
    id: "obstacles",
    icon: "🚧",
    titleMn: "Саад тойрох ба Төмөр замын гарам",
    ja: "障害物回避と踏切通過",
    romaji: "Shougaibutsu kaihi to fumikiri tsuuka",
    tips: [
      {
        id: "obs-bypass",
        severity: "important",
        titleMn: "Зогссон машин / саадыг тойрох дараалал",
        ja: "障害物の手前で右合図・安全確認 → 1m以上あけて通過 → 左合図で戻る",
        romaji: "Shougaibutsu no temae de migi aizu / anzen kakunin → 1m ijou akete tsuuka → hidari aizu de modoru",
        detailMn:
          "Саадтай хэт тулж очоод огцом тойрч болохгүй. Өөдөөс машин ирж байвал саадны өмнө зогсож зам тавьж өгнө.",
        stepsMn: [
          "Эртхэн баруун дохио (3 сек) → толь + баруун мөр давуулж шалгана.",
          "Сааднаас хажуугийн зайг 1 метрээс дээш үлдээж тойрно.",
          "Тойрч дуусаад зүүн дохио → толь + зүүн мөр давуулж шалгаад зүүн эгнээндээ орно.",
        ],
      },
      {
        id: "obs-railroad",
        severity: "critical",
        titleMn: "Төмөр замын гарам (踏切) — цонхоо нээж сонсоно!",
        ja: "踏切の手前で一時停止 → 窓を開けて目と耳で左右確認",
        romaji: "Fumikiri no temae de ichiji teishi → mado o akete me to mimi de sayuu kakunin",
        detailMn:
          "Гармын зогсох шугамын өмнө бүрэн зогсож, жолоочийн цонхоо нээн толгойгоо зүүн, баруун тийш эргүүлж галт тэрэгний дууг сонсож, нүдээр харж шалгана. Гарам дотор араа солихгүйгээр нэг дор гарна.",
      },
    ],
  },
  {
    id: "finish",
    icon: "🏁",
    titleMn: "Барианд зогсох ба Машинаас буух",
    ja: "発着点での停止と降車",
    romaji: "Hatchakuten de no teishi to kousha",
    tips: [
      {
        id: "fin-stop",
        severity: "important",
        titleMn: "Шон (ポール)-д тааруулж зогсох",
        ja: "左合図 → 安全確認 → 左端30cm以内に寄せてポールに合わせて停止",
        romaji: "Hidari aizu → anzen kakunin → hidarihashi 30cm inai ni yosete pōru ni awasete teishi",
        detailMn:
          "Зүүн дохио өгч, толь + зүүн мөр давуулж шалгаад замын зүүн захаас ≤30 см зайтай, заасан шонд урд бамперийг тааруулж зогсоно.",
      },
      {
        id: "fin-exit",
        severity: "critical",
        titleMn: "Буух хүртэл шалгалт дуусаагүй!",
        ja: "サイドブレーキ → P → エンジン停止 → 後方確認 → 2段階でドアを開けて降車",
        romaji: "Saido burēki → P → enjin teishi → kouhou kakunin → 2-dankai de doa o akete kousha",
        detailMn:
          "Маш олон хүн зогсчихоод тайвшраад ар талыг шалгалгүй хаалгаа шууд онгойлгож оноо алддаг!",
        stepsMn: [
          "Гар тоормос татна → арааг P болгоно → хөдөлгүүр унтраана.",
          "Суудлын бүсээ тайлна.",
          "Толь болон толгойгоо БАРУУН ХОЙШ эргүүлж ар талаас машин, дугуй ирж байгаа эсэхийг шалгана.",
          "Хаалгаа бага зэрэг (10–15 см) нээж дахин ар талыг шалгаад бууж, хаалгаа зөөлөн хаана.",
        ],
      },
    ],
  },
  {
    id: "fail",
    icon: "❌",
    titleMn: "Шууд унах (一発中止) ноцтой алдаанууд",
    ja: "試験中止（一発不合格）になる主な行為",
    romaji: "Shiken chuushi (ippatsu fugoukaku) ni naru omo na koui",
    tips: [
      {
        id: "fail-list",
        severity: "critical",
        titleMn: "Эдгээрийн аль нэгийг хийвэл шалгалт шууд зогсоно",
        ja: "信号無視・一時不停止・脱輪・逆走・補助ブレーキ・歩行者妨害",
        romaji: "Shingou mushi / Ichiji futeishi / Datsurin / Gyakusou / Hojo burēki / Hokousha bougai",
        detailMn:
          "Жижиг оноо хасалт (5–10 оноо) нийлээд 70 онооноос доош орвол унадаг бол доорх алдаанууд ганц удаад шууд шалгалтыг зогсооно:",
        stepsMn: [
          "Улаан гэрэл эсвэл шар гэрлээр зогсож болох байтал дайрч гарах (信号無視).",
          "«Зогс» (止まれ) тэмдэг болон төмөр замын гарам дээр бүрэн зогсохгүй өнгөрөх (一時不停止).",
          "Хашлага давах, дугуй унах эсвэл шон мөргөх (脱輪・接触).",
          "Замын баруун (эсрэг) урсгал руу шалтгаангүй орох (逆走).",
          "Шалгагч аюулаас сэргийлж туслах тоормос гишгэх эсвэл жолоо барих (補助ブレーキ).",
          "Явган хүний гарцаар гарах гэж буй хүнд зам тавьж өгөхгүй өнгөрөх (歩行者妨害).",
        ],
      },
    ],
  },
];

export const EXAMINER_PHRASES: ExaminerPhrase[] = [
  { ja: "発進してください。", romaji: "Hasshin shite kudasai.", mn: "Хөдөлнө үү." },
  { ja: "次の交差点を右折してください。", romaji: "Tsugi no kousaten o usetsu shite kudasai.", mn: "Дараагийн уулзвараар баруун эргэнэ үү." },
  { ja: "次の交差点を左折してください。", romaji: "Tsugi no kousaten o sasetsu shite kudasai.", mn: "Дараагийн уулзвараар зүүн эргэнэ үү." },
  { ja: "まっすぐ（直進）行ってください。", romaji: "Massugu (chokushin) itte kudasai.", mn: "Чигээрээ явна уу." },
  { ja: "40キロまで出してください。", romaji: "40 kiro made dashite kudasai.", mn: "Цагт 40 км хүртэл хурдасгана уу." },
  { ja: "S字に入ってください。", romaji: "Esu-ji ni haitte kudasai.", mn: "S-муруй руу орно уу." },
  { ja: "クランクに入ってください。", romaji: "Kuranku ni haitte kudasai.", mn: "Кранк (Г-хэлбэрийн эргэлт) руу орно уу." },
  { ja: "あそこのポールの前で止めてください。", romaji: "Asoko no pōru no mae de tomete kudasai.", mn: "Тэр шонгийн өмнө зогсооно уу." },
  { ja: "ここで終了です。降りてください。", romaji: "Koko de shuuryou desu. Orite kudasai.", mn: "Энд дууслаа. Бууна уу." },
];
