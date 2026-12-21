export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <article className="bg-white rounded-3xl border border-stone-200 p-6 md:p-8 space-y-5 leading-relaxed">
        <h1 className="text-2xl font-extrabold text-stone-900">سياسة الخصوصية</h1>
        <p className="text-sm text-stone-600">يستخدم التقلاق ببلاش المعلومات التي يرسلها الزائر فقط لتشغيل سوق الإعلانات والتواصل وإدارة الطلبات والتعليقات والترويج.</p>
        <section><h2 className="font-bold text-stone-900">البيانات المخزنة</h2><p className="text-sm text-stone-600 mt-1">قد تُخزن بيانات الإعلان، الاسم ورقم الهاتف، الصور، التعليقات، الطلبات، وبيانات طلب الترويج في Supabase. لا تُستخدم هذه البيانات للبيع لأطراف إعلانية.</p></section>
        <section><h2 className="font-bold text-stone-900">المعلومات العامة</h2><p className="text-sm text-stone-600 mt-1">الإعلانات والاسم وصورة المنتج والمعلومات التي تعرضها طوعاً قد تكون عامة للمستخدمين والزوار.</p></section>
        <section><h2 className="font-bold text-stone-900">المشاركة والتواصل</h2><p className="text-sm text-stone-600 mt-1">روابط WhatsApp وFacebook وInstagram وTikTok تنقل المستخدم إلى منصة خارجية تخضع لسياسة الخصوصية الخاصة بها.</p></section>
        <section><h2 className="font-bold text-stone-900">الحذف والطلب</h2><p className="text-sm text-stone-600 mt-1">لطلب تصحيح بياناتك أو حذف إعلان أو تعليق أو صورة، استخدم لوحة الإدارة أو تواصل مع صاحب المشروع عبر وسائل التواصل الرسمية المدرجة في الموقع.</p></section>
        <section><h2 className="font-bold text-stone-900">التحديثات</h2><p className="text-sm text-stone-600 mt-1">آخر تحديث للسياسة: 21 ديسمبر 2026.</p></section>
      </article>
    </div>
  );
}
