import { toRomaji } from "./romaji";

export interface HazardStatement { ja: string; romaji?: string; mn: string; en: string; answer: boolean }
export interface HazardQuestion { no: number; ja: string; romaji?: string; mn: string; en: string; statements: [HazardStatement, HazardStatement, HazardStatement]; explainJa?: string; explainRomaji?: string; explainMn?: string; explainEn?: string }

const RAW_HAZARD: HazardQuestion[] = [
  {
    no: 1,
    ja: "30km/hで進行しています。どのようなことに注意して運転しますか。",
    mn: "30 км/ц хурдтай явж байна. Юунд анхаарч жолоодох вэ?",
    en: "You are traveling at 30 km/h. What should you pay attention to while driving?",
    statements: [
      {
        ja: "自転車は片手運転のためバランスを崩し、自車の前方で転倒するかもしれないので、速度を落として自転車の動きに注意する。",
        mn: "Унадаг дугуйтай хүн нэг гараараа жолоодож яваа тул тэнцвэрээ алдаж, машины урд унаж магадгүй тул хурдаа хасаж унадаг дугуйны хөдөлгөөнд анхаарна.",
        en: "Because the cyclist is riding one-handed, they might lose their balance and fall in front of your vehicle, so reduce speed and watch the cyclist's movements.",
        answer: true,
      },
      {
        ja: "路面状況が悪いため、対向二輪車が転倒することもあるので、その動きに注意する。",
        mn: "Замын гадаргуугийн байдал муу байгаа тул өөдөөс ирж буй хоёр дугуйт унаж болзошгүй тул түүний хөдөлгөөнд анхаарна.",
        en: "Because the road surface is in poor condition, the oncoming motorcycle might fall over, so watch its movements closely.",
        answer: true,
      },
      {
        ja: "後続車に追突されないように、ブレーキペダルを早めに数回に分けて踏み、静かに停止する。",
        mn: "Арын машинд мөргүүлэхгүйн тулд тоормосны дөрөөг эртхэн хэд хэдэн удаа хувааж гишгээд зөөлөн зогсоно.",
        en: "To avoid being rear-ended by a following vehicle, press the brake pedal early in several steps and come to a gentle stop.",
        answer: true,
      },
    ],
    explainJa: "① かさをさしながら片手運転をしている自転車は、不安定でいつ転倒するかわからないので、十分注意すること。② 工事中などで路面状態の悪いところを走行している二輪車は、突然転倒することがある。また、自車線側が工事をしているので、対向車がいなくなるまで止まって待つこと。③ ブレーキを分けて踏み、ブレーキランプを点滅させることで、後続車に注意をうながす。",
    explainMn: "① Шүхэр барин нэг гараараа жолоодож яваа унадаг дугуй тогтворгүй бөгөөд хэзээ ч унаж магадгүй тул сайтар анхаарах хэрэгтэй. ② Замын ажил хийгдэж буй зэрэг гадаргуу муутай газраар яваа хоёр дугуйт гэнэт унах тохиолдол байдаг. Мөн өөрийн эгнээ талд замын ажил хийгдэж байгаа тул өөдөөс ирэх машин өнгөрч дуустал зогсож хүлээх хэрэгтэй. ③ Тоормосыг хувааж гишгэн тоормосны гэрлийг анивчуулснаар арын машинд анхааруулга өгнө.",
    explainEn: "1. A cyclist riding one-handed while holding an umbrella is unstable and could fall at any moment, so exercise extreme caution. 2. A motorcycle traveling over a poor road surface such as a construction zone may suddenly fall over. Also, because the construction is on your lane's side, stop and wait until oncoming traffic clears. 3. Pressing the brakes in several steps flashes the brake lights to alert following vehicles.",
  },
  {
    no: 2,
    ja: "30km/hで雪道を進行しています。どのようなことに注意して運転しますか。",
    mn: "30 км/ц хурдтайгаар цастай замаар явж байна. Юунд анхаарч жолоодох вэ?",
    en: "You are traveling at 30 km/h on a snowy road. What should you pay attention to while driving?",
    statements: [
      {
        ja: "白と赤のポールの外側は道路ではないので、対向車とのすれ違い場所に注意する。",
        mn: "Цагаан, улаан шонгийн гадна тал нь зам биш тул өөдөөс ирж буй машинтай зөрөх газраа анхаарна.",
        en: "The area outside the red-and-white poles is not part of the road, so pay attention to where you pass oncoming vehicles.",
        answer: true,
      },
      {
        ja: "自車はスタッドレスタイヤを装着しているので、普通の路面のときと同じように走行する。",
        mn: "Машин маань өвлийн дугуйтай тул энгийн замын гадаргуутай үеийнх шиг явна.",
        en: "Because your car is equipped with studless snow tires, drive just as you would on a normal road surface.",
        answer: false,
      },
      {
        ja: "対向車とすれ違うためにわだちから出るとき、横すべりすることがあるので、ハンドル操作に注意する。",
        mn: "Өөдөөс ирж буй машинтай зөрөхийн тулд дугуйн мөрнөөс гарах үед хажуу тийш гулгаж болзошгүй тул жолооны хүрдний удирдлагад анхаарна.",
        en: "When steering out of the ruts to pass an oncoming vehicle, your car may skid sideways, so be careful with your steering.",
        answer: true,
      },
    ],
    explainJa: "① 雪の多い地方では、積雪により路端がわからなくなるので、白と赤のポールで路端を示している。② スタッドレスタイヤを装着していても万全ではない。雪道では速度を下げ、車間距離を多めにとって十分注意して運転する。③ 速度を落として急ハンドルにならないように左に寄る。",
    explainMn: "① Цас их ордог бүс нутагт цаснаас болж замын ирмэг мэдэгдэхээ больдог тул цагаан, улаан шонгоор замын ирмэгийг заадаг. ② Өвлийн дугуй тавьсан байсан ч бүрэн аюулгүй гэсэн үг биш. Цастай замд хурдаа хасаж, машин хоорондын зайг ахиухан барьж маш анхааралтай жолоодно. ③ Хурдаа хасаж, жолооны хүрдийг огцом мушгихгүйгээр зүүн тал руугаа шахна.",
    explainEn: "1. In regions with heavy snowfall, snow accumulation obscures the edge of the road, so red-and-white poles mark the road edges. 2. Even with studless snow tires, safety is not guaranteed. On snowy roads, reduce speed, keep a longer following distance, and drive with great care. 3. Slow down and pull to the left gently so as not to steer abruptly.",
  },
  {
    no: 3,
    ja: "30km/hで未舗装路を進行しています。どのようなことに注意して運転しますか。",
    mn: "30 км/ц хурдтайгаар шороон замаар явж байна. Юунд анхаарч жолоодох вэ?",
    en: "You are traveling at 30 km/h on an unpaved road. What should you pay attention to while driving?",
    statements: [
      {
        ja: "路肩の崩れている場所を避けようとして二輪車が自車の前方に出てくるので、速度を落として二輪車を先に行かせる。",
        mn: "Замын хөвөө нурсан газраас тойрох гэж хоёр дугуйт машины урд орж ирэх тул хурдаа хасаж хоёр дугуйтыг түрүүлж явуулна.",
        en: "The motorcycle will move out in front of your vehicle to avoid the collapsed shoulder, so reduce speed and let the motorcycle go ahead.",
        answer: true,
      },
      {
        ja: "対向車より先に路肩の崩れた場所を通るため、速度を上げる。",
        mn: "Өөдөөс ирж буй машинаас түрүүлж замын хөвөө нурсан газрыг өнгөрөхийн тулд хурдаа нэмнэ.",
        en: "Increase speed to pass the collapsed section of the shoulder before the oncoming vehicle reaches it.",
        answer: false,
      },
      {
        ja: "対向車とすれ違ったあと、対向車の土ぼこりで視界が悪くなるかもしれないので、速度を落とす。",
        mn: "Өөдөөс ирж буй машинтай зөрсний дараа тэр машины босгосон шороо тоосноос болж үзэгдэх орчин муудаж магадгүй тул хурдаа хасна.",
        en: "After passing the oncoming vehicle, the dust cloud it raises may reduce visibility, so reduce speed.",
        answer: true,
      },
    ],
    explainJa: "① 自車の進路だけでなく、二輪車や対向車などの進路上の路面状態にも注意し、他車の動きを予測して走行する。② 未舗装路では、制動距離が長くなるので、むやみに速度を上げるのは危険。速度を下げるか、停止して対向車のあとに通過する。③ 対向車の後ろから、土ぼこりで見えなかった車が突然追い越しをしてくることもある。",
    explainMn: "① Зөвхөн өөрийн машины явах чиглэл төдийгүй хоёр дугуйт болон өөдөөс ирж буй машины зам дээрх гадаргуугийн байдалд ч анхаарч, бусад машины хөдөлгөөнийг урьдчилан таамаглаж явна. ② Шороон замд тоормосны зай уртасдаг тул бодлогогүйгээр хурд нэмэх нь аюултай. Хурдаа хасах эсвэл зогсож өөдөөс ирж буй машин өнгөрсний дараа гарна. ③ Өөдөөс ирж буй машины араас тоосонд халхлагдаж харагдаагүй машин гэнэт гүйцэж түрүүлэн гарч ирэх тохиолдол ч байдаг.",
    explainEn: "1. Pay attention not only to your own path but also to the road surface ahead of motorcycles and oncoming vehicles, and anticipate their movements. 2. On unpaved roads, braking distance is longer, so recklessly increasing speed is dangerous. Slow down or stop and pass after the oncoming vehicle. 3. Another vehicle hidden by the dust cloud behind the oncoming vehicle may suddenly pull out to overtake.",
  },
  {
    no: 4,
    ja: "20km/hで進行しています。どのようなことに注意して運転しますか。",
    mn: "20 км/ц хурдтай явж байна. Юунд анхаарч жолоодох вэ?",
    en: "You are traveling at 20 km/h. What should you pay attention to while driving?",
    statements: [
      {
        ja: "バスが急に発進するかもしれないので、徐行して動きに注意する。",
        mn: "Автобус гэнэт хөдөлж магадгүй тул удаан явж хөдөлгөөнд нь анхаарна.",
        en: "The bus might pull out suddenly, so drive at a crawl and watch its movements.",
        answer: true,
      },
      {
        ja: "こどもがバスの前から飛び出すかもしれないので、バスの側方を注意して徐行する。",
        mn: "Автобусны урдуур хүүхэд гэнэт гүйж гарч ирж магадгүй тул автобусны хажуу талд анхаарч удаан явна.",
        en: "A child might dart out from in front of the bus, so drive at a crawl while watching the side of the bus carefully.",
        answer: true,
      },
      {
        ja: "バスの側方に十分間隔がとれ、対向車もいないので、そのままの速度で進行する。",
        mn: "Автобусны хажуугаар хангалттай зай авч болохоор бөгөөд өөдөөс ирж буй машин байхгүй тул хурдаа өөрчлөлгүй чигээрээ явна.",
        en: "Since there is plenty of space beside the bus and no oncoming traffic, continue at your current speed.",
        answer: false,
      },
    ],
    explainJa: "① バスの運転者が、ハザードランプを消し忘れて発進することもある。② 反対側の歩道の母親に向かって、バスの前からこどもが急に飛び出すことがある。③ 児童・幼児などが乗り降りするために止まっている通学通園バスのそばを通るときは、徐行して安全を確かめる義務がある。",
    explainMn: "① Автобусны жолооч ослын гэрлээ унтраахаа мартаад хөдлөх тохиолдол ч байдаг. ② Эсрэг талын явган хүний зам дээрх ээж рүүгээ очихоор автобусны урдуур хүүхэд гэнэт гүйж гарч ирэх тохиолдол байдаг. ③ Хүүхэд бууж, суухын тулд зогсож байгаа сургууль, цэцэрлэгийн автобусны хажуугаар өнгөрөхдөө удаан явж аюулгүй байдлыг магадлах үүрэгтэй.",
    explainEn: "1. The bus driver might pull away having forgotten to turn off the hazard lamps. 2. A child might suddenly dart out from in front of the bus toward their mother on the opposite sidewalk. 3. When passing by a school or kindergarten bus stopped for children to board or alight, you are legally required to drive at a crawl and confirm safety.",
  },
  {
    no: 5,
    ja: "40km/hで進行しています。どのようなことに注意して運転しますか。",
    mn: "40 км/ц хурдтай явж байна. Юунд анхаарч жолоодох вэ?",
    en: "You are traveling at 40 km/h. What should you pay attention to while driving?",
    statements: [
      {
        ja: "トレーラーの左側は十分通れるので、そのままの速度で進行する。",
        mn: "Чиргүүлтэй машины зүүн талаар хангалттай багтаж гарах тул хурдаа өөрчлөлгүй чигээрээ явна.",
        en: "There is plenty of room to pass on the left side of the trailer, so continue at your current speed.",
        answer: false,
      },
      {
        ja: "トレーラーは、右折するとき左に寄せてからまがることがあるので、速度を落としトレーラーの動きに注意する。",
        mn: "Чиргүүлтэй машин баруун гар тийш эргэхдээ эхлээд зүүн тийш дарж байгаад эргэх тохиолдол байдаг тул хурдаа хасаж чиргүүлтэй машины хөдөлгөөнд анхаарна.",
        en: "When turning right, a trailer sometimes swings to the left first before turning, so reduce speed and watch the trailer's movements.",
        answer: true,
      },
      {
        ja: "トレーラーのかげから対向車が右折してくるかもしれないので、速度を落として進行する。",
        mn: "Чиргүүлтэй машины цаанаас өөдөөс ирж буй машин баруун гар тийш эргэж гарч ирж магадгүй тул хурдаа хасаж явна.",
        en: "An oncoming vehicle might turn right from behind the trailer, so reduce speed as you proceed.",
        answer: true,
      },
    ],
    explainJa: "①② トレーラーは、右左折するとき車の前部を反対側に寄せてからまがることがある。トレーラーのタイヤの動きなどにも注意し、車の動きを予測して、安全な間隔がとれるよう注意すること。③ 対向右折車が死角にいることを予測し、注意して進行する。",
    explainMn: "①② Чиргүүлтэй машин баруун, зүүн гар тийш эргэхдээ машины урд хэсгийг эсрэг тал руу дарж байгаад эргэх тохиолдол байдаг. Чиргүүлтэй машины дугуйны хөдөлгөөн зэрэгт ч анхаарч, машины хөдөлгөөнийг урьдчилан таамаглан аюулгүй зай барихад анхаарах хэрэгтэй. ③ Өөдөөс ирж баруун эргэх машин харагдахгүй бүсэд байгааг урьдчилан тооцоолж, анхааралтай явна.",
    explainEn: "1 & 2. When turning left or right, a trailer may swing its front end toward the opposite side before turning. Watch the movement of the trailer's tires, anticipate its path, and make sure to keep a safe distance. 3. Anticipate that an oncoming right-turning vehicle may be hidden in the blind spot, and proceed with caution.",
  },
  {
    no: 6,
    ja: "高速道路の本線車道に進入するため、加速車線を60km/hで進行しています。どのようなことに注意して運転しますか。",
    mn: "Хурдны замын үндсэн зорчих хэсэг рүү орохоор хурд авах эгнээгээр 60 км/ц хурдтай явж байна. Юунд анхаарч жолоодох вэ?",
    en: "You are traveling at 60 km/h in the acceleration lane to merge into the main through lanes of an expressway. What should you pay attention to while driving?",
    statements: [
      {
        ja: "バックミラーの死角に他の車がいるかもしれないので、顔を向けて右後方を確認する。",
        mn: "Толины харагдахгүй бүсэд өөр машин байж магадгүй тул толгойгоо эргүүлж баруун хойд талаа шалгана.",
        en: "Another vehicle might be in your rearview mirror's blind spot, so turn your head to check to the right rear.",
        answer: true,
      },
      {
        ja: "本線車道の後方に車がきているので、加速して急いで本線車道に進入する。",
        mn: "Үндсэн зорчих хэсгийн хойноос машин ирж яваа тул хурдаа нэмж яаралтай үндсэн зорчих хэсэг рүү орно.",
        en: "A vehicle is approaching from behind in the main through lane, so accelerate and hurry into the main through lane.",
        answer: false,
      },
      {
        ja: "本線車道の後方に車がきているので、アクセルペダルを戻し、その車の後ろに進入するタイミングをはかる。",
        mn: "Үндсэн зорчих хэсгийн хойноос машин ирж яваа тул хаазны дөрөөг суллаж, тэр машины араас орох тохиромжтой мөчийг тааруулна.",
        en: "A vehicle is approaching from behind in the main through lane, so ease off the accelerator and time your merge behind that vehicle.",
        answer: true,
      },
    ],
    explainJa: "① バックミラーだけで判断すると、死角にいる車と接触事故を起こすおそれがあるので、必ず直接目視をする。②③ 本線車道の車を通過させながら合流するタイミングをはかり、本線車道を走行する車の切れ目を見つけて加速しながら合流する。あわてて合流すると、安全確認が不確実であったり、加速が不十分なこともあるので危険。",
    explainMn: "① Зөвхөн толиороо баримжаалж шийдвэл харагдахгүй бүсэд яваа машинтай шүргэлцэх осол гаргах аюултай тул заавал нүдээрээ шууд харж шалгана. ②③ Үндсэн зорчих хэсгийн машиныг өнгөрүүлэнгээ нийлэх мөчөө тааруулж, үндсэн замаар яваа машинуудын сиймхийг олж хурдаа авангаа нийлнэ. Яарч сандран нийлбэл аюулгүй байдлыг дутуу шалгах эсвэл хурдаа хангалттай авч чадахгүй байх аюултай.",
    explainEn: "1. Relying solely on mirrors risks a collision with a vehicle in your blind spot, so always check directly with your own eyes. 2 & 3. Time your merge while letting vehicles in the main lane pass, find a gap in traffic, and accelerate smoothly as you merge. Rushing to merge is dangerous because safety checks may be incomplete or acceleration insufficient.",
  },
  {
    no: 7,
    ja: "80km/hで高速道路を進行しています。次の出口で本線車道から離脱します。どのようなことに注意して運転しますか。",
    mn: "80 км/ц хурдтайгаар хурдны замаар явж байна. Дараагийн гарцаар үндсэн зорчих хэсгээс гарна. Юунд анхаарч жолоодох вэ?",
    en: "You are traveling on an expressway at 80 km/h and will exit the main through lane at the next exit. What should you pay attention to while driving?",
    statements: [
      {
        ja: "後続車に次の出口で出ることを知らせるため、合図を出す時期に注意する。",
        mn: "Арын машинд дараагийн гарцаар гарахаа мэдэгдэхийн тулд дохио өгөх цаг хугацаандаа анхаарна.",
        en: "Pay attention to the timing of your turn signal so that following vehicles know you will take the next exit.",
        answer: true,
      },
      {
        ja: "後続車に追突されないようにブレーキを断続して使い、減速車線に入る前にあらかじめ速度を下げておく。",
        mn: "Арын машинд мөргүүлэхгүйн тулд тоормосыг тасалдуулж гишгэн, хурд сааруулах эгнээнд орохоос өмнө хурдаа урьдчилан хасна.",
        en: "To avoid being rear-ended by a following vehicle, apply the brakes intermittently and reduce speed in advance before entering the deceleration lane.",
        answer: false,
      },
      {
        ja: "出口までまだ距離があるので、後続車との距離をあけるため加速する。",
        mn: "Гарц хүртэл зай байгаа тул арын машинаас зайгаа холдуулахын тулд хурдаа нэмнэ.",
        en: "Because there is still some distance to the exit, accelerate to increase the distance from the following vehicle.",
        answer: false,
      },
    ],
    explainJa: "① 目的の出口の500m手前の標識を通過したら、合図を出す時期を考えておき、出し遅れないように注意する。② 本線車道走行中のブレーキ操作は、危険を避けるときなど最小限にし、「減速車線」を利用して、速度計に注意しながら指定された速度まで落とす。③ 目的の出口まで2kmの範囲では、不必要な加速や追い越しなどはしてはいけない。",
    explainMn: "① Гарцын өмнөх 500 м-ийн тэмдгийг өнгөрмөгц дохио өгөх хугацаагаа тооцоолж, оройтуулахгүй байхад анхаарна. ② Үндсэн зорчих хэсгээр явж байх үед аюулаас зайлсхийхээс бусад тохиолдолд тоормос гишгэхийг хамгийн бага хэмжээнд байлгаж, «хурд сааруулах эгнээ»-г ашиглан хурд хэмжигчээ харж тогтоосон хурд хүртэл бууруулна. ③ Очих гарц хүртэл 2 км-ийн зайд шаардлагагүй хурд нэмэх болон гүйцэж түрүүлэх зэрэг үйлдэл хийж болохгүй.",
    explainEn: "1. Once you pass the sign 500 m before your exit, prepare to signal so that you do not signal too late. 2. Keep braking on the main through lanes to an absolute minimum (such as to avoid danger), and use the deceleration lane to slow down to the designated speed while checking your speedometer. 3. Within 2 km of your intended exit, refrain from unnecessary acceleration or overtaking.",
  },
  {
    no: 8,
    ja: "前車に続いて40km/hで進行しています。どのようなことに注意して運転しますか。",
    mn: "Урд талын машины араас даган 40 км/ц хурдтай явж байна. Юунд анхаарч жолоодох вэ?",
    en: "You are following the vehicle ahead at 40 km/h. What should you pay attention to while driving?",
    statements: [
      {
        ja: "信号が黄に変わると前車が急に停止するかもしれないので、信号と前車の動きに注意して進行する。",
        mn: "Гэрэл дохио шар болж солигдоход урд талын машин гэнэт зогсож магадгүй тул гэрэл дохио болон урд талын машины хөдөлгөөнд анхаарч явна.",
        en: "If the traffic light turns yellow, the vehicle ahead might stop suddenly, so watch both the traffic light and the vehicle ahead as you proceed.",
        answer: true,
      },
      {
        ja: "後続車が追い越してくるかもしれないので、バックミラーにも注意して進行する。",
        mn: "Арын машин гүйцэж түрүүлж магадгүй тул арын толиндоо мөн анхаарч явна.",
        en: "A following vehicle might overtake you, so also keep an eye on your rearview mirrors as you proceed.",
        answer: true,
      },
      {
        ja: "後続車に追突されないように前車との車間距離をつめる。",
        mn: "Арын машинд мөргүүлэхгүйн тулд урд талын машинтай хоорондын зайгаа ойртуулна.",
        en: "Close the following distance to the vehicle ahead so as not to be rear-ended by the vehicle behind you.",
        answer: false,
      },
    ],
    explainJa: "① かなり手前から信号が青であれば、まもなく黄に変わることを予測して進行する。② 走行中は前方だけでなく、後方の状況や後車の動きにも注意が必要。③ 前車が急に停止しても追突しないよう、安全な車間距離を保って進行する。",
    explainMn: "① Нэлээд наанаас гэрэл дохио ногоон байсан бол удахгүй шар болж солигдохыг урьдчилан тооцоолж явна. ② Замд явах үедээ зөвхөн урд тал төдийгүй ар талын нөхцөл байдал болон арын машины хөдөлгөөнд ч анхаарах шаардлагатай. ③ Урд талын машин гэнэт зогссон ч араас нь мөргөхгүй байхаар хоорондын аюулгүй зай барьж явна.",
    explainEn: "1. If the traffic light has been green since well before you approached, anticipate that it will soon turn yellow. 2. While driving, pay attention not only ahead but also to conditions behind you and the movements of following vehicles. 3. Maintain a safe following distance so you will not rear-end the vehicle ahead even if it stops suddenly.",
  },
  {
    no: 9,
    ja: "30km/hで坂を上っています。どのようなことに注意して運転しますか。",
    mn: "30 км/ц хурдтайгаар өгсүүр замаар өгсөж явна. Юунд анхаарч жолоодох вэ?",
    en: "You are riding uphill at 30 km/h. What should you pay attention to while driving?",
    statements: [
      {
        ja: "坂の途中で止まってしまわないように、減速チェンジして急加速する。",
        mn: "Өгсүүр замын дунд зогсчихгүйн тулд араагаа хүндрүүлж огцом хурд авна.",
        en: "Downshift and accelerate rapidly so that you do not stall halfway up the hill.",
        answer: false,
      },
      {
        ja: "対向車が追い越しのため急に現れるかもしれないので、坂の頂上に注意して進行する。",
        mn: "Өөдөөс ирж буй машин гүйцэж түрүүлэхээр гэнэт гарч ирж магадгүй тул өгсүүр замын орой хэсэгт анхаарч явна.",
        en: "An oncoming vehicle might suddenly appear while overtaking, so watch the crest of the hill carefully as you proceed.",
        answer: true,
      },
      {
        ja: "前方に駐車車両があるかもしれないので、徐行して進行する。",
        mn: "Урд зогсож буй машин байж магадгүй тул удаан явна.",
        en: "There might be a parked vehicle ahead beyond the crest, so drive at a crawl as you proceed.",
        answer: true,
      },
    ],
    explainJa: "① 速度が落ちていくようであれば、減速チェンジをするが、むやみに加速してはいけない。②③ 坂の頂上の前方は見通しが悪いので、対向車を追い越す車や駐車車両など、いろいろな危険発見が遅れることがある。上り坂の頂上付近は「徐行場所」と覚えておこう。",
    explainMn: "① Хурд саарч байвал араагаа хүндрүүлж солих боловч бодлогогүйгээр хурдаа нэмж болохгүй. ②③ Өгсүүр замын оройн цаадах зам харагддаггүй тул өөдөөс ирж буй машиныг гүйцэж түрүүлж буй машин болон зогсож буй машин зэрэг элдэв аюулыг оройтож харах эрсдэлтэй. Өгсүүр замын орой орчим нь «удаан явах газар» гэдгийг тогтоож аваарай.",
    explainEn: "1. If your speed drops, downshift to a lower gear, but do not accelerate recklessly. 2 & 3. Because visibility beyond the crest of a hill is poor, you may be late in spotting hazards such as an oncoming vehicle overtaking or a parked vehicle. Remember that near the top of an uphill slope is a mandatory slow-down (crawl) zone.",
  },
  {
    no: 10,
    ja: "30km/hで進行しています。どのようなことに注意して運転しますか。",
    mn: "30 км/ц хурдтай явж байна. Юунд анхаарч жолоодох вэ?",
    en: "You are traveling at 30 km/h. What should you pay attention to while driving?",
    statements: [
      {
        ja: "登下校中のこどもは歩道にいて危険はないので、そのまま進行する。",
        mn: "Сургуульдаа ирж, буцаж яваа хүүхдүүд явган хүний зам дээр байгаа тул аюулгүй гэж үзээд чигээрээ явна.",
        en: "The children commuting to or from school are on the sidewalk and pose no danger, so continue as you are.",
        answer: false,
      },
      {
        ja: "こどもが車道に飛び出してくるかもしれないので、徐行してこどもの動きに注意する。",
        mn: "Хүүхэд авто зам руу гэнэт гүйж гарч ирж магадгүй тул удаан явж хүүхдүүдийн хөдөлгөөнд анхаарна.",
        en: "A child might dart out into the roadway, so drive at a crawl and watch the children's movements.",
        answer: true,
      },
      {
        ja: "両側のこどもとの間に安全な間隔をあけて徐行して進行する。",
        mn: "Хоёр талын хүүхдүүдээс аюулгүй зай барьж удаан явна.",
        en: "Keep a safe lateral distance from the children on both sides and proceed at a crawl.",
        answer: true,
      },
    ],
    explainJa: "①②③ こどもが集団で登下校しているような場合は、歩道を通行していても話に夢中になったりして車に気づかず、ふざけあって突然車道に飛び出してくることがある。こどもが集団で通行しているそばを通るときは、一時停止か徐行をし、安全な間隔を保てるような走行位置を選ぶこと。",
    explainMn: "①②③ Хүүхдүүд олуулаа сургуульдаа ирж, буцаж яваа үед явган хүний замаар явж байсан ч яриандаа улайран машиныг анзаарахгүй байх, хоорондоо тоглож ноцолдоод гэнэт авто зам руу гүйж гарч ирэх тохиолдол байдаг. Олуулаа яваа хүүхдүүдийн хажуугаар өнгөрөхдөө түр зогсох эсвэл удаан явж, аюулгүй зай барихуйц байрлалыг сонгож явах хэрэгтэй.",
    explainEn: "1, 2 & 3. When children are commuting to or from school in groups, even if they are on the sidewalk, they may become absorbed in conversation, fail to notice approaching vehicles, or horse around and suddenly dart into the roadway. When passing by groups of children, either stop or drive at a crawl and choose a road position that maintains a safe distance from them.",
  },
];

export const HAZARD: HazardQuestion[] = RAW_HAZARD.map((q) => ({
  ...q,
  romaji: toRomaji(q.ja),
  explainRomaji: toRomaji(q.explainJa),
  statements: q.statements.map((s) => ({
    ...s,
    romaji: toRomaji(s.ja),
  })) as [HazardStatement, HazardStatement, HazardStatement],
}));
