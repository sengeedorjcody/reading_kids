#!/usr/bin/env node
// Uploads cropped logo images to AWS S3 under logos/<slug>.jpg and upserts
// LogoItem documents into MongoDB.
//
// Usage:
//   node --env-file=.env.local scripts/seed-logos.mjs --dir <cropped_dir>
//   node --env-file=.env.local scripts/seed-logos.mjs --dir <cropped_dir> --skip-upload

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import mongoose from "mongoose";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const {
  AWS_REGION,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  S3_BUCKET_NAME,
  MONGODB_URI,
} = process.env;

const args = process.argv.slice(2);
const skipUpload = args.includes("--skip-upload");
const dirIdx = args.indexOf("--dir");
const croppedDir =
  dirIdx !== -1 && args[dirIdx + 1]
    ? args[dirIdx + 1]
    : join(process.cwd(), "geminiImages");

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in env");
  process.exit(1);
}

if (
  !skipUpload &&
  (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !S3_BUCKET_NAME)
) {
  console.error("Missing AWS_* / S3_BUCKET_NAME in env");
  process.exit(1);
}

const s3 = new S3Client({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
  },
});

const KanjiBreakdownSchema = new mongoose.Schema(
  {
    char: { type: String, required: true },
    reading: { type: String, required: true },
    meaning: { type: String, required: true },
  },
  { _id: false }
);

