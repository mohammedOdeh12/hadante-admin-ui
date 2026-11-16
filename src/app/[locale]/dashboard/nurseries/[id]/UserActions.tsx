"use client";

import { useState, useEffect } from "react";
import Modal from "../../components/ui/Modal";
import ConfirmAlert from "../../components/ui/ConfirmAlert";
import CustomSelect from "../../components/ui/CustomSelect";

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

interface UserActionsProps {
  user: StaffUser;
  locale: string;
}

// الواجهة الجديدة لحل مشكلة any في الـ payload
interface UpdateUserPayload {
  name: string;
  email: string;
  is_active: boolean;
  role_id: number | null;
  password?: string;
}

export default function UserActions({ user, locale }: UserActionsProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const [roles, setRoles] = useState<Role[]>([]);

  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    is_active: user.is_active ? "true" : "false",
    role_id: user.role ? user.role.id.toString() : "",
    password: "", 
  });

  useEffect(() => {
    if (isEditOpen && roles.length === 0) {
      const fetchRoles = async () => {
        try {
          const token = localStorage.getItem("token");
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
          const response = await fetch(`${apiUrl}/api/admin/roles`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "ngrok-skip-browser-warning": "true",
            },
          });
          const data = await response.json();
          if (data.success) {
            setRoles(data.data);
          }
        } catch (error) {
          console.error("Failed to fetch roles", error);
        }
      };
      fetchRoles();
    }
  }, [isEditOpen, roles.length]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditLoading(true);

    try {
      const token = localStorage.getItem("token");
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      // 1. استخدام الواجهة (UpdateUserPayload) بدلاً من (any)
      const payload: UpdateUserPayload = {
        name: formData.name,
        email: formData.email,
        is_active: formData.is_active === "true",
        role_id: formData.role_id ? parseInt(formData.role_id) : null,
      };

      if (formData.password) {
        payload.password = formData.password;
      }

      const response = await fetch(`${apiUrl}/api/admin/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "فشل في تعديل بيانات الموظف");
      }

      setIsEditOpen(false);
      window.location.reload(); 
    } catch (error) {
      console.error(error);
      alert("حدث خطأ أثناء التعديل");
    } finally {
      setIsEditLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleteLoading(true);
    try {
      const token = localStorage.getItem("token");
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      const response = await fetch(`${apiUrl}/api/admin/users/${user.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });

      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || "فشل في حذف الموظف");
      }

      setIsDeleteOpen(false);
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("حدث خطأ أثناء الحذف");
    } finally {
      setIsDeleteLoading(false);
    }
  };

  const roleOptions = [
    { value: "", label: locale === "ar" ? "بدون دور" : "No Role" },
    ...roles.map((r) => ({ value: r.id.toString(), label: r.name })),
  ];

  return (
    <>
      <div className="flex items-center gap-3">
        {/* زر التعديل */}
        <button 
          onClick={() => setIsEditOpen(true)}
          className="text-secondary hover:text-primary transition-all transform hover:scale-110" 
          title={locale === "ar" ? "تعديل" : "Edit"}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>

        {/* زر الحذف */}
        <button 
          onClick={() => setIsDeleteOpen(true)}
          className="text-red-500 hover:text-red-700 transition-all transform hover:scale-110" 
          title={locale === "ar" ? "حذف" : "Delete"}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* مودال التعديل */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title={locale === "ar" ? "تعديل بيانات الموظف" : "Edit Staff Member"}
        locale={locale}
      >
        <form onSubmit={handleEdit} className="max-h-[75vh] overflow-y-auto custom-scrollbar">
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1 text-start">
                {locale === "ar" ? "الاسم *" : "Name *"}
              </label>
              <input 
                type="text" name="name" required value={formData.name} onChange={handleChange} 
                className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/40 outline-none transition-all text-start" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1 text-start">
                {locale === "ar" ? "البريد الإلكتروني *" : "Email *"}
              </label>
              <input 
                type="email" name="email" required value={formData.email} onChange={handleChange} 
                className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/40 outline-none transition-all text-start" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1 text-start">
                {locale === "ar" ? "كلمة المرور" : "Password"}
              </label>
              <input 
                type="text" name="password" value={formData.password} onChange={handleChange} 
                className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/40 outline-none transition-all text-start" 
                placeholder={locale === "ar" ? "اتركه فارغاً إذا لم ترد تغييره" : "Leave blank to keep current"} 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1 text-start">
                {locale === "ar" ? "الدور الوظيفي" : "Role"}
              </label>
              <CustomSelect
                name="role_id"
                value={formData.role_id}
                onChange={handleChange}
                options={roleOptions}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1 text-start">
                {locale === "ar" ? "الحالة" : "Status"}
              </label>
              <CustomSelect
                name="is_active"
                value={formData.is_active}
                onChange={handleChange}
                options={[
                  { value: "true", label: locale === "ar" ? "نشط" : "Active" },
                  { value: "false", label: locale === "ar" ? "غير نشط" : "Inactive" }
                ]}
              />
            </div>
          </div>
          
          <div className="px-6 py-4 border-t border-border flex justify-end gap-3 bg-secondary/5">
            <button type="button" onClick={() => setIsEditOpen(false)} className="px-5 py-2.5 rounded-lg border border-border text-foreground font-medium hover:bg-foreground/5 transition-colors">
              {locale === "ar" ? "إلغاء" : "Cancel"}
            </button>
            <button type="submit" disabled={isEditLoading} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-secondary transition-colors shadow-sm disabled:opacity-70 flex items-center justify-center min-w-30">
              {isEditLoading ? "..." : locale === "ar" ? "حفظ التعديلات" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* نافذة تأكيد الحذف */}
      <ConfirmAlert
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        isLoading={isDeleteLoading}
        title={locale === "ar" ? "تأكيد الحذف" : "Confirm Delete"}
        message={locale === "ar" ? `هل أنت متأكد من حذف الموظف نهائياً؟` : `Are you sure you want to permanently delete ?`}
        locale={locale}
      />
    </>
  );
}