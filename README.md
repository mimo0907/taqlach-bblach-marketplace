# التقلاق ببلاش

سوق إلكتروني جزائري مبني بـ React وVite وSupabase.

## التشغيل محلياً

```bash
npm ci
cp .env.example .env
npm run dev
```

املأ `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY` في ملف `.env`.
لا تضع أبداً مفتاح `service_role` في الواجهة أو في GitHub.

## إعداد قاعدة البيانات

نفّذ ملف `supabase/external_schema_setup.sql` داخل SQL Editor في مشروع Supabase الخاص بك،
ثم انشر دالة الإدارة من مجلد `supabase/functions/admin` وحدّد المتغيرات السريّة اللازمة.
لتحديث قاعدة بيانات مُعدّة سابقاً، نفّذ الترحيل
`supabase/migrations/20261221220000_security_hardening.sql` ثم حدّث دالة الإدارة.
الترحيل لا يغيّر رموز الإدارة المحفوظة ولا سجلات السوق أو الصور الموجودة.
بعد إعداد الجداول، عيّن رمز إدارة قويّاً لا يقل عن 16 حرفاً في SQL Editor، قبل إتاحة لوحة الإدارة:

```sql
UPDATE public.app_settings
SET admin_code = 'REPLACE_WITH_A_RANDOM_SECRET_OF_AT_LEAST_16_CHARACTERS',
    updated_at = now()
WHERE id = true AND admin_code = '';
```

استبدل القيمة السرية قبل التنفيذ، ولا تحفظها في GitHub أو ملفات الواجهة. الإعداد لا يغيّر
رمز الإدارة الموجود في قواعد البيانات الحالية؛ إذا كان لا يزال `admin1234`، غيّره يدوياً
من لوحة الإدارة بعد تطبيق تحديثات قاعدة البيانات.

تحديث قاعدة البيانات يضع حدّاً أقصى 5 ميغابايت للصورة، ويقبل أنواع الصور فقط على مستوى
Supabase Storage وRLS. لا يحذف أو يعدّل الصور الموجودة.

قاعدة البيانات الحالية لا تملك جدول مستخدمين أو مصادقة زبائن/بائعين؛ الموقع مصمم للنشر
والطلب دون حساب. لا يوجد حالياً فلتر بلدية؛ ويجب تطبيق ترحيلات الترويج قبل إرسال الطلبات.

تمت إضافة صفحة الترويج، طلبات الترويج، روابط المشاركة، وروابط حسابات التواصل في هذا الفرع.
لتفعيل روابط حساباتك في GitHub Actions أو بيئة البناء المحلية، عيّن متغيرات
`VITE_FACEBOOK_URL` و`VITE_INSTAGRAM_URL` و`VITE_TIKTOK_URL` و`VITE_WHATSAPP_URL`.
تعليمات النسخ الاحتياطي والاستعادة موجودة في `docs/BACKUP_AND_RESTORE.md`.

## النشر المجاني على GitHub Pages

1. فعّل GitHub Pages من إعدادات المستودع، واختر المصدر **GitHub Actions**.
2. أضف متغير مستودع باسم `VITE_SUPABASE_URL` بقيمة عنوان مشروع Supabase.
3. أضف secret باسم `VITE_SUPABASE_ANON_KEY` بقيمة publishable/anon key فقط.
4. ارفع التغييرات إلى الفرع `main`.
5. سيبني workflow النشر ويصدر الموقع تلقائياً.
