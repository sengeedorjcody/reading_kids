import type { Row, Note } from "../drivingTest";

// Karimen Practice Test #5 (New)
export const FIGURE_NOS: number[] = [2, 6, 9, 11, 16, 18, 19, 24, 27, 38, 40, 41, 42];

export const ROWS: Row[] = [
  [2, "図のような交差点では、B車はA車に道を譲る必要はない。", "Зураг дахь уулзварт Б машин нь А машинд зам тавьж өгөх шаардлагагүй.", true],
  [3, "仮運転免許で運転練習をするときは、助手席に運転できる人が乗っていれば、経験のある運転者である必要はない。", "Түр жолооны үнэмлэхтэй дадлага хийхдээ хажуугийн суудалд жолоодох эрхтэй хүн суусан бол туршлагатай жолооч байх шаардлагагүй.", false],
  [6, "図の標識のある道路では、対向車がなく安全を確認できれば他の車を追い越すことができる。", "Зураг дахь тэмдэгтэй замд өөдөөс ирэх машин байхгүй, аюулгүй байдлыг шалгаж чадвал бусад машиныг гүйцэж түрүүлж болно.", false],
  [9, "図のような道路では、A車線を走行している車はB車線に進路を変更することができる。", "Зураг дахь шиг замд А эгнээгээр яваа машин Б эгнээ рүү чиглэлээ өөрчилж болно.", true],
  [11, "図のような障害物で見通しの悪い交差点を通行するとき、A車は徐行して通過しなければならない。", "Зураг дахь шиг саадтай, үзэгдэх орчин муутай уулзвараар нэвтрэхдээ А машин удаан явж өнгөрөх ёстой.", false],
  [16, "図の標識は、前方に学校・幼稚園・保育所などがあることを表している。", "Зураг дахь тэмдэг нь урд талд сургууль, цэцэрлэг, ясли байгааг илэрхийлж байна.", false],
  [17, "横断歩道やその直前で停止している車があるときは、その側方を通って前方に出る前に一時停止しなければならない。", "Явган хүний гарц болон түүний яг өмнө зогсож буй машин байвал хажуугаар нь өнгөрч урд нь гарахын өмнө заавал түр зогсох ёстой.", true],
  [18, "図のA車線を走行している車は、交差点で進路を変更したり直進したりすることはできない。", "Зураг дахь А эгнээгээр яваа машин уулзварт эгнээгээ солих эсвэл чигээрээ явж болохгүй.", true],
  [19, "図の標識のある区間に近づいたときは、後方の車に注意しながら徐々に右側へ寄らなければならない。", "Зураг дахь тэмдэгтэй хэсэгт ойртохдоо арын машинд анхаарч аажмаар баруун тийш шилжих ёстой.", true],
  [22, "こう配の急な下り坂では、他の車や原動機付自転車を追い越すことができる。", "Огцом уруу замд бусад автомашин болон мопедыг гүйцэж түрүүлж болно.", false],
  [24, "車は青色の矢印の方向に進むことができ、右向きの青矢印のときは右折や転回をすることができる。", "Тээврийн хэрэгсэл ногоон сум заасан чиглэлд хөдөлж болох бөгөөд баруун тийш заасан ногоон сумаар баруун эргэх болон буцаж эргэж болно.", true],
  [27, "図の標識のある場所では、追い越しのために道路の右側部分にはみ出してはならない。", "Зураг дахь тэмдэгтэй газарт гүйцэж түрүүлэхийн тулд замын баруун хэсэг рүү гарч болохгүй.", true],
  [37, "徐行とは、車がいつでもすぐに停止できるような速度で進行することをいい、通常時速10キロメートル以下である。", "Удаан явах (жөкоо) гэдэг нь хэдийд ч шууд зогсож чадах хурдаар явахыг хэлэх бөгөөд ерөнхийдөө цагт 10 километрээс бага хурд байна.", true],
  [38, "図の標識は「歩行者横断禁止」を表している。", "Зураг дахь тэмдэг нь «Явган зорчигч зам хөндлөн гарах хориотой» гэсэн утгыг илэрхийлж байна.", true],
  [39, "自動車を運転するときは、運転免許証に記載された条件を守らなければならない。", "Автомашин жолоодохдоо жолооны үнэмлэх дээр заасан нөхцөл шаардлагыг заавал биелүүлэх ёстой.", true],
  [40, "図の標示のある場所では、車の駐停車が禁止されている。", "Зураг дахь тэмдэглэгээтэй газарт тээврийн хэрэгсэл түр болон удаан зогсохыг хориглоно.", false],
  [41, "道路の右側にあるガソリンスタンドに入るため、図の矢印のように道路の左端から右折して中央線を横切った。", "Замын баруун талд байрлах шатахуун түгээх станц руу орохын тулд зураг дахь сум шиг замын зүүн захаас баруун эргэж төв шугамыг хөндлөн гарсан.", false],
  [42, "図のような信号のときは、歩行者・車・路面電車は他の交通に注意して進行することができる。", "Зураг дахь гэрлэн дохионы үед явган зорчигч, тээврийн хэрэгсэл, трамвай бусад хөдөлгөөнд анхаарч цааш явж болно.", true],
  [47, "雨の日に道路工事現場の鉄板の上で安全に停止するためには、急ブレーキをかけるとよい。", "Бороотой өдөр замын засварын төмөр хавтан дээр аюулгүй зогсохын тулд огцом тоормос гишгэвэл зохино.", false],
];

