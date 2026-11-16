"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import StatusBadge from "./components/ui/StatusBadge"; 
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"; 

interface SubscriptionData {
  status: string;
  amount_paid: string;
  created_at: string;
}

interface NurseryData {
  id: number;
  name: string;
  created_at: string;
  is_active: boolean;
}

interface ChartDataPoint {
  name: string;
  revenue: number;
  nurseries: number;
}

export default function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);

  const [stats, setStats] = useState({
    nurseries: 0,
    activeSubscriptions: 0,
    revenue: 0,
    roles: 0,
    recentNurseries: [] as NurseryData[],
  });
  
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        
        const headers = { 
          "Authorization": `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true" 
        };

        const [nurseriesRes, subsRes, rolesRes] = await Promise.all([
          fetch(`${apiUrl}/api/admin/nurseries`, { headers }),
          fetch(`${apiUrl}/api/admin/nursery-subscriptions`, { headers }),
          fetch(`${apiUrl}/api/admin/roles`, { headers }),
        ]);

        const [nurseriesData, subsData, rolesData] = await Promise.all([
          nurseriesRes.json(),
          subsRes.json(),
          rolesRes.json(),
        ]);

        const subs: SubscriptionData[] = subsData.data || [];
        const nurseriesList: NurseryData[] = nurseriesData.data || [];
        
        const activeSubs = subs.filter(s => s.status === "active").length;
        const totalRevenue = subs.reduce((sum, s) => sum + parseFloat(s.amount_paid || "0"), 0);

        setStats({
          nurseries: nurseriesList.length,
          activeSubscriptions: activeSubs,
          revenue: totalRevenue,
          roles: (rolesData.data || []).length,
          recentNurseries: nurseriesList.slice(0, 4), 
        });

        const data: ChartDataPoint[] = [
          { name: 'Jan', revenue: 4000, nurseries: 2 },
          { name: 'Feb', revenue: 3000, nurseries: 1 },
          { name: 'Mar', revenue: 2000, nurseries: 5 },
          { name: 'Apr', revenue: 2780, nurseries: 3 },
          { name: 'May', revenue: 1890, nurseries: 7 },
          { name: 'Jun', revenue: 2390, nurseries: 4 },
          { name: 'Jul', revenue: 3490, nurseries: 8 },
          { name: 'Aug', revenue: 4200, nurseries: 2 },
          { name: 'Sep', revenue: 3100, nurseries: 6 },
          { name: 'Oct', revenue: 2500, nurseries: 3 },
          { name: 'Nov', revenue: 3800, nurseries: 9 },
          { name: 'Dec', revenue: totalRevenue > 0 ? totalRevenue : 4300, nurseries: 4 },
        ];
        setChartData(data);

      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString(locale === "ar" ? "ar-JO" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const statCards = [
    {
      title: locale === "ar" ? "إجمالي الحضانات" : "Total Nurseries",
      value: stats.nurseries,
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />,
      color: "text-primary",
      bgColor: "bg-primary/10",
      link: `/${locale}/dashboard/nurseries`,
    },
    {
      title: locale === "ar" ? "الاشتراكات النشطة" : "Active Subscriptions",
      value: stats.activeSubscriptions,
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
      link: `/${locale}/dashboard/nursery-subscriptions`,
    },
    {
      title: locale === "ar" ? "إجمالي الإيرادات" : "Total Revenue",
      value: `$${stats.revenue.toLocaleString()}`,
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-100 dark:bg-amber-900/30",
      link: `/${locale}/dashboard/nursery-subscriptions`,
    },
    {
      title: locale === "ar" ? "أدوار النظام" : "System Roles",
      value: stats.roles,
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      link: `/${locale}/dashboard/roles`,
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      
      {/* 1. الترحيب الاحترافي (Hero Section) */}
      <div className="relative overflow-hidden bg-primary/90 p-8 rounded-2xl border border-primary/10 shadow-md">
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-white flex items-center gap-3">
            {locale === "ar" ? "نظام إدارة الحضانات الذكي" : "Smart Nursery Management System"}
          </h1>
          <p className="text-white/90 mt-3 text-base md:text-lg max-w-2xl text-start">
            {locale === "ar" 
              ? "مرحباً بك في لوحة تحكم الإدارة الشاملة. من هنا يمكنك مراقبة أداء النظام، إدارة الاشتراكات، والتحكم بصلاحيات الوصول لجميع الحضانات المشتركة." 
              : "Welcome to the Super Admin Dashboard. Monitor system performance, manage SaaS subscriptions, and control access levels across all registered nurseries."}
          </p>
          
          <div className="mt-6 flex flex-wrap gap-3">
             <Link href={`/${locale}/dashboard/nurseries`} className="px-5 py-2.5 bg-background text-primary font-bold rounded-lg hover:bg-white/90 transition-colors shadow-sm text-sm md:text-base">
                {locale === "ar" ? "استعراض الحضانات" : "Browse Nurseries"}
             </Link>
             <Link href={`/${locale}/dashboard/subscription-plans`} className="px-5 py-2.5 bg-transparent border border-white/40 text-white font-medium rounded-lg hover:bg-white/10 transition-colors shadow-sm text-sm md:text-base">
                {locale === "ar" ? "خطط الاشتراك (SaaS)" : "SaaS Plans"}
             </Link>
          </div>
        </div>
      </div>

      {/* 2. بطاقات الإحصائيات (KPI Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <Link 
            href={card.link} 
            key={index}
            className="group block bg-background border border-border/50 p-6 rounded-2xl shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden"
          >
            <div className="flex justify-between items-start relative z-10">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-foreground/60 tracking-wider">
                  {card.title}
                </h3>
                {isLoading ? (
                  <div className="h-10 w-24 bg-secondary/20 rounded animate-pulse"></div>
                ) : (
                  <p className="text-2xl md:text-3xl font-extrabold text-foreground group-hover:text-primary transition-colors">
                    {card.value}
                  </p>
                )}
              </div>
              <div className={`p-3.5 rounded-xl ${card.bgColor} ${card.color} group-hover:scale-110 transition-transform duration-300`}>
                <svg className="w-6 h-6 md:w-7 md:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {card.icon}
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 3. رسم بياني للإيرادات (Chart) باستخدام Recharts */}
        {/* التعديل 1: إعطاء min-h-[400px] للـ div لضمان عدم اختفائه على الموبايل */}
        <div className="lg:col-span-2 bg-background border border-border/50 rounded-2xl shadow-sm p-6 flex flex-col min-h-[400px]">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-base md:text-lg font-bold text-primary">
                 {locale === "ar" ? "نظرة عامة على الاشتراكات والإيرادات" : "Subscriptions & Revenue Overview"}
              </h2>
              <span className="text-xs font-medium bg-secondary/20 text-foreground/70 px-3 py-1 rounded-full">
                 {locale === "ar" ? "هذا العام" : "This Year"}
              </span>
           </div>
           
           {/* التعديل 2: تأمين مساحة فعلية للـ ResponsiveContainer بإعطائه minHeight و width 100% */}
           <div className="flex-1 w-full mt-4 min-h-75" dir="ltr">
             {isLoading ? (
               <div className="w-full h-full flex items-center justify-center">
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
               </div>
             ) : (
               <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                 <AreaChart
                   data={chartData}
                   margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                 >
                   <defs>
                     <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#9c1c38" stopOpacity={0.8}/>
                       <stop offset="95%" stopColor="#9c1c38" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#888', fontSize: 12}} dy={10} />
                   <YAxis axisLine={false} tickLine={false} tick={{fill: '#888', fontSize: 12}} dx={10} />
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                   <Tooltip 
                     contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                     itemStyle={{ color: '#9c1c38', fontWeight: 'bold' }}
                   />
                   <Area 
                     type="monotone" 
                     dataKey="revenue" 
                     name={locale === "ar" ? "الإيرادات $" : "Revenue $"}
                     stroke="#9c1c38" 
                     strokeWidth={3}
                     fillOpacity={1} 
                     fill="url(#colorRevenue)" 
                   />
                 </AreaChart>
               </ResponsiveContainer>
             )}
           </div>
        </div>

        {/* 4. آخر الحضانات المسجلة (Recent Activity) */}
        {/* التعديل 3: إعطاء min-h-[400px] للبطاقة حتى لا تنهار المساحة على الموبايل */}
        <div className="bg-background border border-border/50 rounded-2xl shadow-sm p-6 flex flex-col min-h-[400px]">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-base md:text-lg font-bold text-primary">
                 {locale === "ar" ? "أحدث الحضانات المشتركة" : "Recently Added Nurseries"}
              </h2>
           </div>
           
           {/* التعديل 4: إزالة overflow-y-auto إذا كان يسبب مشكلة، واستبداله بتصميم مرن */}
           <div className="flex-1 w-full flex flex-col">
              {isLoading ? (
                 <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                       <div key={i} className="flex gap-4 items-center">
                          <div className="w-12 h-12 bg-secondary/20 rounded-full animate-pulse"></div>
                          <div className="space-y-2 flex-1">
                             <div className="h-4 bg-secondary/20 w-3/4 rounded animate-pulse"></div>
                             <div className="h-3 bg-secondary/20 w-1/2 rounded animate-pulse"></div>
                          </div>
                       </div>
                    ))}
                 </div>
              ) : stats.recentNurseries.length > 0 ? (
                 <div className="space-y-5">
                    {stats.recentNurseries.map((nursery) => (
                       <div key={nursery.id} className="flex items-center justify-between p-3 hover:bg-secondary/5 rounded-xl transition-colors border border-transparent hover:border-primary/10">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                                {nursery.name.charAt(0).toUpperCase()}
                             </div>
                             <div>
                                <h4 className="text-sm font-semibold text-foreground capitalize">{nursery.name}</h4>
                                <p className="text-xs text-foreground/60">{formatDate(nursery.created_at)}</p>
                             </div>
                          </div>
                          <StatusBadge status={nursery.is_active} />
                       </div>
                    ))}
                 </div>
              ) : (
                 <div className="flex flex-col items-center justify-center flex-1 h-full min-h-[200px] text-foreground/40">
                    <svg className="w-12 h-12 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <p className="text-sm">{locale === "ar" ? "لا توجد حضانات مسجلة" : "No nurseries registered"}</p>
                 </div>
              )}
           </div>
           
           <div className="mt-auto pt-4 border-t border-border/50 text-center">
             <Link href={`/${locale}/dashboard/nurseries`} className="text-sm text-primary font-semibold hover:underline block w-full">
                {locale === "ar" ? "عرض جميع الحضانات" : "View All Nurseries"}
             </Link>
           </div>
        </div>
        
      </div>
    </div>
  );
}