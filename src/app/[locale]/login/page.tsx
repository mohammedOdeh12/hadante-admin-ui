import initTranslations from "../../i18n";
import Image from "next/image";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // جلب الترجمة
  const { t } = await initTranslations(locale, ["common"]);

  const isRtl = locale === "ar";

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-gray-50 via-gray-50 to-gray-100/80 flex flex-col items-center justify-center p-4 sm:p-6"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* الشعار (Logo) */}
      <div className="mb-8 transition-transform duration-300 hover:scale-[1.02]">
        <Image
          src="/logo.avif"
          alt="شعار هادانتي"
          width={300}
          height={110}
          priority
          className="object-contain drop-shadow-sm"
        />
      </div>

      {/* حاوية الـ Card */}
      <div className="relative overflow-hidden w-full max-w-md bg-background border border-border/80 rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08)] ring-1 ring-border/40 p-8 sm:p-10 before:content-[''] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-primary before:via-secondary before:to-primary">
        {/* الترويسة (Header) */}
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight mb-2.5">
            {t("title")}
          </h1>
          <p className="text-sm sm:text-[15px] text-foreground/65 leading-relaxed">
            {t("subtitle")}
          </p>
        </div>

        {/* استدعاء نموذج تسجيل الدخول وتمرير الترجمات واللغة له */}
        <LoginForm
          locale={locale}
          translations={{
            email: t("email"),
            password: t("password"),
            login_btn: t("login_btn"),
          }}
        />

        {/* زر التبديل بين اللغات */}
        <div className="mt-7 pt-5 border-t border-border/50 text-center">
          <a
            href={locale === "ar" ? "/en/login" : "/ar/login"}
            className="inline-flex items-center justify-center text-sm font-medium text-secondary hover:text-primary px-4 py-1.5 rounded-full hover:bg-primary/5 transition-all duration-200"
          >
            {locale === "ar" ? "Switch to English" : "التبديل للعربية"}
          </a>
        </div>
      </div>
    </div>
  );
}
