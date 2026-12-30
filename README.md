# SKY PXEL

الموقع الرسمي لسيرفر SKY PXEL — Minecraft Java.

## النشر

الموقع static ويُنشر على GitHub Pages بواسطة workflow الموجود في `.github/workflows/pages.yml`.

## تفعيل التقديم ولوحة الإدارة

ميزة الطلبات تحتاج مشروع Supabase حتى لا تصبح معلومات المتقدمين مكشوفة:

1. أنشئ مشروعًا في Supabase.
2. نفّذ `supabase/schema.sql` من SQL Editor.
3. أضف حساب الأدمن من Supabase Authentication، ثم أضف UUID الخاص به إلى جدول `admin_users` من SQL Editor.
4. انسخ `assets/config.example.js` إلى `assets/config.js` وضع Project URL و anon/public key. لا تضع `service_role` key في الموقع.
5. ارفع `assets/config.js` إلى المستودع ثم انتظر نشر GitHub Pages.

تظل روابط Discord وMinecraft ظاهرة إذا لم تُضبط Supabase بعد. نموذج الطلب ولوحة الإدارة يعملان بعد إكمال الخطوات أعلاه.
