"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import StatusBadge from "../../components/ui/StatusBadge";
// استدعاء مكون الأكشن الخاص بالموظفين
import UserActions from "./UserActions"; 
import AddStaffButton from "./AddStaffButton";

// تعريف الواجهات
interface Role {
  id: number;
  name: string;
}

interface StaffUser {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  role: Role | null;
}

interface NurseryDetails {
  id: number;
  name: string;
  users: StaffUser[];
}

function NurseryDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const locale = (params.locale as string) || "en";
  const id = params.id as string;

  const [nursery, setNursery] = useState<NurseryDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNurseryDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL ||
          "https://epidural-anointer-shrunk.ngrok-free.dev";

        const response = await fetch(`${apiUrl}/api/admin/nurseries/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        });

        const data = await response.json();
        if (data.success) {
          setNursery(data.data);
        } else {
          setError(data.message || "Failed to load nursery details");
        }
      } catch (err) {

        console.log("Error fetching nursery details:", err);

        setError("Error connecting to server");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchNurseryDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !nursery) {
    return (
      <div className="p-8 text-center text-red-500">
        <p className="text-xl font-bold">{error || "Nursery not found"}</p>
        <button
          onClick={() => router.back()}
          className="mt-4 px-6 py-2.5 bg-[#9c1c38] text-white rounded-lg hover:bg-[#7a152c] transition-colors"
        >
          {locale === "ar" ? "العودة" : "Go Back"}
        </button>
      </div>
    );
  }

  const staff = nursery.users || [];

  return (
    <div className="space-y-4">
      {/* الترويسة وزر العودة */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-[0px_2px_8px_0px_rgba(0,0,0,0.04)] border border-border/50">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2.5 bg-[#fcf8f9] hover:bg-[#f4e6e9] rounded-xl transition-colors text-primary"
          >
            {locale === "ar" ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            )}
          </button>
          <div>
            <h1 className="text-2xl font-bold text-primary">{nursery.name}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {locale === "ar"
                ? "إدارة موظفي وتفاصيل الحضانة"
                : "Manage nursery staff and details"}
            </p>
          </div>
        </div>

        {/* زر إضافة موظف */}
        <AddStaffButton nurseryId={id} locale={locale} />
      </div>

      {/* جدول الموظفين */}
      <div className="bg-white border border-border rounded-2xl shadow-[0px_2px_8px_0px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col">
        <div className="overflow-x-auto w-full custom-scrollbar">
          <table className="w-full text-sm text-start min-w-max border-collapse">
            <thead className="bg-secondary/5 text-primary border-b border-border">
              <tr className="whitespace-nowrap">
                <th className={`px-6 py-4 font-semibold tracking-wider ${locale === "ar" ? "text-right" : "text-left"}`}>
                  ID
                </th>
                <th className={`px-6 py-4 font-semibold tracking-wider ${locale === "ar" ? "text-right" : "text-left"}`}>
                  {locale === "ar" ? "الاسم" : "Name"}
                </th>
                <th className={`px-6 py-4 font-semibold tracking-wider ${locale === "ar" ? "text-right" : "text-left"}`}>
                  {locale === "ar" ? "البريد الإلكتروني" : "Email"}
                </th>
                <th className={`px-6 py-4 font-semibold tracking-wider ${locale === "ar" ? "text-right" : "text-left"}`}>
                  {locale === "ar" ? "الدور" : "Role"}
                </th>
                <th className={`px-6 py-4 font-semibold tracking-wider ${locale === "ar" ? "text-right" : "text-left"}`}>
                  {locale === "ar" ? "الحالة" : "Status"}
                </th>
                {/* 1. إضافة ترويسة الإجراءات */}
                <th className={`px-6 py-4 font-semibold tracking-wider ${locale === "ar" ? "text-right" : "text-left"}`}>
                  {locale === "ar" ? "الإجراءات" : "Actions"}
                </th>
              </tr>
            </thead>

            <tbody className="bg-white">
              {staff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <p className="text-lg font-medium text-gray-400">
                      {locale === "ar"
                        ? "لا يوجد موظفين مضافين لهذه الحضانة بعد."
                        : "No staff added to this nursery yet."}
                    </p>
                  </td>
                </tr>
              ) : (
                staff.map((user: StaffUser) => (
                  <tr
                    key={user.id}
                    className="hover:bg-[#fcf8f9] transition-colors group border-b border-gray-100 last:border-0"
                  >
                    <td className={`px-6 py-4 text-sm font-medium text-gray-700 whitespace-nowrap align-middle ${locale === "ar" ? "text-right" : "text-left"}`}>
                      {user.id}
                    </td>
                    <td className={`px-6 py-4 text-sm font-medium text-gray-900 min-w-50 align-middle capitalize ${locale === "ar" ? "text-right" : "text-left"}`}>
                      {user.name}
                    </td>
                    <td className={`px-6 py-4 text-sm text-gray-500 min-w-50 align-middle ${locale === "ar" ? "text-right" : "text-left"}`}>
                      {user.email}
                    </td>
                    <td className={`px-6 py-4 text-sm text-gray-500 min-w-37.5 align-middle ${locale === "ar" ? "text-right" : "text-left"}`}>
                      {user.role ? (
                        user.role.name
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-start whitespace-nowrap align-middle">
                      <StatusBadge status={user.is_active} />
                    </td>
                    {/* 2. إضافة خلية الإجراءات واستدعاء المكون */}
                    <td className="px-6 py-4 text-start whitespace-nowrap align-middle">
                      <UserActions user={user} locale={locale} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// المكون الأساسي الذي يغلف المحتوى بالـ Suspense
export default function NurseryDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      }
    >
      <NurseryDetailsContent />
    </Suspense>
  );
}