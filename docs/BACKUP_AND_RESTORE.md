# النسخة الاحتياطية واستعادة البيانات

هذه التعليمات تحافظ على البيانات القديمة ولا تنفذ أي حذف.

## النسخة الاحتياطية من Supabase

1. افتح Supabase Dashboard للمشروع.
2. ادخل إلى **Database > Backups** واحفظ نسخة احتياطية يومية أو نقطة زمنية إذا كانت الخطة تدعم ذلك.
3. نفذ تصديراً محلياً من SQL Editor بالجداول المطلوبة:

```sql
COPY public.categories TO STDOUT WITH CSV HEADER;
COPY public.listings TO STDOUT WITH CSV HEADER;
COPY public.orders TO STDOUT WITH CSV HEADER;
COPY public.comments TO STDOUT WITH CSV HEADER;
COPY public.promotion_requests TO STDOUT WITH CSV HEADER;
```

لا تصدّر `app_settings` ولا رمز الإدارة إلى GitHub.

## نسخ رمز المستودع

احتفظ بتصدير Git قبل أي دمج كبير، وأنشئ وسم release بعد كل نسخة مستقرة:

```bash
git switch main
git pull --ff-only
git tag -a v1.0.0 -m "نسخة مستقرة للتقلاق ببلاش"
git push origin v1.0.0
```

لا تنفذ الأمر إلا بعد موافقة صاحب المشروع.

## الاستعادة

استعد قاعدة البيانات فقط من نسخة Supabase موثقة، ثم نفذ ترحيلات المشروع بالترتيب.
لا تحذف الجداول أو الصور الموجودة، ولا تعدّل رمز الإدارة من GitHub.