export const NOTES: Note[] = [
  [[2], "B車が走行している道路は中央線が貫通する優先道路のため、A車がB車に道を譲る。", "Б машины зам нь давуу эрхтэй гол зам тул А машин зам тавина."],
  [[3], "仮免許の同乗者は、その車を運転できる第一種免許を通算3年以上受けている人または第二種免許を受けている人でなければならない。", "Түр үнэмлэхтэй дадлагад 1-р зэргийн үнэмлэхийг 3+ жил эзэмшсэн эсвэл 2-р зэргийн үнэмлэхтэй хүн хамт суух ёстой."],
  [[9], "白色の破線側から黄色の実線側への進路変更は認められている。", "Цагаан тасархай шугамын талаас үргэлжилсэн шар шугамын тал руу эгнээ сольж болно."],
  [[11], "A車には一時停止の規制があるため、徐行ではなく一時停止しなければならない。", "А машины өмнө зогсох тэмдэг байгаа тул зөвхөн удаашрах биш, бүрэн түр зогсоно."],
  [[16], "図の標識は「自転車横断帯」の指示標識である。", "Энэ нь «Унадаг дугуйн гарц» тэмдэг бөгөөд сургуулийн тэмдэг биш."],
  [[22], "こう配の急な下り坂は追い越し禁止場所であり、原動機付自転車も追い越せない。", "Огцом уруу зам нь гүйцэж түрүүлэх хориотой газар тул мопедыг ч гүйцэж болохгүй."],
  [[40], "縁石の黄色の破線は「駐車禁止」であり、停車は禁止されていない。", "Хашлагын тасархай шар шугам нь зөвхөн «Удаан зогсох хориотой» бөгөөд түр зогсож болно."],
  [[41], "右側の施設に入るために右折するときは、左端からではなくあらかじめ道路の中央に寄ってから右折する。", "Баруун талын байгууламж руу орохдоо зүүн захаас биш, урьдчилан замын төвд шахаж эргэнэ."],
  [[47], "雨にぬれた鉄板は非常にすべりやすいため、急ブレーキをかけるとスリップして危険である。", "Бороонд норсон төмөр хавтан маш гулгамтгай тул огцом тоормосолбол гулгаж осолдох аюултай."],
];

export const EN: string[] = [
  "Car B does not need to give way to car A.",
  "For a learner with a learner's permit to practice driving, a driver needs to be in the passenger seat; there are no requirements to be an experienced driver.",
  "On the road with this sign, you can overtake other cars if there are no oncoming vehicles and you can confirm safety.",
  "The car traveling in lane A can change its course to lane B.",
  "Car A in the figure should proceed slowly while it passes the intersection with poor visibility due to obstacles.",
  "This sign means that there are schools, kindergartens, or a day nursery ahead.",
  "If there is a car stopping at or before a crosswalk, you must stop before you pass the vehicle.",
  "The car in lane A in this figure cannot change lanes or go straight at the intersection.",
  "When you approach the section of the road indicated by this traffic sign, you must gradually move toward the right side while exercising caution with the vehicles behind you.",
  "You can overtake other cars and mopeds on a steep downhill.",
  "Vehicles can proceed in the direction indicated by the green arrow. When the green arrow indicates to the right, it is possible to turn right or make a U-turn.",
  "You cannot enter the right side of the road in order to overtake where there is this sign.",
  "The term \"slow down\" refers to reducing speed to a speed at which the vehicle can come to an immediate stop at any time, which usually means driving at a speed of less than 10km/h.",
  "A traffic sign shown in the figure indicates \"crossing by pedestrians prohibited\".",
  "You must fulfill the requirements for driving as stated in your driver's license.",
  "Vehicles must not park or stop here.",
  "To enter the gas station located on the right side of the road, you made a right turn from the far left side of the road and crossed the center line to enter the establishment as indicated by the arrow.",
  "Pedestrians, vehicles, and streetcars/trams may proceed carefully by paying attention to other traffic.",
  "On a rainy day, to stop safely on a steel plate at a roadwork site, it is better to apply brakes suddenly.",
];

export const NOTES_EN: string[] = [
  "Car B is on the priority road (continuous center line), so car A must yield to car B.",
  "A supervising passenger for a learner's permit must have held a Class 1 license for 3+ years or hold a Class 2 license.",
  "Changing lanes from the white dashed line side to the solid yellow line side is permitted.",
  "Car A faces a Stop regulation, so it must come to a complete stop, not merely slow down.",
  "This sign indicates a Bicycle Crossing Zone, not a school or kindergarten.",
  "Steep downhill slopes are no-overtaking zones; overtaking mopeds is also prohibited.",
  "A dashed yellow curb marking indicates No Parking only; brief stopping is permitted.",
  "To turn right into a roadside facility, move close to the center of the road first, not from the far left edge.",
  "Wet steel plates at roadwork sites are extremely slippery; braking suddenly causes skidding.",
];
