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

## النشر المجاني على GitHub Pages

1. فعّل GitHub Pages من إعدادات المستودع، واختر المصدر **GitHub Actions**.
2. أضف متغير مستودع باسم `VITE_SUPABASE_URL` بقيمة عنوان مشروع Supabase.
3. أضف secret باسم `VITE_SUPABASE_ANON_KEY` بقيمة publishable/anon key فقط.
4. ارفع التغييرات إلى الفرع `main`.
5. سيبني workflow النشر ويصدر الموقع تلقائياً.
