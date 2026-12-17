import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, "..");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    val = val.replace(/\\n$/, "").trim();
    out[m[1]] = val;
  }
  return out;
}

const env = { ...loadEnvFile(path.join(rootDir, ".env")), ...loadEnvFile(path.join(rootDir, ".env.local")) };
const MONGODB_URI = process.env.MONGODB_URI || env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI not found");
  process.exit(1);
}

const TRANSLATIONS_BY_TITLE = {
  "うみへの ながい たび (3)": [
    { romaji: "“Umi wa docchi datta kashira.”", mongolian: "«Далай аль зүгт байсан бол оо.»" },
    { romaji: "Hyakunichi chikaku mo aruite koko ni yatte kite,", mongolian: "Бараг зуун өдөр алхаж энд хүрч ирээд," },
    { romaji: "fukai ana o hotta.", mongolian: "гүн нүх (ичээ) ухсан." },
    { romaji: "Futari o unda. Futari o sodateta.", mongolian: "Хоёр бамбаруушаа төрүүлсэн. Хоёуланг нь өсгөсөн." },
    { romaji: "Mizu shika nomenakatta kaasanguma wa,", mongolian: "Зөвхөн ус л ууж чадаж байсан ээж баавгай," },
    { romaji: "sorosoro umi e modoranai to,", mongolian: "удахгүй далай руу буцахгүй бол," },
    { romaji: "karada ga motanaku naru.", mongolian: "бие нь тэсэхээ болино." },
    { romaji: "Yuki no ue ni uzukumari, kaasanguma wa", mongolian: "Цасан дээр бөөгнөрч суугаад ээж баавгай" },
    { romaji: "jitto mimi o sumashi,", mongolian: "чимээгүйхэн чих тавин чагнаж," },
    { romaji: "me o tojiru.", mongolian: "нүдээ аниа." },
    { romaji: "Umi kara no kaze no oto demo kikitorou to shite iru you ni.", mongolian: "Далайгаас ирэх салхины чимээг ч гэсэн сонсож ялгах гэж байгаа мэт." },
    { romaji: "Umi kara no kasuka na kaori demo kagitorou to shite iru you ni.", mongolian: "Далайгаас ирэх бүдэгхэн үнэрийг ч гэсэн мэдрэх гэж байгаа мэт." },
  ],
  "うみへの ながい たび (4)": [
    { romaji: "Soshite aru hi, kaasanguma wa futari o tsurete tabidatta.", mongolian: "Тэгээд нэгэн өдөр ээж баавгай хоёр бамбаруушаа дагуулан аянд гарлаа." },
    { romaji: "Yuki no hara o, komakana yuki ga tobu naka o massugu ni aruku.", mongolian: "Цасан талыг, нарийн цас хийсэх дундуур эгц шулуун алхана." },
    { romaji: "Umi da to omotte iru hou ni mukatte, tadatada massugu ni aruku.", mongolian: "Далай байгаа гэж бодсон зүг рүүгээ чиглэн зөвхөн урагшаа шулуун алхана." },
    { romaji: "“Okurecha dame. Shikkari tsuite kuru no.”", mongolian: "«Хоцорч болохгүй шүү. Сайн дагаж яваарай.»" },
    { romaji: "Kaasanguma wa, kyoudai o hagemashinagara arukitsuzukeru.", mongolian: "Ээж баавгай ах дүү хоёрыг зоригжуулсаар цааш үргэлжлүүлэн алхана." },
  ],
  "うみへの ながい たび (5)": [
    { romaji: "Fui ni, dekkai osuguma ga sugata o arawashita.", mongolian: "Гэнэт аварга том эр баавгай гарч ирлээ." },
    { romaji: "Sore demo kaasanguma wa, omoikitte, sono manmae ni tachifusagaru.", mongolian: "Тийм боловч ээж баавгай зориг шулуудан яг өмнө нь зам хаан зогсов." },
    { romaji: "“Nanika you kai, e?”", mongolian: "«Юун хэрэг гараа вэ, аан?»" },
    { romaji: "“Unnya. Uufu...”", mongolian: "«Үгүй ээ. Өө, хмм...»" },
    { romaji: "Kawaii koguma to mesuguma o mikakete, choito itazurashitaku natte ita.", mongolian: "Хөөрхөн бамбаруушнууд болон эм баавгайг хараад жаахан шогломоор санагдсан байжээ." },
    { romaji: "Sore ga, hahaguma no anmari sugoi ikioi ni, tajitaji to natte shimatta.", mongolian: "Гэтэл эх баавгайн дэндүү сүртэй байдлаас болоод сандарч ухарчихлаа." },
    { romaji: "“Nara, sassato oyuki yo. Saa.”", mongolian: "«Тийм бол хурдхан явж үз. Алив!»" },
  ],
  "うみへの ながい たび (6)": [
    { romaji: "Kaasanguma no omoi wa, machigatte inakatta.", mongolian: "Ээж баавгайн мэдрэмж андуураагүй байлаа." },
    { romaji: "Natsukashii nami no oto. Shiokaze no nioi.", mongolian: "Дотор дулаацуулам танил давалгааны чимээ. Далайн салхины үнэр." },
    { romaji: "Umi da. Umi ni modotte kita no da.", mongolian: "Далай байна! Далайдаа буцаад ирлээ." },
    { romaji: "“Koko ga umi da yo. Omaetachi ga korekara kurasu tokoro. Shikkari oyogi o oboeru n da. Sorekara, esatori mo ne.”", mongolian: "«Энэ бол далай шүү дээ. Та хоёрын одооноос хойш амьдрах газар. Сэлэхийг сайн сурах хэрэгтэй шүү. Бас хоол олж идэхийг ч гэсэн.»" },
    { romaji: "Kyoudai wa, umarete hajimete miru umi no hirosa ni me o mihatta.", mongolian: "Ах дүү хоёр төрснөөсөө хойш анх удаа харж буй далайн уудам өргөнийг хараад нүдээ том болгон гайхлаа." },
    { romaji: "Sorekara, sorotte ookiku unazuita.", mongolian: "Тэгээд хоёулаа зэрэг гүн толгой дохилоо." },
    { romaji: "“Un.”", mongolian: "«За.»" },
  ],
  "うみへの ながい たび (7)": [
    { romaji: "Sorekara, ninen han bakari ga sugiru.", mongolian: "Түүнээс хойш хоёр жил хагас орчим хугацаа өнгөрлөө." },
    { romaji: "Kyoudai wa, aoi ookina umi o aite ni, sukusuku sodatta.", mongolian: "Ах дүү хоёр цэнхэр уудам далайтай ханьсан эрүүл саруул хурдан өсөж торнилоо." },
    { romaji: "Esatori mo umaku nari, oishii azarashi mo tappuri totte, mou ichininmae da.", mongolian: "Ан хийж хоол олохдоо ч чадварлаг болж, амттай далайн хав ч элбэг барьж чаддаг, аль хэдийн бие даасан том болжээ." },
    { romaji: "Yoku nemuri, okiru to futari de fuzakeai, umi e haitte shikkari oyogi, yoku tabete wa hinatabokko mo yukkuri to.", mongolian: "Сайтар унтаж, сэрэхээрээ хоёулаа тоглож ноцолдон, далайд орж сайхан сэлж, цадталаа идсэнийхээ дараа наранд тайван ээнэ." },
    { romaji: "Kono you ni shite, nanbyaku nanzen mo no shirokuma no oyako ga, kita no umi de, kyou mo kurashite iru...", mongolian: "Ийнхүү олон зуу, олон мянган цагаан баавгайн ээж үрс хойд зүгийн далайд өнөөдөр ч амьдарч байна..." },
  ],
  "トトと タコ ③": [
    { romaji: "Shibaraku oyoide iru to, “Kyaa, tasukete.” to iu koe ga kikoete kimashita.", mongolian: "Хэсэг сэлж явтал «Яанаа, туслаарай!» гэх дуу сонсогдлоо." },
    { romaji: "Koe no suru hou e itte miru to, tako ga me o gyutto tojite, uzukumatte imashita.", mongolian: "Дуу гарсан зүг рүү очоод хартал нэг наймаалж нүдээ тас аниад бөөгнөрч сууж байлаа." },
    { romaji: "Tako wa, jibun no haita sumi o, jibun no me ni kakete shimatta no desu.", mongolian: "Наймаалж өөрийнхөө цацсан бэхийг санамсаргүй өөрийнхөө нүд рүү цацчихсан байжээ." },
    { romaji: "Nanimo mienakute, komatte imashita.", mongolian: "Юу ч харж чадахгүй болоод ихэд сандран тэвдэж байлаа." },
    { romaji: "Toto wa, kame no ojiisan kara moratta hankachi o omoidashimashita.", mongolian: "Тото яст мэлхий өвөөгөөс авсан нусны алчуураа саналаа." },
    { romaji: "Soshite, tako no me no mawari o sotto fuite agemashita.", mongolian: "Тэгээд наймаалжны нүдний эргэн тойрныг зөөлхөн арчиж өглөө." },
    { romaji: "Tako wa, orei ni, kirakira hikaru kirei na shinju o kuremashita.", mongolian: "Наймаалж талархлаа илэрхийлж гялалзан гэрэлтэх гоё сувд бэлэглэлээ." },
  ],
};

await mongoose.connect(MONGODB_URI);

const BellaReading =
  mongoose.models.BellaReading ||
  mongoose.model(
    "BellaReading",
    new mongoose.Schema({}, { strict: false, timestamps: true }),
    "bellareadings"
  );

for (const [title, lines] of Object.entries(TRANSLATIONS_BY_TITLE)) {
  const doc = await BellaReading.findOne({ title });
  if (!doc) {
    console.log(`Skipped (not found): ${title}`);
    continue;
  }
  const sentences = (doc.sentences || []).map((s, i) => ({
    ...(s.toObject ? s.toObject() : s),
    romaji: lines[i]?.romaji ?? s.romaji,
    mongolian: lines[i]?.mongolian ?? s.mongolian,
  }));
  await BellaReading.updateOne({ _id: doc._id }, { $set: { sentences } });
  console.log(`Updated ${title}: ${sentences.length} sentences`);
}

await mongoose.disconnect();
