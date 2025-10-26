import mongoose from "mongoose";
import dotenv from "dotenv";
import StageTemplate from "../src/models/StageTemplate.js";

dotenv.config();

const templates = [
  { order: 1, name: "File preparation in progress", nameAr: "جارِ إعداد الملف", mode: "full", headline: "The file is being prepared" },
  { order: 2, name: "File prepared", nameAr: "تم إعداد الملف", mode: "full", headline: "File preparation completed" },
  { order: 3, name: "Case submission in progress", nameAr: "جارِ تقديم القضية", mode: "link", defaultLink: "https://www.canada.ca/en/services/immigration-citizenship.html" },
  { order: 4, name: "Case submitted", nameAr: "تم تقديم القضية", mode: "full", headline: "Case submitted" },
  { order: 5, name: "Case review in progress", nameAr: "جارِ مراجعة القضية", mode: "link", defaultLink: "https://www.canada.ca/en/services/immigration-citizenship.html" },
  { order: 6, name: "Case accepted", nameAr: "تمت مراجعة القضية", mode: "full", headline: "Case accepted" },
  { order: 7, name: "Case registration in progress", nameAr: "جارِ تحويل الطلب إلى IRCC", mode: "link", defaultLink: "https://www.canada.ca/en/services/immigration-citizenship.html" },
  { order: 8, name: "Case registered", nameAr: "تم تحويل الطلب إلى IRCC", mode: "full", headline: "Case registered at IRCC" },
  { order: 9, name: "File referral to embassy in progress", nameAr: "جارِ إحالة الملف إلى السفارة", mode: "link", defaultLink: "https://www.international.gc.ca" },
  { order: 10, name: "File referred to embassy", nameAr: "تم إحالة الملف إلى السفارة", mode: "full", headline: "File referred to embassy" },
  { order: 11, name: "Client contact in progress", nameAr: "جارِ الاتصال بالعميل", mode: "link", defaultLink: "https://www.international.gc.ca" },
  { order: 12, name: "Client contacted", nameAr: "تم الاتصال بالعميل", mode: "full", headline: "Client contacted" },
  { order: 13, name: "Awaiting additional documents", nameAr: "جارِ انتظار وثائق إضافية", mode: "link", defaultLink: "https://ircc.canada.ca/english/helpcentre/answer.asp?qnum=1310&top=23" },
  { order: 14, name: "Documents received", nameAr: "تم استلام الوثائق", mode: "full", headline: "Documents received" },
  { order: 15, name: "Document translation in progress", nameAr: "جارِ ترجمة المستندات", mode: "link", defaultLink: "https://www.canada.ca/en/immigration-refugees-citizenship/corporate/publications-manuals/operational-bulletins-manuals/standard-requirements/translation.html" },
  { order: 16, name: "Documents translated", nameAr: "تم ترجمة المستندات", mode: "full", headline: "Documents translated" },
  { order: 17, name: "Documents adding in progress", nameAr: "جارِ إضافة المستندات المترجمة", mode: "link", defaultLink: "https://secure.cic.gc.ca/ClientContact/en/Application/Form/72" },
  { order: 18, name: "Translated documents added", nameAr: "تم إضافة المستندات إلى الملف", mode: "full", headline: "Translated documents added" },
  { order: 19, name: "File review in progress at SBSA", nameAr: "SBSA جارِ مراجعة الملف", mode: "link", defaultLink: "https://www.cbsa-asfc.gc.ca/menu-eng.html" },
  { order: 20, name: "File reviewed by SBSA", nameAr: "تمت المراجعة", mode: "full", headline: "File reviewed by SBSA" },
  { order: 21, name: "File study in progress at CSIS", nameAr: "CSIS جارِ الدراسة", mode: "link", defaultLink: "https://www.canada.ca/en/security-intelligence-service/integrated-threat-assessment-centre.html" },
  { order: 22, name: "File studied by CSIS", nameAr: "تمت الدراسة", mode: "full", headline: "File studied by CSIS" },
  { order: 23, name: "File check in progress at RCMP", nameAr: "RCMP جارِ فحص الملف", mode: "link", defaultLink: "https://rcmp.ca/en/criminal-records/criminal-record-checks" },
  { order: 24, name: "File checked by RCMP", nameAr: "تم الفحص", mode: "full", headline: "File checked by RCMP" },
  { order: 25, name: "File evaluation in progress at IOM", nameAr: "IOM جارِ تقييم الملف", mode: "link", defaultLink: "https://www.iom.int/countries/canada" },
  { order: 26, name: "File evaluated by IOM", nameAr: "تم تقييم الملف", mode: "full", headline: "File evaluated by IOM" },
  { order: 27, name: "File processing in progress at UN", nameAr: "UN جارِ المعالجة", mode: "link", defaultLink: "https://www.unhcr.ca/in-canada/unhcr-role-resettlement/refugee-resettlement-canada/" },
  { order: 28, name: "File processed by UN", nameAr: "تم معالجة الملف", mode: "full", headline: "File processed by UN" },
  { order: 29, name: "Provincial decision in progress", nameAr: "جارِ اتخاذ القرار من المقاطعة", mode: "link", defaultLink: "https://www.ontario.ca/page/ontario-immigrant-nominee-program-oinp" },
  { order: 30, name: "Provincial decision issued", nameAr: "تم اتخاذ القرار", mode: "full", headline: "Provincial decision issued" },
  { order: 31, name: "Final decision in progress", nameAr: "جارِ إصدار القرار النهائي", mode: "link", defaultLink: "https://www.irb-cisr.gc.ca/en/Pages/index.aspx" },
  { order: 32, name: "Final decision issued", nameAr: "صدر القرار النهائي", mode: "full", headline: "Final decision issued" },
  { order: 33, name: "File result sending to embassy in progress", nameAr: "جارِ إرسال النتيجة إلى السفارة", mode: "link", defaultLink: "https://international.canada.ca/en/global-affairs" },
  { order: 34, name: "File result sent to embassy", nameAr: "تم إرسال النتيجة إلى السفارة", mode: "full", headline: "File result sent to embassy" },
  { order: 35, name: "Appointment scheduling in progress", nameAr: "جارِ تحديد الموعد", mode: "link", defaultLink: "https://international.canada.ca/en/global-affairs" },
  { order: 36, name: "Appointment scheduled", nameAr: "تم تحديد الموعد", mode: "full", headline: "Appointment scheduled" },
  { order: 37, name: "Client contact in progress", nameAr: "جارِ الاتصال بالعميل", mode: "full", headline: "Client contact in progress" },
  { order: 38, name: "Client contacted", nameAr: "تم الاتصال بالعميل", mode: "full", headline: "Client contacted" },
  { order: 39, name: "Hotel booking in progress", nameAr: "جارِ حجز الفندق", mode: "link", defaultLink: "https://migrantcentres.iom.int/en/toolkit/hotels-guest-houses-and-private-accommodation" },
  { order: 40, name: "Hotel has been booked", nameAr: "تم حجز الفندق", mode: "full", headline: "Hotel booked" },
  { order: 41, name: "File anchoring in progress", nameAr: "جارِ تثبيت الملف", mode: "full", headline: "File anchoring in progress" },
  { order: 42, name: "File anchored", nameAr: "تم تثبيت الملف", mode: "full", headline: "File anchored" },
  { order: 43, name: "Awaiting client's hotel check-in", nameAr: "جارِ انتظار تسجيل دخول العميل", mode: "full", headline: "Awaiting hotel check-in" },
  { order: 44, name: "Client checked into hotel", nameAr: "قام العميل بتسجيل الدخول", mode: "link", defaultLink: null },
  { order: 45, name: "Travel procedures in progress", nameAr: "جارِ تنفيذ إجراءات السفر", mode: "link", defaultLink: null },
  { order: 46, name: "Travel procedures completed", nameAr: "أكملت الإجراءات", mode: "link", defaultLink: null },
  { order: 47, name: "Awaiting medical test results", nameAr: "في انتظار نتائج التحاليل الطبية", mode: "link", defaultLink: null },
  { order: 48, name: "Medical test results issued", nameAr: "صدرت نتائج التحاليل", mode: "link", defaultLink: null },
  { order: 49, name: "Passport issuance in progress", nameAr: "جارِ إصدار جواز السفر الكندي", mode: "link", defaultLink: null },
  { order: 50, name: "Passport delivered to client", nameAr: "تم تسليم الجواز للعميل", mode: "link", defaultLink: null },
  { order: 51, name: "Departure date scheduling in progress", nameAr: "جارِ تحديد موعد السفر", mode: "link", defaultLink: null },
  { order: 52, name: "Departure date scheduled", nameAr: "تم تحديد موعد السفر", mode: "link", defaultLink: null },
  { order: 53, name: "Flight departed to Canada", nameAr: "غادرت الرحلة", mode: "link", defaultLink: null },
  { order: 54, name: "Flight arrived in Canada", nameAr: "أكملت الإجراءات", mode: "link", defaultLink: null },
  { order: 55, name: "Canada airport procedures", nameAr: "إجراءات مطار كندا", mode: "link", defaultLink: null },
  { order: 56, name: "Canada airport procedures completed", nameAr: "أكملت الإجراءات", mode: "link", defaultLink: null },
  { order: 57, name: "Awaiting client transfer to hotel", nameAr: "في انتظار نقل العميل إلى الفندق", mode: "link", defaultLink: null },
  { order: 58, name: "Client arrived at hotel", nameAr: "وصل العميل إلى الفندق", mode: "link", defaultLink: null },
  { order: 59, name: "House allocation in progress", nameAr: "جارِ تخصيص منزل", mode: "link", defaultLink: null },
  { order: 60, name: "House allocated to client", nameAr: "تم تخصيص المنزل", mode: "link", defaultLink: null }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    await StageTemplate.deleteMany({});
    
    await StageTemplate.insertMany(templates);
    
    mongoose.disconnect();
  } catch (error) {
    console.error("Error seeding stage templates:", error);
    process.exit(1);
  }
}

seed();
