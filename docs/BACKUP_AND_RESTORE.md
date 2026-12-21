# النسخة الاحتياطية واستعادة البيانات

هذه التعليمات تحافظ على البيانات القديمة ولا تنفذ أي حذف.

## النسخة الاحتياطية من Supabase

1. قبل تطبيق أي ترحيل، افتح Supabase Dashboard واحفظ نسخة من **Database > Backups** أو فعّل النسخ الآلي بحسب الخطة.
2. للتصدير المحلي، استخدم `pg_dump` مع عنوان قاعدة البيانات من إعدادات Supabase. لا تضع عنوان الاتصال في المستودع أو في سجل الأوامر المشترك:

```bash
read -rsp "Supabase database URL: " SUPABASE_DB_URL
echo
pg_dump "$SUPABASE_DB_URL" --format=custom --no-owner --no-acl \
  --exclude-table-data=public.app_settings \
  --exclude-table-data=public.admin_code_attempts \
  --file="marketplace-$(date +%F).dump"
unset SUPABASE_DB_URL
```

ملف النسخة يحتوي بيانات شخصية؛ خزّنه في مساحة خاصة ومشفّرة، ولا ترفعه إلى GitHub. احفظ ملفات الصور من **Storage** كنسخة منفصلة؛ تفريغ قاعدة البيانات لا ينسخ ملفات التخزين نفسها. لا تصدّر `app_settings` أو رمز الإدارة.

## نسخ رمز المستودع

يُحفظ كود المصدر في فروع Git وطلبات السحب. إنشاء tag أو نشر نسخة إصدار خطوة منفصلة تحتاج موافقة صاحب المشروع:

```bash
git switch main
git pull --ff-only
git tag -a v1.0.0 -m "نسخة مستقرة للتقلاق ببلاش"
git push origin v1.0.0
```

لا تنفذ الأمر إلا بعد موافقة صاحب المشروع.

## الاستعادة

اختبر الاستعادة أولاً في مشروع Supabase منفصل. ملف `pg_dump` بصيغة custom يحتاج `pg_restore`؛ لا تستعد مباشرة فوق قاعدة الإنتاج، لأن الاستعادة قد تستبدل بياناتها. استعد ملفات Storage من النسخة المنفصلة كذلك. لا تحذف الجداول أو الصور الموجودة، ولا تعدّل رمز الإدارة من GitHub.
