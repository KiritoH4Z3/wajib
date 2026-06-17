/**
 * Arabic stub. The high-visibility labels are translated; the rest fall back to
 * English so the dictionary shape stays complete and RTL layout is demonstrable.
 * Full localisation is out of scope for the prototype (see README).
 */
import type { Dictionary } from "./en";

export const ar: Dictionary = {
  app: {
    name: "واجب",
    tagline: "الامتثال الإماراتي على الطيار الآلي",
  },
  nav: {
    dashboard: "لوحة التحكم",
    calendar: "التقويم",
    alerts: "التنبيهات",
    firm: "عرض المكتب",
    onboarding: "إضافة شركة",
    settings: "الإعدادات",
    design: "نظام التصميم",
  },
  status: {
    COMPLIANT: "ملتزم",
    DUE_SOON: "قريب الاستحقاق",
    OVERDUE: "متأخر",
    DONE: "منجز",
  },
  category: {
    CORPORATE_TAX: "ضريبة الشركات",
    VAT: "ضريبة القيمة المضافة",
    TRADE_LICENCE: "الرخصة التجارية",
    WPS_PAYROLL: "حماية الأجور",
    IMMIGRATION: "التأشيرات والهويات",
    RELIEF: "الإعفاء الضريبي",
  },
  common: {
    company: "الشركة",
    allCompanies: "كل الشركات",
    category: "الفئة",
    allCategories: "كل الفئات",
    dueDate: "تاريخ الاستحقاق",
    fineAtRisk: "الغرامة المحتملة",
    daysRemaining: "الأيام المتبقية",
    whatToDo: "الإجراء المطلوب",
    source: "المصدر",
    markDone: "وضع علامة منجز",
    markedDone: "تم الإنجاز",
    snooze: "تأجيل 30 يوماً",
    export: "تصدير .ics",
    viewDetails: "عرض التفاصيل",
    addCompany: "إضافة شركة",
    sendTest: "إرسال تنبيه تجريبي",
    reset: "إعادة ضبط البيانات",
    employees: "موظفين",
    jurisdiction: "الولاية",
    trn: "الرقم الضريبي",
    licence: "الرخصة التجارية",
  },
  dashboard: {
    heroLabel: "قيمة الغرامات المتجنبة هذا العام (درهم)",
    heroSub: "مجموع الغرامات التي أنت على المسار الصحيح لتجنبها عبر كل الشركات.",
    trafficTitle: "الامتثال بنظرة سريعة",
    next5: "أقرب 5 مواعيد",
    health: "صحة الامتثال — الأشهر الـ12 القادمة",
    portfolio: "ملخص المحفظة",
    noDeadlines: "لا شيء مستحق — كل شيء على ما يرام.",
  },
  alerts: {
    title: "مركز التنبيهات",
    schedule: "جدول التنبيهات",
    scheduleSub: "تُرسل التذكيرات قبل 90 / 60 / 30 / 7 / 1 يوماً من كل موعد.",
    whatsapp: "واتساب",
    email: "البريد الإلكتروني",
    preview: "معاينة الرسالة",
  },
  firm: {
    title: "محفظة المكتب",
    subtitle: "كل شركة عميلة، أقرب موعد وإجمالي المخاطر في لوحة واحدة.",
    clients: "العملاء",
    nearestDeadline: "أقرب موعد",
    totalAtRisk: "إجمالي المخاطر",
  },
  disclaimer:
    "لأغراض المعلومات فقط — وليست استشارة ضريبية أو قانونية. المواعيد وقيم الغرامات استرشادية ويجب تأكيدها مع الجهة الإماراتية المختصة أو مستشار مؤهل.",
};
