import type { Row, Note } from "../drivingTest";

// Karimen Practice Test #3 (New)
export const FIGURE_NOS: number[] = [1, 2, 3, 10, 11, 31, 33, 34, 46];

export const ROWS: Row[] = [
  [1, "図のような運転者の手信号は、徐行または停止することを表している。", "Зураг дахь жолоочийн гар дохио нь удаашруулах эсвэл зогсохыг илэрхийлж байна.", false],
  [2, "図のような信号に対面する車は、停止して他の交通に注意しなければならない。", "Зурагт үзүүлсэн гэрлэн дохионы өмнө яваа тээврийн хэрэгсэл зогсоод бусад хөдөлгөөнд анхаарах ёстой.", false],
  [3, "図のような路面標示は、駐停車が禁止されている場所であることを示している。", "Зураг дахь замын тэмдэглэгээ нь түр болон удаан зогсохыг хориглосон газар болохыг зааж байна.", true],
  [5, "原動機付自転車免許を受けている人は、原動機付自転車と小型特殊自動車を運転することができる。", "Мопедын жолооны үнэмлэхтэй хүн мопед болон жижиг тусгай зориулалтын автомашин жолоодож болно.", false],
  [10, "図の標識は、追い越しのための右側部分はみ出し通行禁止を表している。", "Зураг дахь тэмдэг нь гүйцэж түрүүлэхийн тулд замын баруун хэсэг рүү гарч зорчихыг хориглосон болохыг илэрхийлнэ.", false],
  [11, "図の標識は、前方に大きな交差点があることを表している。", "Зураг дахь тэмдэг нь урд талд том уулзвар байгааг илэрхийлж байна.", false],
  [31, "図のような見通しの悪い交差点を通行するとき、B車は徐行しなければならない。", "Зураг дахь шиг үзэгдэх орчин муутай уулзвараар нэвтрэхдээ Б машин хурдаа хасаж удаан явах ёстой.", true],
  [32, "こどもがひとりで歩いているときは、警音器を鳴らしてできるだけ速く通過するとよい。", "Хүүхэд ганцаараа алхаж байвал дуут дохио дуугаргаж аль болох хурдан өнгөрвөл зохино.", false],
  [33, "図の標識は、近くに横断歩道があることを表している。", "Зураг дахь тэмдэг нь ойролцоо явган хүний гарц байгааг илэрхийлж байна.", true],
  [34, "図の標示のある場所では、車の駐停車が禁止されている。", "Зураг дахь тэмдэглэгээтэй газарт тээврийн хэрэгсэл түр болон удаан зогсохыг хориглоно.", false],
  [35, "停留所で止まっている路線バスに追いついたときは、バスが発進するまで後ろで待たなければならない。", "Буудал дээр зогсож буй чиглэлийн автобусанд гүйцэж очвол автобус хөдлөх хүртэл ард нь хүлээх ёстой.", false],
  [46, "図の標識のある場所では、車は転回することが禁止されている。", "Зураг дахь тэмдэгтэй газарт тээврийн хэрэгсэл буцаж эргэхийг хориглоно.", true],
  [47, "同乗者が乗り降りするとき、ドアの開閉の安全を確かめる必要はない。", "Зорчигчид бууж суух үед хаалга нээх, хаах аюулгүй байдлыг шалгах шаардлагагүй.", false],
];

export const NOTES: Note[] = [
  [[1], "右腕を車外に水平に出す合図は右折・転回・右進路変更の合図であり、徐行・停止ではない。", "Баруун гараа хэвтээ сунгах нь баруун эргэх, буцаж эргэх дохио бөгөөд удаашруулах/зогсох биш."],
  [[2], "黄色の点滅信号では一時停止の義務はなく、他の交通に注意して進行できる。", "Анивчсан шар гэрэлд заавал зогсох үүрэггүй, бусад хөдөлгөөнд анхаарч цааш явна."],
  [[5], "原付免許で運転できるのは一般原動機付自転車のみであり、小型特殊自動車は運転できない。", "Мопедын үнэмлэхээр зөвхөн мопед жолоодно, жижиг тусгай машин жолоодож болохгүй."],
  [[10], "図の標識は「車両通行止め」であり、「追越しのための右側部分はみ出し通行禁止」ではない。", "Энэ нь «Тээврийн хэрэгсэл зорчих хориотой» тэмдэг юм."],
  [[11], "図の標識は「優先道路」を表している。", "Энэ нь «Давуу эрхтэй зам» гэсэн тэмдэг юм."],
  [[32], "こどもがひとりで歩いているときは、一時停止か徐行をして安全に通行させなければならない。", "Хүүхэд ганцаараа явж байвал түр зогсох эсвэл удаашруулан аюулгүй өнгөрүүлнэ."],
  [[35], "停留所で止まっている路線バスが発進の合図をしていないときは、安全を確認して側方を通過できる。", "Буудал дээр зогсож буй автобус хөдлөх дохио өгөөгүй бол аюулгүй байдлыг шалгаад хажуугаар нь өнгөрч болно."],
  [[47], "同乗者が乗り降りする際も、運転者は周囲の安全を確かめてドアを開閉させる責任がある。", "Зорчигч бууж суухад жолооч орчны аюулгүй байдлыг шалгаж хаалга нээлгэх үүрэгтэй."],
];

export const EN: string[] = [
  "A hand signal by a driver as shown in the figure indicates that the vehicle will slow down or stop.",
  "A vehicle facing this traffic light must stop and watch for traffic.",
  "A pavement marking as shown in the figure indicates the location where vehicles must not stop or park.",
  "A person who has a license for a moped can drive a moped and a light-duty special vehicle.",
  "The traffic sign indicates that proceeding on the right side of the road for the purpose of overtaking is prohibited.",
  "A traffic sign as shown in the figure indicates that there is a large intersection ahead.",
  "Car B must slow down when it passes the intersection with poor visibility as shown in the picture.",
  "When a child is walking unattended, the car should sound the horn and pass as fast as possible.",
  "Indicates a pedestrian crossing nearby.",
  "Vehicles are prohibited from stopping or parking.",
  "When you catch up with a route bus which has stopped at a bus station, you must wait behind the bus until it starts forward.",
  "Vehicles are prohibited from making a U-turn.",
  "It is not necessary to ensure the safety of opening and closing the door when passengers get in or out of the vehicle.",
];

export const NOTES_EN: string[] = [
  "Extending the right arm horizontally outside the car signals a right turn, U-turn, or right lane change, not slowing down or stopping.",
  "At a flashing yellow traffic light, vehicles do not have to stop; they proceed while watching other traffic.",
  "A moped license covers only general mopeds, not small special motor vehicles.",
  "This sign means 'Closed to Vehicles,' not 'No crossing into the right side to overtake.'",
  "This sign indicates a 'Priority Road.'",
  "When a child is walking alone, you must stop temporarily or slow down to let them pass safely.",
  "When a stopped route bus has not signaled to pull out, you may pass alongside it after checking safety.",
  "Drivers are responsible for checking surrounding safety before passengers open or close car doors.",
];
