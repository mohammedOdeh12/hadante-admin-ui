"use client";

import { useState, useEffect } from "react";
import Modal from "../../components/ui/Modal";
import CustomSelect from "../../components/ui/CustomSelect";

interface Role {
  id: number;
  name: string;
}

interface AddStaffButtonProps {
  nurseryId: string;
  locale: string;
}

export default function AddStaffButton({ nurseryId, locale }: AddStaffButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role_id: "",
    is_active: "true",
  });

  // جلب الأدوار بمجرد فتح الـ Modal
  useEffect(() => {
    if (isOpen && roles.length === 0) {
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
  }, [isOpen, roles.length]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        is_active: formData.is_active === "true",
        nursery_id: parseInt(nurseryId),
        role_id: formData.role_id ? parseInt(formData.role_id) : null,
      };

      const response = await fetch(`${apiUrl}/api/admin/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "فشل في إضافة الموظف");
      }

      setIsOpen(false);
      window.location.reload(); 
    } catch (error) {
      console.error(error);
      alert("حدث خطأ أثناء الإضافة");
    } finally {
      setIsLoading(false);
    }
  };

  const roleOptions = [
    { value: "", label: locale === "ar" ? "بدون دور" : "No Role" },
    ...roles.map((r) => ({ value: r.id.toString(), label: r.name })),
  ];

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-[#9c1c38] hover:bg-[#7a152c] text-white px-4 py-2.5 rounded-lg font-medium transition-all shadow-md hover:shadow-lg flex items-center gap-2 transform hover:-translate-y-0.5"
      >
        {locale === "ar" ? "إضافة موظف" : "Add Staff"}
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={locale === "ar" ? "إضافة موظف جديد" : "Add New Staff Member"}
        locale={locale}
      >
        <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto custom-scrollbar">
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
                {locale === "ar" ? "كلمة المرور *" : "Password *"}
              </label>
              <input 
                type="text" name="password" required value={formData.password} onChange={handleChange} 
                className="w-full px-4 py-2.5 rounded-lg border border-border focus:ring-2 focus:ring-primary/40 outline-none transition-all text-start" 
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
            <button type="button" onClick={() => setIsOpen(false)} className="px-5 py-2.5 rounded-lg border border-border text-foreground font-medium hover:bg-foreground/5 transition-colors">
              {locale === "ar" ? "إلغاء" : "Cancel"}
            </button>
            <button type="submit" disabled={isLoading} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-secondary transition-colors shadow-sm disabled:opacity-70 flex items-center justify-center min-w-30">
              {isLoading ? "..." : locale === "ar" ? "إضافة موظف" : "Add Staff"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}