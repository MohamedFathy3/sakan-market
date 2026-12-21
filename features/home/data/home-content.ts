export type FeatureIcon = "keys" | "handshake" | "wallet";

export const homeFeatures: { icon: FeatureIcon; title: string; text: string }[] = [
  { icon: "keys", title: "تشكيلة وحدات متنوعة", text: "شاليهات وشقق وفلل واستوديوهات للبيع والإيجار، في مكان واحد." },
  { icon: "handshake", title: "إعلانات متراجعة وتواصل مباشر", text: "إعلانات الأعضاء بتتراجع قبل النشر، وبتكلم صاحب الإعلان على واتساب." },
  { icon: "wallet", title: "على قد ميزانيتك", text: "حدد أقصى سعر والمكان ونوع الوحدة، وشوف اللي يناسبك بس." },
];

export type Article = { slug: string; title: string; image: string; date: string; text: string; body: string[] };

export const articles: Article[] = [
  {
    slug: "inspect-before-paying", title: "عاين قبل ما تدفع", image: "/images/modern-house.jpg", date: "2026-12-13",
    text: "شوف الوحدة بنفسك وتأكد إن الصور مطابقة للواقع قبل أي مقدم.",
    body: [
      "الصور بتديك فكرة، لكن المعاينة هي اللي بتأكدلك حالة الوحدة والمنطقة حواليها.",
      "جرّب المية والكهربا والتكييف، وبص على الرطوبة والتشطيب، واسأل عن الخدمات القريبة.",
      "ما تحولش أي فلوس قبل ما تعاين وتتأكد من هوية اللي بتتعامل معاه.",
    ],
  },
  {
    slug: "check-the-papers", title: "اتأكد من الورق", image: "/images/modern-living.jpg", date: "2026-12-13",
    text: "في البيع راجع سند الملكية مع محامي قبل ما توقع.",
    body: [
      "قبل ما توقع على عقد بيع، اطلب تشوف سند الملكية وتسلسله.",
      "خلي محامي يراجع الورق ويتأكد إن مفيش نزاعات أو أقساط متأخرة على الوحدة.",
      "لو الوحدة في مشروع، اسأل الشركة المطورة عن شروط التنازل ورسومه.",
    ],
  },
  {
    slug: "write-the-agreement", title: "اكتب كل الاتفاق", image: "/images/luxury-interior.jpg", date: "2026-12-13",
    text: "المدة والسعر والتأمين ومصاريف الخدمات يتكتبوا في العقد.",
    body: [
      "أي حاجة اتفقتوا عليها شفوي اكتبوها: المدة، السعر، ومواعيد الدخول والخروج.",
      "حددوا مبلغ التأمين وإمتى بيترد، ومين اللي بيدفع المرافق والصيانة.",
      "صوّر حالة الوحدة وقت الاستلام واحتفظ بنسخة من العقد.",
    ],
  },
];

// آراء تجريبية للعرض فقط (sample: true بتظهر عليها علامة "عينة قبل الإطلاق").
// غيّرهم ببيانات حقيقية وشيل sample، أو فضّي القائمة والقسم هيختفي.
export type Testimonial = { name: string; city: string; text: string; rating: number; photoUrl?: string; sample?: boolean };

export const testimonials: Testimonial[] = [1, 2, 3].map((n) => ({
  name: `اسم تجريبي ${n}`, city: "مدينة تجريبية", rating: 5, sample: true,
  text: "نص تجريبي لعرض شكل الرأي فقط. يُستبدل بمراجعة حقيقية وبموافقة صاحبها قبل الإطلاق.",
}));

export type Partner = { name: string; logoUrl?: string };

// شعارات تجريبية لأسماء مش حقيقية: بدّل الملفات في public/partners بشعارات الشركاء الحقيقيين
export const partners: Partner[] = ["البيت", "الساحل", "الأبراج", "المفتاح", "الواحة", "المدينة"].map((name, index) => ({
  name: `${name} (شعار تجريبي)`,
  logoUrl: `/partners/partner-${index + 1}.svg`,
}));
