import type { Row, Note } from "../drivingTest";

// Real-exam curated additions for Shalgalt 1 (ID 520)
export const FIGURE_NOS: number[] = [8];

export const ROWS: Row[] = [
  [1, "同乗者が車から降りるときは、後方から来る車に注意する必要はない。", "Зорчигч машинаас буух үед ар талаас ирж буй тээврийн хэрэгсэлд анхаарах шаардлагагүй.", false],
  [2, "高速道路は路面状態がよく安全なので、積荷の落下などについて気にする必要はない。", "Хурдны замын гадаргуу сайн бөгөөд аюулгүй тул ачсан ачаандаа санаа зовохгүй явж болно.", false],
  [3, "高速道路で車が故障して停止したときは、非常点滅表示灯をつけるか、停止表示器材を置くかのどちらか一方を行えばよい。", "Хурдны зам дээр машин эвдэрч зогссон үед ослын гэрлээ асаах эсвэл ослын гурвалжин тавих хоёрын аль нэгийг хийхэд хангалттай.", false],
  [4, "疲れているときは慎重に運転するため、交通事故は起きにくくなる。", "Ядарсан үед жолооч илүү анхааралтай явдаг тул зам тээврийн осол гарах нь бага байдаг.", false],
  [5, "チャイルドシートを正しく使用することは、事故時の被害を軽減するだけでなく、子どもが動いて運転の妨げになるのを防ぐ効果もある。", "Хүүхдийн суудлыг зөв хэрэглэх нь ослын үед хүүхдийн гэмтлийг бууруулахаас гадна хүүхэд хөдөлж жолоочийн жолоодлогод саад болохоос сэргийлнэ.", true],
  [6, "赤色の灯火の信号が表示されているときは、車は停止線を越えないようにその直前で停止しなければならない。", "Улаан гэрлэн дохио ассан үед тээврийн хэрэгсэл зогсох шугамыг давахгүйгээр түүний яг өмнө зогсох ёстой.", true],
  [7, "道路の曲がり角付近では、対向車がおらず見通しがよい場合であれば、徐行しなくてもよい。", "Мушгиа зам болон эргэлтийн орчимд өөдөөс ирэх машингүй, үзэгдэх орчин хязгаарлагдмал биш үед хурдаа хасахгүй байж болно.", false],
  [8, "図の標識は、この先の道路の幅が2.3メートルであることを表している。", "Зурагт үзүүлсэн тэмдэг нь урд талын замын өргөн 2.3 метр болохыг зааж байна.", false],
  [9, "大地震が発生して津波から避難場所へ避難するためやむを得ない場合は、道路の亀裂や陥没などに注意しながら自動車で避難することができる。", "Хүчтэй газар хөдөлж цунамигаас хорогдох байр руу дүрвэх зайлшгүй үед газрын хагарал, замын эвдрэл зэргийг тооцон анхаарч автомашинаар дүрвэж болно.", true],
];

