export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <article className="bg-white rounded-3xl border border-stone-200 p-6 md:p-8 space-y-5 leading-relaxed">
        <h1 className="text-2xl font-extrabold text-stone-900">سياسة الخصوصية</h1>
        <p className="text-sm text-stone-600">
          نحترم خصوصيتك. الموقع لا يطلب من الزبائن أو البائعين إنشاء حساب، ويجمع المعلومات التي تدخلها عند نشر إعلان أو إرسال طلب أو تعليق أو طلب ترويج.
        </p>
        <section>
          <h2 className="font-bold text-stone-900">ما المعلومات التي نجمعها؟</h2>
          <p className="text-sm text-stone-600 mt-1">قد تشمل الاسم ورقم الهاتف ومحتوى الإعلان والصور والتعليقات وبيانات الطلب أو الترويج. يستخدم الموقع Supabase لتخزين بيانات الخدمة وتشغيلها.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">ما الذي يظهر للزوار؟</h2>
          <p className="text-sm text-stone-600 mt-1">بعد الموافقة، يصبح الإعلان وصوره واسم البائع ورقم التواصل المرتبط به متاحاً للزوار. لا تضع في الإعلان معلومات لا تريد نشرها.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">الطلبات والترويج</h2>
          <p className="text-sm text-stone-600 mt-1">ترسل بيانات الطلب وطلب الترويج إلى إدارة الموقع للتواصل والمتابعة، ولا تظهر في قائمة الإعلانات العامة. طلب الترويج لا يعني موافقة تلقائية أو دفعاً.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">روابط وخدمات خارجية</h2>
          <p className="text-sm text-stone-600 mt-1">قد تفتح روابط التواصل والمشاركة تطبيقات أو مواقع خارجية مثل WhatsApp وFacebook وInstagram وTikTok، وتخضع بياناتك هناك لسياسات تلك الخدمات.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">طلب تصحيح أو حذف بيانات</h2>
          <p className="text-sm text-stone-600 mt-1">لطلب تعديل أو حذف إعلان أو بيانات تواصل أو صورة، راسل إدارة الموقع عبر حسابات التواصل المدرجة في أسفل الصفحة. قد نحتاج معلومات كافية لتحديد السجل المطلوب.</p>
        </section>
        <section>
          <h2 className="font-bold text-stone-900">حماية المعلومات</h2>
          <p className="text-sm text-stone-600 mt-1">نستخدم صلاحيات قاعدة البيانات للحد من الوصول إلى بيانات الطلبات الإدارية، لكن إرسال أي معلومة عبر الإنترنت ينطوي على مخاطر. لا ترسل كلمات مرور أو بيانات دفع عبر نماذج الموقع.</p>
        </section>
        <p className="text-xs text-stone-400">آخر تحديث: 21 ديسمبر 2026.</p>
      </article>
    </div>
  );
}
