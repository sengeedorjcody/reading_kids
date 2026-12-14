import SakuranboPractice from "@/components/sakuranbo/SakuranboPractice";

export const metadata = {
  title: "Интоорын тооцоо | さくらんぼ計算",
  description:
    "20 дотор нэмэх, хасах үйлдлийг Сакуранбо (интоор) аргаар сурах интерактив дасгал.",
};

export default function SakuranboPage() {
  return (
    <div
      className="min-h-screen w-full px-3 sm:px-5 pt-3 pb-24"
      style={{
        background:
          "linear-gradient(160deg, #ffeef4 0%, #fff7ed 48%, #eff6ff 100%)",
      }}
    >
      <SakuranboPractice initialLocale="mn" initialMode="addition" />
    </div>
  );
}