const LogoKanjiHotspotSchema = new mongoose.Schema(
  {
    kanji: { type: String, required: true },
    reading: { type: String, required: true },
    romaji: { type: String },
    translation: { type: String, required: true },
    explanation: { type: String, required: true },
    breakdown: [KanjiBreakdownSchema],
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { _id: false }
);

const LogoItemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    titleJapanese: { type: String, required: true },
    category: {
      type: String,
      enum: ["product", "shop", "clinic", "sign", "other"],
      default: "other",
    },
    description: { type: String },
    imageUrl: { type: String, required: true },
    s3Key: { type: String },
    imageWidth: { type: Number },
    imageHeight: { type: Number },
    hotspots: [LogoKanjiHotspotSchema],
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const LogoItem =
  mongoose.models.LogoItem || mongoose.model("LogoItem", LogoItemSchema);

const LOGOS = [
  {
    slug: "lec-chouatsu",
    order: 1,
    category: "product",
    title: "LEC Хэт зузаан нойтон салфетка",
    titleJapanese: "超厚 ウエットシート",
    description:
      "Японы LEC брэндийн шал болон гадаргуу арчих хэт зузаан, угаалгын бодисгүй нойтон салфетканы савлагаа.",
    imageWidth: 1200,
    imageHeight: 698,
    hotspots: [
      {
        kanji: "超厚",
        reading: "ちょうあつ",
        romaji: "chouatsu",
        translation: "Хэт зузаан / Маш зузаан",
        explanation:
          "Энгийн салфетканаас 1.5 дахин зузаан бөгөөд амархан урагдахгүй, их талбай арчих чадвартай гэдгийг онцолсон үг.",
        breakdown: [
          { char: "超", reading: "ちょう / こえる", meaning: "хэт, давах, маш" },
          { char: "厚", reading: "あつい / こう", meaning: "зузаан" },
        ],
        x: 31,
        y: 35,
        width: 34,
        height: 27,
      },
      {
        kanji: "拭ける",
        reading: "ふける",
        romaji: "fukeru",
        translation: "Арчиж чадах / Арчих боломжтой",
        explanation:
          "「たっぷり拭ける！」 буюу 'Хангалттай их арчиж болно!' гэсэн утгаар хэрэглэгдсэн. 拭く (арчих) үйл үгийн боломжит хэлбэр.",
        breakdown: [{ char: "拭", reading: "ふく / しょく", meaning: "арчих" }],
        x: 52,
        y: 24,
        width: 15,
        height: 11,
      },
      {
        kanji: "共同開発",
        reading: "きょうどうかいはつ",
        romaji: "kyoudou kaihatsu",
        translation: "Хамтарсан хөгжүүлэлт",
        explanation:
          "Хоёр брэнд буюу баг хамтран шинэ бүтээгдэхүүн зохион бүтээснийг илэрхийлнэ.",
        breakdown: [
          { char: "共", reading: "きょう / とも", meaning: "хамт" },
          { char: "同", reading: "どう / おなじ", meaning: "ижил, нэг" },
          { char: "開", reading: "かい / ひらく", meaning: "нээх" },
          { char: "発", reading: "はつ", meaning: "гаргах, үүсгэх" },
        ],
        x: 17,
        y: 30,
        width: 14,
        height: 9,
      },
      {
        kanji: "洗剤不使用",
        reading: "せんざいふしよう",
        romaji: "senzai fushiyou",
        translation: "Угаалгын бодис ашиглаагүй",
        explanation:
          "Химийн угаалгын бодис ороогүй тул хүүхэд, гэрийн тэжээвэр амьтантай айлд аюулгүй гэсэн анхааруулга тэмдэг.",
        breakdown: [
          { char: "洗", reading: "せん / あらう", meaning: "угаах" },
          { char: "剤", reading: "ざい", meaning: "бодис, эм" },
          { char: "不", reading: "ふ", meaning: "үгүй, биш" },
          { char: "使", reading: "し / つかう", meaning: "ашиглах" },
          { char: "用", reading: "よう / もちいる", meaning: "хэрэглэх" },
        ],
        x: 64,
        y: 11,
        width: 10,
        height: 13,
      },
      {
        kanji: "除菌",
        reading: "じょきん",
        romaji: "jokin",
        translation: "Нян арилгах / Ариутгах",
        explanation:
          "Гадаргуу дээрх нян бактерийг цэвэрлэж арилгах үйлчилгээтэйг заана. Японы цэвэрлэгээний бараа бүхэн дээр түгээмэл таардаг.",
        breakdown: [
          { char: "除", reading: "じょ / のぞく", meaning: "арилгах, хасах" },
          { char: "菌", reading: "きん", meaning: "нян, бактери" },
        ],
        x: 74,
        y: 13,
        width: 8,
        height: 10,
      },
      {
        kanji: "24時間抗菌",
        reading: "にじゅうよじかんこうきん",
        romaji: "nijuu-yo-jikan koukin",
        translation: "24 цагийн нянгийн эсрэг үйлчилгээ",
        explanation:
          "Арчсанаас хойш 24 цагийн турш нян үржихээс хамгаална гэсэн утгатай.",
        breakdown: [
          { char: "時", reading: "じ / とき", meaning: "цаг" },
          { char: "間", reading: "かん / あいだ", meaning: "хооронд, хугацаа" },
          { char: "抗", reading: "こう", meaning: "эсэргүүцэх" },
          { char: "菌", reading: "きん", meaning: "нян, бактери" },
        ],
        x: 82,
        y: 13,
        width: 9,
        height: 12,
      },
      {
        kanji: "汚れ",
        reading: "よごれ",
        romaji: "yogore",
        translation: "Бохирдол / Хир",
        explanation:
          "「汚れをキャッチ！」 буюу 'Бохирдлыг барьж авна!' гэж бичсэн бөгөөд товгор бүтэцтэй салфетка хирийг сайн татдагийг тайлбарлажээ.",
        breakdown: [{ char: "汚", reading: "よごす / お", meaning: "бохирдуулах, хир" }],
        x: 68,
        y: 42,
        width: 7,
        height: 8,
      },
      {
        kanji: "電解水使用",
        reading: "でんかいすいしよう",
        romaji: "denkaisui shiyou",
        translation: "Электролизжүүлсэн ус ашигласан",
        explanation:
          "Усыг цахилгаанаар задалж шүлтлэг болгосон тусгай усаар хийсэн тул тос бохирыг химийн бодисгүйгээр сайн арилгадаг.",
        breakdown: [
          { char: "電", reading: "でん", meaning: "цахилгаан" },
          { char: "解", reading: "かい / とく", meaning: "задлах" },
          { char: "水", reading: "すい / みず", meaning: "ус" },
          { char: "使", reading: "し / つかう", meaning: "ашиглах" },
          { char: "用", reading: "よう", meaning: "хэрэглэх" },
        ],
        x: 57,
        y: 85,
        width: 11,
        height: 7,
      },
    ],
  },
  {
    slug: "onpo-bath",
    order: 2,
    category: "product",
    title: "ONPO 温泡 Ванны хийжүүлсэн шахмал",
    titleJapanese: "温泡（おんぽう）",
    description:
      "Earth брэндийн 12 төрлийн анхилуун үнэртэй, бие дулаацуулж ядаргаа тайлах хийжүүлсэн ванны шахмалын хайрцаг.",
    imageWidth: 1200,
    imageHeight: 868,
    hotspots: [
      {
        kanji: "温泡",
        reading: "おんぽう",
        romaji: "onpou",
        translation: "Бүлээн хөөс (ONPO)",
        explanation:
          "Дулаацуулах (温) болон усанд уусахдаа гаргадаг хөөс/бөмбөлөг (泡) гэсэн хоёр канжиг нийлүүлсэн ванны бүтээгдэхүүний нэр.",
        breakdown: [
          { char: "温", reading: "おん / あたたかい", meaning: "дулаан, бүлээн" },
          { char: "泡", reading: "ほう / あわ", meaning: "хөөс, бөмбөлөг" },
        ],
        x: 4,
        y: 19,
        width: 33,
        height: 21,
      },
      {
        kanji: "香り弾ける",
        reading: "かおりはじける",
        romaji: "kaori hajikeru",
        translation: "Үнэр нь тэсрэн түгэх",
        explanation:
          "Ванны усанд хийхэд сайхан үнэр хурдан, хүчтэйгээр түгж тархдагийг илэрхийлсэн сурталчилгааны хэллэг.",
        breakdown: [
          { char: "香", reading: "かおり / こう", meaning: "анхилуун үнэр" },
          { char: "弾", reading: "はじける / だん", meaning: "үсрэх, тэсрэх" },
        ],
        x: 37,
        y: 9,
        width: 18,
        height: 8,
      },
      {
        kanji: "本格炭酸湯",
        reading: "ほんかくたんさんゆ",
        romaji: "honkaku tansan-yu",
        translation: "Жинхэнэ хийжүүлсэн халуун ванн",
        explanation:
          "Рашаан шиг нүүрсхүчлийн хийн жижиг бөмбөлөгтэй халуун ус үүсгэж цусны эргэлтийг сайжруулна гэсэн утгатай.",
        breakdown: [
          { char: "本", reading: "ほん", meaning: "жинхэнэ, үндсэн" },
          { char: "格", reading: "かく", meaning: "стандарт, хэв маяг" },
          { char: "炭", reading: "たん", meaning: "нүүрстөрөгч" },
          { char: "酸", reading: "さん", meaning: "хүчил" },
          { char: "湯", reading: "ゆ / とう", meaning: "халуун ус, ванн" },
        ],
        x: 55,
        y: 9,
        width: 21,
        height: 8,
      },
      {
        kanji: "種の香り",
        reading: "しゅのかおり",
        romaji: "shu no kaori",
        translation: "Төрлийн үнэр (12 төрөл)",
        explanation:
          "12 төрлийн өөр өөр анхилуун үнэртэй шахмал нэг хайрцагт багтсан гэдгийг харуулна.",
        breakdown: [
          { char: "種", reading: "しゅ / たね", meaning: "төрөл, үр" },
          { char: "香", reading: "かおり", meaning: "үнэр" },
        ],
        x: 57,
        y: 26,
        width: 13,
        height: 8,
      },
      {
        kanji: "錠入",
        reading: "じょういり",
        romaji: "jou-iri",
        translation: "Шахмал орсон (60 ширхэг)",
        explanation:
          "錠 нь эм эсвэл ванны хатуу шахмалыг тоолох нэгж, 入 нь дотор нь орсон гэсэн утгатай.",
        breakdown: [
          { char: "錠", reading: "じょう", meaning: "шахмал, үрэл" },
          { char: "入", reading: "いり / はいる", meaning: "орсон, багтсан" },
        ],
        x: 91,
        y: 25,
        width: 5,
        height: 12,
      },
      {
        kanji: "森の香り",
        reading: "もりのかおり",
        romaji: "mori no kaori",
        translation: "Ойн үнэр",
        explanation:
          "Ногоон мод, шинэхэн навчны байгалийн сэнгэнэсэн ойн үнэртэй 4 төрлийн шахмал.",
        breakdown: [
          { char: "森", reading: "もり", meaning: "ой мод" },
          { char: "香", reading: "かおり", meaning: "анхилуун үнэр" },
        ],
        x: 9,
        y: 49,
        width: 12,
        height: 7,
      },
      {
        kanji: "桃の香り",
        reading: "もものかおり",
        romaji: "momo no kaori",
        translation: "Тоорын үнэр",
        explanation:
          "Чихэрлэг, зөөлөн тоор жимсний үнэртэй 4 төрлийн шахмалыг тэмдэглэжээ.",
        breakdown: [
          { char: "桃", reading: "もも", meaning: "тоор жимс" },
          { char: "香", reading: "かおり", meaning: "үнэр" },
        ],
        x: 72,
        y: 46,
        width: 12,
        height: 7,
      },
      {
        kanji: "肩こり",
        reading: "かたこり",
        romaji: "katakori",
        translation: "Мөр хөших / Хуян хөөрөх",
        explanation:
          "Энэ ваннд орсноор мөр, хүзүүний хөшилт суларч тайвширна гэсэн эмчилгээний үр дүнг заасан.",
        breakdown: [{ char: "肩", reading: "かた", meaning: "мөр" }],
        x: 56,
        y: 87,
        width: 10,
        height: 6,
      },
      {
        kanji: "腰痛",
        reading: "ようつう",
        romaji: "youtsuu",
        translation: "Нуруу өвдөх",
        explanation:
          "Бүлээн хийжүүлсэн ус нь нурууны өвдөлт, булчингийн чангаралыг намдаахад тустай.",
        breakdown: [
          { char: "腰", reading: "こし / よう", meaning: "бүсэлхий, нуруу" },
          { char: "痛", reading: "いたい / つう", meaning: "өвдөлт" },
        ],
        x: 66,
        y: 87,
        width: 9,
        height: 6,
      },
      {
        kanji: "疲労",
        reading: "ひろう",
        romaji: "hirou",
        translation: "Ядаргаа",
        explanation:
          "Өдрийн алжаал, биеийн ядаргааг тайлахад үр дүнтэй гэдгийг илэрхийлнэ.",
        breakdown: [
          { char: "疲", reading: "つかれる / ひ", meaning: "ядрах" },
          { char: "労", reading: "ろう", meaning: "хөдөлмөр, зүдрэл" },
        ],
        x: 76,
        y: 86,
        width: 9,
        height: 6,
      },
      {
        kanji: "冷え症",
        reading: "ひえしょう",
        romaji: "hieshou",
        translation: "Гар хөл даарамтгай болох",
        explanation:
          "Цусны эргэлт муудсанаас гар хөл байнга хүйтэн байдаг шинж тэмдгийг анагаахад тусална.",
        breakdown: [
          { char: "冷", reading: "ひえる / つめたい", meaning: "хөрөх, хүйтэн" },
          { char: "症", reading: "しょう", meaning: "өвчний шинж тэмдэг" },
        ],
        x: 86,
        y: 85,
        width: 9,
        height: 6,
      },
    ],
  },
  {
    slug: "aoyama-koukan",
    order: 3,
    category: "sign",
    title: "Аояма Коукан компани",
    titleJapanese: "青山工管株式会社",
    description:
      "Барилгын инженерийн шугам сүлжээ, хоолой угсралтын чиглэлийн компанийн барилга дээрх хаяг ба лого.",
    imageWidth: 1200,
    imageHeight: 904,
    hotspots: [
      {
        kanji: "青山工管",
        reading: "あおやまこうかん",
        romaji: "Aoyama Koukan",
        translation: "Аояма Коукан (Шугам хоолойн инженерчлэл)",
        explanation:
          "青山 (Аояма) нь үүсгэн байгуулагчийн овог эсвэл газрын нэр, 工管 нь 工事 (барилга угсралт) + 管 (хоолой/шугам сүлжээ) гэсэн мэргэжлийн чиглэлийг илтгэнэ.",
        breakdown: [
          { char: "青", reading: "あお / せい", meaning: "цэнхэр, ногоон" },
          { char: "山", reading: "やま / さん", meaning: "уул" },
          { char: "工", reading: "こう", meaning: "инженерчлэл, барилга, үйлдвэр" },
          { char: "管", reading: "かん / くだ", meaning: "хоолой, удирдах" },
        ],
        x: 78,
        y: 20,
        width: 14,
        height: 12,
      },
      {
        kanji: "青山工管株式会社",
        reading: "あおやまこうかん かぶしきがいしゃ",
        romaji: "Aoyama Koukan Kabushiki-gaisha",
        translation: "Аояма Коукан Хувьцаат Компани",
        explanation:
          "Барилгын үүдний саравч дээр компанийн бүтэн хууль ёсны нэрийг бичсэн байна. 株式会社 (кабүшики-гайша) нь Японд хувьцаат компани (ХК) гэсэн үг.",
        breakdown: [
          { char: "株", reading: "かぶ", meaning: "хувьцаа" },
          { char: "式", reading: "しき", meaning: "хэлбэр, төрөл" },
          { char: "会", reading: "かい", meaning: "нийгэмлэг, уулзалт" },
          { char: "社", reading: "しゃ", meaning: "компани, байгууллага" },
        ],
        x: 37,
        y: 54,
        width: 18,
        height: 7,
      },
    ],
  },
  {
    slug: "kau-cosmo",
    order: 4,
    category: "shop",
    title: "Космо хуучин эдлэл худалдан авах дэлгүүр",
    titleJapanese: "買 コスモ",
    description:
      "Хуучны эд зүйлс, эртний эдлэл, хэрэглэхгүй болсон барааг худалдаж авдаг (recycle / antique) дэлгүүрийн том хаяг.",
    imageWidth: 1200,
    imageHeight: 952,
    hotspots: [
      {
        kanji: "買",
        reading: "かう / ばい",
        romaji: "kau",
        translation: "Худалдаж авна",
        explanation:
          "Дэлгүүрийн хамгийн том гол тэмдэг. 'Бид таны хуучин эд зүйлсийг мөнгөөр худалдаж авна!' гэдгийг холоос ч шууд ойлгуулахын тулд ганцхан канжиг аварга томоор бичжээ.",
        breakdown: [{ char: "買", reading: "かう / ばい", meaning: "худалдаж авах" }],
        x: 25,
        y: 30,
        width: 17,
        height: 39,
      },
      {
        kanji: "昔の",
        reading: "むかしの",
        romaji: "mukashi no",
        translation: "Эртний / Хуучны",
        explanation:
          "Олон жилийн өмнөх, хуучны эд зүйлс ч байсан хамаагүй худалдаж авна гэсэн утгатай.",
        breakdown: [{ char: "昔", reading: "むかし", meaning: "эрт урьд, хуучин цаг" }],
        x: 59,
        y: 19,
        width: 7,
        height: 16,
      },
      {
        kanji: "古い物",
        reading: "ふるいもの",
        romaji: "furui mono",
        translation: "Хуучин эд зүйлс",
        explanation:
          "Хэрэглэж байсан хуучин эдлэл, эртний хэрэгслийг илтгэнэ.",
        breakdown: [
          { char: "古", reading: "ふるい / こ", meaning: "хуучин" },
          { char: "物", reading: "もの / ぶつ", meaning: "эд зүйл, юм" },
        ],
        x: 53,
        y: 29,
        width: 7,
        height: 22,
      },
      {
        kanji: "何でも",
        reading: "なんでも",
        romaji: "nandemo",
        translation: "Юу ч байсан / Ямар ч зүйл",
        explanation:
          "Ямар ч төрлийн хуучин зүйл байсан авчирч үзүүлж болно гэсэн утгатай.",
        breakdown: [{ char: "何", reading: "なに / なん", meaning: "юу" }],
        x: 47,
        y: 37,
        width: 7,
        height: 25,
      },
      {
        kanji: "処分する",
        reading: "しょぶんする",
        romaji: "shobun suru",
        translation: "Хаях / Устгах",
        explanation:
          "「処分する前にまず相談」 буюу 'Хаяхаасаа өмнө эхлээд бидэнтэй зөвлөлдөөрэй' гэсэн сурталчилгааны өгүүлбэрийн эхлэл.",
        breakdown: [
          { char: "処", reading: "しょ", meaning: "шийдвэрлэх, зохицуулах" },
          { char: "分", reading: "ぶん / わける", meaning: "хуваах, салгах" },
        ],
        x: 18,
        y: 39,
        width: 4.5,
        height: 25,
      },
      {
        kanji: "前にまず",
        reading: "まえにまず",
        romaji: "mae ni mazu",
        translation: "Өмнө нь эхлээд",
        explanation:
          "Хаяж үрэгдүүлэхийнхээ өмнө түрүүлж асуугаарай гэсэн холбоос үг.",
        breakdown: [{ char: "前", reading: "まえ / ぜん", meaning: "өмнө, урд" }],
        x: 14,
        y: 46,
        width: 4,
        height: 24,
      },
      {
        kanji: "相談",
        reading: "そうだん",
        romaji: "soudan",
        translation: "Зөвлөлдөх / Асууж лавлах",
        explanation:
          "Үнэлгээ хийлгэх эсвэл зарах эсэхээ утсаар ч, ирж ч зөвлөлдөж болно гэсэн утгатай (доор нь утасны тэмдэг бий).",
        breakdown: [
          { char: "相", reading: "そう / あい", meaning: "харилцан" },
          { char: "談", reading: "だん", meaning: "ярилцах" },
        ],
        x: 9.5,
        y: 52,
        width: 4.5,
        height: 14,
      },
      {
        kanji: "遺品整理",
        reading: "いひんせいり",
        romaji: "ihin seiri",
        translation: "Өв эд зүйлс цэгцлэх",
        explanation:
          "Нас барсан хүний үлдээсэн эд зүйлсийг гэр бүлийнхэнд нь тусалж цэгцлэх, үнэлэх үйлчилгээг илэрхийлнэ.",
        breakdown: [
          { char: "遺", reading: "い", meaning: "үлдээх" },
          { char: "品", reading: "ひん / しな", meaning: "эд зүйл, бараа" },
          { char: "整", reading: "せい / ととのえる", meaning: "цэгцлэх" },
          { char: "理", reading: "り", meaning: "зохицуулах" },
        ],
        x: 66,
        y: 90,
        width: 8,
        height: 6,
      },
    ],
  },
  {
    slug: "matsuya",
    order: 5,
    category: "shop",
    title: "Мацүяа ресторан",
    titleJapanese: "松屋（まつや）",
    description:
      "Япон даяар салбартай, үхрийн махтай будаа (гюүдон), карри болон өдрийн хоолоор алдартай түргэн хоолны сүлжээ.",
    imageWidth: 1200,
    imageHeight: 670,
    hotspots: [
      {
        kanji: "松屋",
        reading: "まつや",
        romaji: "Matsuya",
        translation: "Мацүяа (Нарс мухлаг)",
        explanation:
          "松 (нарс мод — урт удаан наслах, мөнх ногоон бэлгэдэл) болон 屋 (дэлгүүр, мухлаг) гэсэн канжигаас бүтсэн Японы алдартай хоолны сүлжээний нэр.",
        breakdown: [
          { char: "松", reading: "まつ / しょう", meaning: "нарс мод" },
          { char: "屋", reading: "や / おく", meaning: "дэлгүүр, байшин" },
        ],
        x: 18,
        y: 37,
        width: 24,
        height: 38,
      },
    ],
  },
  {
    slug: "kintaro-zushi",
    order: 6,
    category: "shop",
    title: "Эргэлддэг Кинтаро суши",
    titleJapanese: "廻る 金太郎寿し",
    description:
      "Японы үлгэрийн баатар Кинтарогийн нэрэмжит конвейер (эргэлддэг) суши рестораны замын хаяг.",
    imageWidth: 1200,
    imageHeight: 1662,
    hotspots: [
      {
        kanji: "廻る",
        reading: "まわる",
        romaji: "mawaru",
        translation: "Эргэлдэх / Тойрон эргэх",
        explanation:
          "Сушины тавагнууд туузан дамжуулагч дээр тойрон эргэлдэж явдаг 'кайтэнзүши' (эргэлддэг суши) гэдгийг илэрхийлнэ. Энгийн 回る-тэй ижил утгатай боловч илүү уламжлалт гоёмсог бичлэг.",
        breakdown: [{ char: "廻", reading: "まわる / かい", meaning: "тойрон эргэх" }],
        x: 16,
        y: 17,
        width: 29,
        height: 11,
      },
      {
        kanji: "金",
        reading: "きん / かね",
        romaji: "kin",
        translation: "Алт",
        explanation:
          "Баавгай унасан үлгэрийн баатар Кинтарогийн улаан энгэвч дээр байдаг алдартай 金 (алт) тэмдэг.",
        breakdown: [{ char: "金", reading: "きん / かね", meaning: "алт, мөнгө" }],
        x: 64,
        y: 16,
        width: 7,
        height: 5,
      },
      {
        kanji: "金太郎寿し",
        reading: "きんたろうずし",
        romaji: "Kintaro Zushi",
        translation: "Кинтаро суши",
        explanation:
          "Японы ардын үлгэрийн хүчирхэг хүү 金太郎 (Кинтаро)-гийн нэрээр нэрлэсэн суши ресторан. 寿 нь урт нас, баяр баясгаланг бэлгэддэг сушины канжи.",
        breakdown: [
          { char: "金", reading: "きん", meaning: "алт" },
          { char: "太", reading: "た / ふとい", meaning: "том, бүдүүн" },
          { char: "郎", reading: "ろう", meaning: "хүү, эрэгтэй хүний нэрийн төгсгөл" },
          { char: "寿", reading: "す / ことぶき", meaning: "урт нас, ерөөл (суши)" },
        ],
        x: 13,
        y: 33,
        width: 75,
        height: 16,
      },
      {
        kanji: "新斎店",
        reading: "しんさいてん",
        romaji: "Shinsai-ten",
        translation: "Шинсай салбар",
        explanation:
          "Энэ рестораны байрладаг дүүргийн нэр дээр 店 (салбар дэлгүүр) залган бичжээ.",
        breakdown: [
          { char: "新", reading: "しん / あたらしい", meaning: "шинэ" },
          { char: "斎", reading: "さい", meaning: "ариун өрөө (газрын нэр)" },
          { char: "店", reading: "てん / みせ", meaning: "дэлгүүр, салбар" },
        ],
        x: 26,
        y: 55,
        width: 53,
        height: 12,
      },
      {
        kanji: "お持ち帰り",
        reading: "おもちかえり",
        romaji: "omochikaeri",
        translation: "Авч явах (Takeout)",
        explanation:
          "Хоолоо ресторанд идэхгүйгээр савлуулж гэртээ авч явах боломжтой гэдгийг мэдэгдэх Японд хамгийн их хэрэглэгддэг үг.",
        breakdown: [
          { char: "持", reading: "もつ / じ", meaning: "барих, авч явах" },
          { char: "帰", reading: "かえる / き", meaning: "буцах, гэртээ харих" },
        ],
        x: 34,
        y: 69,
        width: 39,
        height: 9,
      },
      {
        kanji: "営業時間",
        reading: "えいぎょうじかん",
        romaji: "eigyou jikan",
        translation: "Ажлын цаг",
        explanation:
          "Дэлгүүр, ресторан нээлттэй байх цагийн хуваарь (11:00–14:00, 17:00–20:00).",
        breakdown: [
          { char: "営", reading: "えい", meaning: "эрхлэх, ажиллуулах" },
          { char: "業", reading: "ぎょう", meaning: "бизнес, ажил" },
          { char: "時", reading: "じ", meaning: "цаг" },
          { char: "間", reading: "かん", meaning: "хугацаа" },
        ],
        x: 38,
        y: 86,
        width: 17,
        height: 4,
      },
      {
        kanji: "50台",
        reading: "ごじゅうだい",
        romaji: "gojuu-dai",
        translation: "50 машин (зогсоол)",
        explanation:
          "P (Parking) тэмдгийн дэргэд бичигдсэн тул 50 автомашин зогсох багтаамжтай зогсоолтой гэсэн утгатай. 台 нь машин, техник тоолох нэгж.",
        breakdown: [{ char: "台", reading: "だい", meaning: "машин, техник тоолох нэгж" }],
        x: 71,
        y: 89,
        width: 10,
        height: 6,
      },
    ],
  },
  {
    slug: "kourakuen",
    order: 7,
    category: "shop",
    title: "Коуракүэн рамен ресторан",
    titleJapanese: "野菜らーめん 幸楽苑",
    description:
      "Шова эринээс хойш үйл ажиллагаа явуулж буй Японы уламжлалт рамены сүлжээ рестораны хаяг.",
    imageWidth: 1200,
    imageHeight: 790,
    hotspots: [
      {
        kanji: "野菜",
        reading: "やさい",
        romaji: "yasai",
        translation: "Хүнсний ногоо",
        explanation:
          "「野菜らーめん」 буюу шинэ хүнсний ногоо ихтэй эрүүл раменаараа алдартай гэдгийг онцолсон тэмдэг.",
        breakdown: [
          { char: "野", reading: "や / の", meaning: "тал, хээр" },
          { char: "菜", reading: "さい / な", meaning: "ногоо, навчит ногоо" },
        ],
        x: 5,
        y: 74,
        width: 10,
        height: 16,
      },
      {
        kanji: "幸楽苑",
        reading: "こうらくえん",
        romaji: "Kourakuen",
        translation: "Коуракүэн (Аз жаргал, баяр баяслын цэцэрлэг)",
        explanation:
          "Аз жаргал (幸), баяр хөөр (楽), цэцэрлэгт хүрээлэн (苑) гэсэн гурван эерэг утгатай канжигаас бүтсэн рамены сүлжээний нэр.",
        breakdown: [
          { char: "幸", reading: "こう / しあわせ", meaning: "аз жаргал" },
          { char: "楽", reading: "らく / たのしい", meaning: "баяр хөөр, тав тух" },
          { char: "苑", reading: "えん", meaning: "цэцэрлэг, хүрээлэн" },
        ],
        x: 51,
        y: 71,
        width: 31,
        height: 18,
      },
      {
        kanji: "昭和",
        reading: "しょうわ",
        romaji: "Shouwa",
        translation: "Шова эрин (1926–1989)",
        explanation:
          "Японы эзэн хааны тооллоор 1926–1989 оныг Шова эрин гэдэг. Энэ ресторан Шова эринд анх нээгдсэн урт түүхтэйг илэрхийлнэ.",
        breakdown: [
          { char: "昭", reading: "しょう", meaning: "гэгээн, тод" },
          { char: "和", reading: "わ", meaning: "энх тайван, эв найрамдал" },
        ],
        x: 77,
        y: 38,
        width: 6,
        height: 5,
      },
      {
        kanji: "創業",
        reading: "そうぎょう",
        romaji: "sougyou",
        translation: "Үүсгэн байгуулагдсан",
        explanation:
          "Компани эсвэл зоогийн газар анх үйл ажиллагаагаа эхлүүлсэн оныг тэмдэглэхэд ашигладаг үг.",
        breakdown: [
          { char: "創", reading: "そう / つくる", meaning: "бүтээх, эхлүүлэх" },
          { char: "業", reading: "ぎょう", meaning: "бизнес, үйлс" },
        ],
        x: 90,
        y: 38,
        width: 6,
        height: 5,
      },
    ],
  },
  {
    slug: "inuzuka-iin",
    order: 8,
    category: "clinic",
    title: "Инүзүка эмнэлэг",
    titleJapanese: "犬塚医院",
    description:
      "Дотор болон зүрх судасны чиглэлээр үзлэг хийдэг хувийн эмнэлгийн замын чиглүүлэгч самбар.",
    imageWidth: 1200,
    imageHeight: 1886,
    hotspots: [
      {
        kanji: "内科",
        reading: "ないか",
        romaji: "naika",
        translation: "Дотор (Дотор өвчний тасаг)",
        explanation:
          "Ханиад томуу, ходоод гэдэс зэрэг мэс засал шаардахгүй дотор өвчнийг үздэг тасаг. Японд эмнэлэг хайхад хамгийн түрүүнд мэдэх ёстой үг!",
        breakdown: [
          { char: "内", reading: "ない / うち", meaning: "дотор" },
          { char: "科", reading: "か", meaning: "тасаг, салбар" },
        ],
        x: 11,
        y: 14,
        width: 25,
        height: 14,
      },
      {
        kanji: "循環器科",
        reading: "じゅんかんきか",
        romaji: "junkankika",
        translation: "Зүрх судасны тасаг",
        explanation:
          "Цусны эргэлтийн эрхтэн (зүрх, судас, даралт) хариуцдаг мэргэжлийн тасаг.",
        breakdown: [
          { char: "循", reading: "じゅん", meaning: "эргэлдэх, дагах" },
          { char: "環", reading: "かん / わ", meaning: "тойрог, цагираг" },
          { char: "器", reading: "き / うつわ", meaning: "эрхтэн, сав" },
          { char: "科", reading: "か", meaning: "тасаг, салбар" },
        ],
        x: 42,
        y: 9,
        width: 39,
        height: 15,
      },
      {
        kanji: "犬塚医院",
        reading: "いぬづかいいん",
        romaji: "Inuzuka Iin",
        translation: "Инүзүка эмнэлэг",
        explanation:
          "犬塚 (Инүзүка) нь эмчийн овог, 医院 (иин) нь жижиг эмнэлэг буюу клиник гэсэн үг (том эмнэлгийг 病院 гэнэ).",
        breakdown: [
          { char: "犬", reading: "いぬ / けん", meaning: "нохой" },
          { char: "塚", reading: "つか", meaning: "овоо, довцог" },
          { char: "医", reading: "い", meaning: "эмч, анагаах" },
          { char: "院", reading: "いん", meaning: "эмнэлэг, хүрээлэн" },
        ],
        x: 11,
        y: 27,
        width: 77,
        height: 39,
      },
      {
        kanji: "鶴岡市本町二丁目",
        reading: "つるおかし ほんちょう にちょうめ",
        romaji: "Tsuruoka-shi Honchou Nichoume",
        translation: "Цүрүока хот, Хончо 2-р хороолол",
        explanation:
          "Ямагата мужийн Цүрүока хотын хаяг. 市 (хот), 町 (хороо/гудамж), 丁目 (хэсэг/хороолол) нь Японы хаягийн үндсэн нэгжүүд.",
        breakdown: [
          { char: "鶴", reading: "つる", meaning: "тогоруу" },
          { char: "岡", reading: "おか", meaning: "толгод" },
          { char: "市", reading: "し", meaning: "хот" },
          { char: "本", reading: "ほん", meaning: "төв, үндсэн" },
          { char: "町", reading: "ちょう / まち", meaning: "хороо, гудамж" },
          { char: "丁", reading: "ちょう", meaning: "хороолол, хэсэг" },
          { char: "目", reading: "め", meaning: "дугаар дараалал" },
        ],
        x: 11,
        y: 68,
        width: 57,
        height: 11,
      },
      {
        kanji: "鶴岡公園",
        reading: "つるおかこうえん",
        romaji: "Tsuruoka Kouen",
        translation: "Цүрүока цэцэрлэгт хүрээлэн",
        explanation:
          "Газрын зураг дээрх баримжаа газар. 公園 (коуэн) нь нийтийн цэцэрлэгт хүрээлэн.",
        breakdown: [
          { char: "公", reading: "こう", meaning: "олон нийтийн" },
          { char: "園", reading: "えん", meaning: "цэцэрлэг, хүрээлэн" },
        ],
        x: 13,
        y: 88,
        width: 15,
        height: 6,
      },
      {
        kanji: "当院",
        reading: "とういん",
        romaji: "touin",
        translation: "Манай эмнэлэг",
        explanation:
          "Газрын зураг дээр эмнэлгийн өөрийнх нь байршлыг улаан дэвсгэр дээр тод тэмдэглэсэн үг.",
        breakdown: [
          { char: "当", reading: "とう", meaning: "энэ, манай, тухайн" },
          { char: "院", reading: "いん", meaning: "эмнэлэг" },
        ],
        x: 45,
        y: 91,
        width: 16,
        height: 9,
      },
      {
        kanji: "一日市",
        reading: "ひといち",
        romaji: "Hitoichi",
        translation: "Хитоичи (газрын нэр)",
        explanation:
          "Эмнэлгийн ойролцоох гудамж/дүүргийн нэр. Эрт үед сарын 1-ний өдөр зах гардаг байснаас үүдэлтэй нэршил.",
        breakdown: [
          { char: "一", reading: "ひと / いち", meaning: "нэг" },
          { char: "日", reading: "ひ / にち", meaning: "өдөр" },
          { char: "市", reading: "いち / し", meaning: "зах, худалдаа" },
        ],
        x: 75,
        y: 87,
        width: 15,
        height: 6,
      },
    ],
  },
  {
    slug: "listerine-totalcare",
    order: 9,
    category: "product",
    title: "LISTERINE Ам зайлагч шингэн",
    titleJapanese: "リステリン トータルケア＋",
    description:
      "Шүд цоорох, буйлны үрэвсэл, амны эвгүй үнэрээс хамгаалах эмчилгээний ам зайлагч шингэний шошго.",
    imageWidth: 1200,
    imageHeight: 1200,
    hotspots: [
      {
        kanji: "虫歯",
        reading: "むしば",
        romaji: "mushiba",
        translation: "Шүд цоорох / Хорхойтсон шүд",
        explanation:
          "Японоор шүд цоорохыг 'шавж (虫) + шүд (歯)' буюу шууд утгаараа 'хорхойтсон шүд' гэж нэрлэдэг.",
        breakdown: [
          { char: "虫", reading: "むし", meaning: "шавж, хорхой" },
          { char: "歯", reading: "は / し", meaning: "шүд" },
        ],
        x: 30,
        y: 59,
        width: 10,
        height: 6,
      },
      {
        kanji: "歯肉炎",
        reading: "しにくえん",
        romaji: "shinikuen",
        translation: "Буйлны үрэвсэл",
        explanation:
          "Шүдний уг орчмын буйл улайж хавдах, цус гарах үрэвслийг хэлнэ. 炎 нь анагаах ухаанд 'үрэвсэл' гэсэн утгатай.",
        breakdown: [
          { char: "歯", reading: "し / は", meaning: "шүд" },
          { char: "肉", reading: "にく", meaning: "мах, буйлны эд" },
          { char: "炎", reading: "えん / ほのお", meaning: "үрэвсэл, гал" },
        ],
        x: 40,
        y: 59,
        width: 14,
        height: 6,
      },
      {
        kanji: "口臭の予防",
        reading: "こうしゅうのよぼう",
        romaji: "koushuu no yobou",
        translation: "Амны эвгүй үнэрээс сэргийлэх",
        explanation:
          "Амнаас эвгүй үнэр гарахаас урьдчилан сэргийлнэ гэсэн үг. 予防 (ёбоу) нь 'урьдчилан сэргийлэлт'.",
        breakdown: [
          { char: "口", reading: "こう / くち", meaning: "ам" },
          { char: "臭", reading: "しゅう / くさい", meaning: "үнэр, эвгүй үнэр" },
          { char: "予", reading: "よ", meaning: "урьдчилан" },
          { char: "防", reading: "ぼう / ふせぐ", meaning: "хамгаалах, сэргийлэх" },
        ],
        x: 55,
        y: 58,
        width: 20,
        height: 6,
      },
      {
        kanji: "歯を白くする",
        reading: "はをしろくする",
        romaji: "ha wo shiroku suru",
        translation: "Шүдийг цайруулах",
        explanation:
          "Шүдний өнгөрийг арилгаж цагаан, цэвэрхэн болгоно гэсэн утгатай.",
        breakdown: [
          { char: "歯", reading: "は", meaning: "шүд" },
          { char: "白", reading: "しろい / はく", meaning: "цагаан" },
        ],
        x: 25,
        y: 65,
        width: 23,
        height: 6,
      },
      {
        kanji: "歯石の沈着予防",
        reading: "しせきのちんちゃくよぼう",
        romaji: "shiseki no chinchaku yobou",
        translation: "Шүдний чулуу тогтохоос сэргийлэх",
        explanation:
          "Шүдэн дээр хатуу чулуу (歯石) хуримтлагдаж наалдахаас (沈着) урьдчилан хамгаална.",
        breakdown: [
          { char: "歯", reading: "し / は", meaning: "шүд" },
          { char: "石", reading: "せき / いし", meaning: "чулуу" },
          { char: "沈", reading: "ちん / しずむ", meaning: "тунах, живэх" },
          { char: "着", reading: "ちゃく / つく", meaning: "наалдах, тогтох" },
        ],
        x: 53,
        y: 63,
        width: 27,
        height: 6,
      },
      {
        kanji: "口中の浄化",
        reading: "こうちゅうのじょうか",
        romaji: "kouchuu no jouka",
        translation: "Амны хөндийг цэвэршүүлэх",
        explanation:
          "Амны доторх нян, бохирдлыг угааж цэвэрлэх үйлчилгээ.",
        breakdown: [
          { char: "口", reading: "こう / くち", meaning: "ам" },
          { char: "中", reading: "ちゅう / なか", meaning: "дотор, хөндий" },
          { char: "浄", reading: "じょう", meaning: "цэвэр, ариун" },
          { char: "化", reading: "か", meaning: "болгох, хувиргах" },
        ],
        x: 25,
        y: 71,
        width: 21,
        height: 6,
      },
      {
        kanji: "口中を爽快に",
        reading: "こうちゅうをそうかいに",
        romaji: "kouchuu wo soukai ni",
        translation: "Амны хөндийг сэнгэнэсэн сэрүүн болгох",
        explanation:
          "Гаатай амтаар амны хөндийг сэргэг, тааламжтай болгоно гэсэн утгатай.",
        breakdown: [
          { char: "爽", reading: "そう / さわやか", meaning: "сэнгэнэсэн, сэрүүн" },
          { char: "快", reading: "かい / こころよい", meaning: "тааламжтай" },
        ],
        x: 53,
        y: 70,
        width: 24,
        height: 6,
      },
      {
        kanji: "薬用",
        reading: "やくよう",
        romaji: "yakuyou",
        translation: "Эмчилгээний / Эмийн найрлагатай",
        explanation:
          "Энгийн гоо сайхны бүтээгдэхүүнээс ялгаатай нь албан ёсоор батлагдсан идэвхтэй эмчилгээний найрлагатай гэдгийг заана.",
        breakdown: [
          { char: "薬", reading: "やく / くすり", meaning: "эм" },
          { char: "用", reading: "よう", meaning: "зориулалттай" },
        ],
        x: 57,
        y: 86,
        width: 10,
        height: 6,
      },
    ],
  },
  {
    slug: "cow-brand-soap",
    order: 10,
    category: "product",
    title: "COW BRAND Нэмэлт бодисгүй хөөсөн саван",
    titleJapanese: "無添加 泡ハンドソープ",
    description:
      "Эмзэг арьсанд зориулсан, будагч болон үнэртүүлэгчгүй, зөөлөн хөөстэй гарын савангийн шошго.",
    imageWidth: 1200,
    imageHeight: 1304,
    hotspots: [
      {
        kanji: "無添加",
        reading: "むてんか",
        romaji: "mutenka",
        translation: "Нэмэлт бодисгүй",
        explanation:
          "Харшил үүсгэж болзошгүй илүүц химийн нэмэлт бодис (будагч, үнэртүүлэгч гэх мэт) хийгээгүй цэвэр бүтээгдэхүүн гэдгийг илэрхийлнэ.",
        breakdown: [
          { char: "無", reading: "む / ない", meaning: "үгүй, байхгүй" },
          { char: "添", reading: "てん / そえる", meaning: "нэмэх, дагалдуулах" },
          { char: "加", reading: "か / くわえる", meaning: "нэмж оруулах" },
        ],
        x: 38,
        y: 39,
        width: 24,
        height: 7,
      },
      {
        kanji: "着色料・香料・防腐剤",
        reading: "ちゃくしょくりょう・こうりょう・ぼうふざい",
        romaji: "chakushokuryou / kouryou / boufuzai",
        translation: "Будагч бодис · Үнэртүүлэгч · Хадгалагч бодис",
        explanation:
          "Дээрх 「無添加」-гийн тайлбар бөгөөд энэ саванд будагч бодис, хиймэл үнэртүүлэгч, муудахаас хамгаалах консервант ороогүй гэдгийг жагсаажээ.",
        breakdown: [
          { char: "着", reading: "ちゃく", meaning: "тогтоох, будах" },
          { char: "色", reading: "しょく / いろ", meaning: "өнгө" },
          { char: "香", reading: "こう", meaning: "үнэр" },
          { char: "防", reading: "ぼう", meaning: "хамгаалах" },
          { char: "腐", reading: "ふ / くさる", meaning: "муудах, ялзрах" },
        ],
        x: 37,
        y: 46,
        width: 27,
        height: 4,
      },
      {
        kanji: "品質安定剤",
        reading: "ひんしつあんていざい",
        romaji: "hinshitsu anteizai",
        translation: "Чанар тогтворжуулагч бодис",
        explanation:
          "Бүтээгдэхүүний өнгө, бүтцийг удаан хадгалах хиймэл тогтворжуулагч болон спирт (アルコール) мөн ороогүй гэсэн тайлбар.",
        breakdown: [
          { char: "品", reading: "ひん", meaning: "бараа, чанар" },
          { char: "質", reading: "しつ", meaning: "чанар, шинж" },
          { char: "安", reading: "あん", meaning: "тайван, тогтвортой" },
          { char: "定", reading: "てい", meaning: "тогтоох" },
          { char: "剤", reading: "ざい", meaning: "бодис" },
        ],
        x: 37,
        y: 50,
        width: 16,
        height: 4,
      },
      {
        kanji: "泡",
        reading: "あわ",
        romaji: "awa",
        translation: "Хөөс",
        explanation:
          "Дарахад шууд бэлэн зөөлөн хөөс болж гардаг саван (泡ハンドソープ = хөөсөн гарын саван) гэдгийг харуулна.",
        breakdown: [{ char: "泡", reading: "あわ / ほう", meaning: "хөөс, бөмбөлөг" }],
        x: 17,
        y: 50,
        width: 17,
        height: 18,
      },
      {
        kanji: "素肌由来保湿成分配合",
        reading: "すはだゆらい ほしつせいぶんはいごう",
        romaji: "suhada-yurai hoshitsu seibun haigou",
        translation: "Арьсны өөрийн гаралтай чийгшүүлэгч найрлагатай",
        explanation:
          "Хүний арьсанд байгалиасаа байдаг чийгшүүлэгч орцыг (保湿成分) шингээсэн тул гар угаасан ч хуурайшихгүй зөөлөн байна.",
        breakdown: [
          { char: "素", reading: "す / そ", meaning: "цэвэр, үндсэн" },
          { char: "肌", reading: "はだ", meaning: "арьс" },
          { char: "保", reading: "ほ / たもつ", meaning: "хадгалах" },
          { char: "湿", reading: "しつ / しめる", meaning: "чийг" },
          { char: "成", reading: "せい", meaning: "бүрдүүлэгч" },
          { char: "分", reading: "ぶん", meaning: "хэсэг, орц" },
        ],
        x: 34,
        y: 73,
        width: 41,
        height: 7,
      },
    ],
  },
];

async function uploadImage(slug) {
  const filePath = join(croppedDir, `${slug}.jpg`);
  if (!existsSync(filePath)) {
    throw new Error(`Cropped image not found: ${filePath}`);
  }
  const key = `logos/${slug}.jpg`;
  const url = `https://${S3_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/${key}`;

  if (skipUpload) {
    console.log(`[skip-upload] ${url}`);
    return { key, url };
  }

  const body = readFileSync(filePath);
  await s3.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: "image/jpeg",
      CacheControl: "public, max-age=31536000",
    })
  );

  const head = await fetch(url, { method: "HEAD" });
  if (head.status !== 200) {
    throw new Error(`S3 verify failed for ${url}: HTTP ${head.status}`);
  }
  console.log(`[S3 OK] ${key} -> ${url}`);
  return { key, url };
}

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  for (const item of LOGOS) {
    const { key, url } = await uploadImage(item.slug);
    const doc = await LogoItem.findOneAndUpdate(
      { slug: item.slug },
      {
        ...item,
        imageUrl: url,
        s3Key: key,
        isPublished: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(
      `[DB OK] ${doc.slug} (${doc.hotspots.length} hotspots) _id=${doc._id}`
    );
  }

  await mongoose.disconnect();
  console.log(`\nDone! Uploaded & saved ${LOGOS.length} logo items.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