export const NOTES: Note[] = [
  [[1], "同乗者が降りる際も、後方から来る車・二輪車・自転車などの安全を確かめてからドアを開けさせるのは運転者の責任である。", "Зорчигч буухаас өмнө ар талаас ирэх машин, мотоцикл, дугуйг заавал шалгаж аюулгүйгээр хаалга нээлгэх нь жолоочийн үүрэг."],
  [[2], "高速道路は高速走行による風圧や振動が大きく、積荷が落下すると重大事故につながるため、走行前に荷崩れ・飛散防止を必ず点検する。", "Хурдны замд өндөр хурд, салхины хүч их тул ачаа унавал ноцтой осол үүсгэнэ. Явахаас өмнө бэхэлгээг заавал шалгана."],
  [[3], "高速道路での故障停止時は、昼間でも停止表示器材（三角表示板）の設置が義務であり、夜間は非常点滅表示灯などと併用する。", "Хурдны замд эвдэрч зогсвол өдөр ч заавал ослын гурвалжин тавина; шөнө бол ослын гэрэл + ослын гурвалжин хоёуланг хэрэглэнэ."],
  [[4], "疲労すると注意力・判断力・視力が低下し、反応も遅れるため、かえって交通事故が起きやすくなる。", "Ядарсан үед анхаарал, хараа, хариу үйлдэл суларч осол гарах эрсдэл харин ч нэмэгддэг."],
  [[5], "チャイルドシートは衝突時の保護に加え、子どもが車内で動き回ってハンドル操作などの妨げになるのを防ぐ役割もある。", "Хүүхдийн суудал нь ослоос хамгаалахын зэрэгцээ хүүхэд хөдөлж жолооны хүрд татах, жолоодлогод саад болохоос сэргийлнэ."],
  [[6], "赤信号では停止線がある場合はその直前で、停止線を越えないように確実に停止しなければならない。", "Улаан гэрэлд зогсох шугамыг давахгүйгээр түүний яг өмнө бүрэн зогсох үүрэгтэй."],
  [[7], "道路の曲がり角付近は、見通しがよく対向車がいなくても法律で徐行義務が定められている。", "Замын эргэлтийн орчимд үзэгдэх орчин сайн, өөдөөс машингүй байсан ч хуулиар заавал удаашруулах (徐行) ёстой."],
  [[8], "この標識は道路の幅ではなく、「最大幅」の規制標識であり、積載物を含めた車両の幅が2.3mを超える車は通行できないことを表している。", "Энэ тэмдэг нь замын өргөн биш, «хамгийн их өргөн (最大幅)»-ий хязгаарлалт бөгөөд ачаатайгаа нийлээд өргөн нь 2.3 метрээс хэтэрсэн тээврийн хэрэгсэл нэвтрэх хориотойг заана."],
  [[9], "大地震時は原則として徒歩で避難するが、津波から避難するためやむを得ない場合は、道路の損壊・亀裂や歩行者に注意して車で避難することができる。", "Хүчтэй газар хөдлөлтийн үед зарчмын хувьд явганаар дүрвэдэг боловч цунамигаас дүрвэх зайлшгүй тохиолдолд замын хагарал, эвдрэл, явган зорчигчдод анхааран автомашинаар дүрвэж болно."],
];

export const EN: string[] = [
  "When a passenger gets out of a vehicle, there is no need to watch out for vehicles approaching from behind.",
  "Because expressway road surfaces are smooth and safe, you do not need to worry about your loaded cargo.",
  "When a vehicle breaks down and stops on an expressway, it is sufficient to either turn on hazard lights or place a warning triangle.",
  "Because tired drivers drive more carefully, traffic accidents are less likely to occur when fatigued.",
  "Properly using a child seat not only reduces injury in an accident, but also prevents the child from interfering with driving.",
  "When a red traffic signal is displayed, vehicles must stop right before the stop line without crossing over it.",
  "Near a curve or bend in the road, if there are no oncoming vehicles and visibility is unobstructed, you do not need to slow down.",
  "The sign shown in the figure indicates that the width of the road ahead is 2.3 meters.",
  "When a major earthquake occurs and evacuating from a tsunami to a shelter is unavoidable, you may evacuate by car while watching out for road cracks and damage.",
];

export const NOTES_EN: string[] = [
  "Before letting passengers exit, the driver must check behind for approaching cars, motorcycles, and bicycles.",
  "High speed and wind on expressways can dislodge cargo and cause fatal crashes; always check and secure loads before entering.",
  "On expressways, placing a warning triangle is mandatory even in daytime, and at night both hazard lights and a triangle are required.",
  "Fatigue impairs attention, vision, judgment, and reaction speed, significantly increasing accident risk.",
  "A properly secured child seat protects the child in a crash and keeps them from distracting or interfering with the driver.",
  "At a red signal, always come to a complete stop right before the stop line without crossing it.",
  "Slowing down near road bends/corners is legally required even when visibility is clear and there is no oncoming traffic.",
  "This sign does not show road width—it is a 'Maximum Width' regulatory sign banning vehicles wider than 2.3 m including cargo.",
  "While evacuating on foot is the general rule during a major earthquake, driving is allowed when unavoidable to escape a tsunami, while carefully watching for ground cracks, road damage, and pedestrians.",
];
