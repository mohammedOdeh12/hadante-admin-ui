"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface LoginFormProps {
  translations: {
    email: string;
    password: string;
    login_btn: string;
  };
  // إضافة locale اختياري للتوجيه بعد النجاح بدون تخريب الكود القديم
  locale?: string;
}

export default function LoginForm({ translations, locale = "ar" }: LoginFormProps) {
  const router = useRouter();

  // حالة التحكم بإظهار أو إخفاء كلمة المرور
  const [showPassword, setShowPassword] = useState(false);

  // حالات ربط البيانات مع الباك إند
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // دالة إرسال البيانات للباك إند
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // تم تعديل الرابط ليطابق مسار Postman بالضبط
      const response = await fetch("https://epidural-anointer-shrunk.ngrok-free.dev/api/auth/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      // تم إضافة فحص data.success بناءً على استجابة الباك إند
      if (!response.ok || data.success === false) {
        throw new Error(data.message || "فشل تسجيل الدخول، تأكد من صحة البيانات.");
      }

      // 1. حفظ التوكن
      localStorage.setItem("token", data.data.token);

      // 2. التعديل الجديد: حفظ اسم المستخدم في الـ localStorage ليعرضه الـ Header
      const currentName = data.data.admin?.name || data.data.user?.name || data.data.name || "Admin";
      localStorage.setItem("userName", currentName);

      // التوجيه إلى لوحة التحكم
      router.push(`/${locale}/dashboard`);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("حدث خطأ غير متوقع.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      {/* رسالة الخطأ بتنسيق أنيق وبنفس اللون الأحمر */}
      {error && (
        <div className="text-red-500 text-sm font-medium text-start px-4 py-3 rounded-xl bg-red-500/5 border border-red-500/20">
          {error}
        </div>
      )}

      {/* حقل البريد الإلكتروني */}
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-foreground/85 mb-2 tracking-tight"
        >
          {translations.email}
        </label>
        <div className="relative group">
          {/* أيقونة الإيميل تتفاعل مع التركيز */}
          <div className="absolute inset-y-0 inset-s-0 flex items-center ps-4 pointer-events-none text-foreground/45 group-focus-within:text-primary transition-colors duration-200">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full ps-11 pe-4 py-3.5 rounded-xl border border-border/90 bg-background/80 text-foreground placeholder:text-foreground/35 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-primary/40 focus:bg-background focus:outline-none focus:ring-4 focus:ring-primary/15 focus:border-primary transition-all duration-200 text-start"
            placeholder={translations.email}
          />
        </div>
      </div>

      {/* حقل كلمة المرور */}
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-foreground/85 mb-2 tracking-tight"
        >
          {translations.password}
        </label>
        <div className="relative group">
          {/* زر أيقونة القفل يتفاعل مع التركيز والنقر */}
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 inset-s-0 flex items-center ps-4 cursor-pointer text-foreground/45 hover:text-primary group-focus-within:text-primary/80 active:scale-95 transition-all duration-200 z-10 focus:outline-none"
            title={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          >
            {showPassword ? (
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"
                />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            )}
          </button>

          <input
            type={showPassword ? "text" : "password"}
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full ps-11 pe-4 py-3.5 rounded-xl border border-border/90 bg-background/80 text-foreground placeholder:text-foreground/35 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-primary/40 focus:bg-background focus:outline-none focus:ring-4 focus:ring-primary/15 focus:border-primary transition-all duration-200 text-start"
            placeholder={translations.password}
          />
        </div>
      </div>

      {/* زر تسجيل الدخول */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full mt-2 bg-primary hover:bg-secondary text-primary-foreground font-semibold py-3.5 px-4 rounded-xl transition-all duration-200 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-secondary/25 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:scale-100"
      >
        {isLoading ? "..." : translations.login_btn}
      </button>
    </form>
  );
}
