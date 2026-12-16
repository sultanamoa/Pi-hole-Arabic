<div align="center">

<img src="soc/img/lion.svg" alt="شعار المشروع" width="96">

# Pi-hole عربي

**واجهة عربية احترافية (RTL) لـ Pi-hole v6 بتصميم مستوحى من لوحات SOC وGrafana وElastic SIEM**

[English](README.en.md) · [سجل التغييرات](CHANGELOG.md) · [المساهمة](CONTRIBUTING.md) · [الأمان](SECURITY.md)

`EUPL-1.2` · `Pi-hole web v6.6.1` · `بدون تتبّع`

</div>

> مشروع مجتمعي **غير رسمي** ومستقل، وليس تابعًا لـ Pi-hole LLC ولا برعايتها. Pi-hole® علامة تجارية مسجلة لشركة Pi-hole LLC.

![لوحة المراقبة - داكن](docs/screenshots/dashboard-dark-ar.png)

## المزايا

- عربية كاملة بتخطيط **RTL حقيقي** مع إنجليزية LTR، وتبديل اللغة من الشريط العلوي.
- تصميم داكن افتراضي مع نمط فاتح، مستوحى من لوحات SOC وGrafana وElastic SIEM.
- لوحة صحة النظام (المعالج، الذاكرة، الحرارة، الحمل، مدة التشغيل) وحالة الخدمات.
- بطاقات مؤشرات (إجمالي الاستعلامات، المحظورة، نسبة الحظر، النطاقات في القوائم) ورسوم بيانية.
- جداول وسجلات استعلامات منظمة ومتجاوبة مع الجوال.
- دعم مظاهر Pi-hole السبعة مع قائمة اختيار في الشريط العلوي.
- خط IBM Plex Sans Arabic المضمّن (رخصة OFL-1.1) دون طلبات خارجية.
- لا حاجة لإعادة تشغيل FTL، والتثبيت قابل للإزالة بالكامل مع نسخ احتياطي.

| سجل الاستعلامات | الإعدادات | الجوال |
|---|---|---|
| ![](docs/screenshots/querylog-dark-ar.png) | ![](docs/screenshots/settings-dark-en.png) | <img src="docs/screenshots/mobile-dark-ar.png" width="200"> |

![النمط الفاتح](docs/screenshots/dashboard-light-en.png)

![مظاهر Pi-hole السبعة](docs/screenshots/themes-grid.png)

## الإصدارات المدعومة

المختبَر والمدعوم فقط: **Pi-hole web v6.6.1** (Core v6.6 / FTL v6.9). أي إصدار آخر **يرفضه المثبّت** حفاظًا على سلامة نظامك.

## التثبيت

```bash
git clone https://github.com/sultanamoa/Pi-hole-Arabic.git
cd Pi-hole-Arabic
sudo bash install.sh
```

خيارات:

```bash
sudo bash install.sh --dry-run         # معاينة بدون تغيير
```

**Docker:** انسخ المستودع إلى الحاوية ونفّذ التثبيت بصلاحية root:

```bash
docker cp Pi-hole-Arabic pihole:/tmp/
docker exec -u root pihole bash /tmp/Pi-hole-Arabic/install.sh
```

> هذه الصيغة نموذج؛ عدّل اسم الحاوية حسب بيئتك.

## الإزالة

```bash
sudo bash uninstall.sh
```

يعيد ملفات Pi-hole الأصلية من النسخ الاحتياطية.

## بعد تحديث Pi-hole

يعيد تحديث Pi-hole (`pihole -up`) ملفات الواجهة الأصلية. شغّل بعده:

```bash
sudo bash update.sh
```

يعيد تطبيق الواجهة إذا كان الإصدار الجديد مدعومًا.

## النسخ الاحتياطية

تُحفظ نسخ الملفات الأصلية قبل التعديل في `/var/backups/pihole-arabic` (يمكن تغييره بالمتغير `PIHOLE_ARABIC_BACKUP`).

## حالة الترجمة

التغطية المقيسة: **91.3%** من النصوص الظاهرة الفريدة (683 من 748) في 19 صفحة بالوضع العربي مع تفعيل إعدادات الخبير (`node tools/i18n-coverage.mjs`، واجهة Pi-hole الإصدار v6.6.1). أوصاف الإعدادات القادمة من API والتواريخ مترجمة؛ والنصوص الإنجليزية المتبقية في معظمها فقرات مساعدة طويلة في صفحات DNS وDHCP وAPI وTeleporter. التواريخ تستخدم لغة moment.js عربية مضمّنة محليًا بأرقام لاتينية.

## مشكلات معروفة

- إطار مظهر LCARS يبقى LTR في العربية، ولا تظهر لوحات SOC تحت LCARS.
- استخدام نظام الملفات غير متاح من Pi-hole API فتظهر العبارة «غير متاح».
- اختيار المظهر من الشريط العلوي محفوظ **لكل متصفح** على حدة.
- تحديث Pi-hole يعيد الملفات الأصلية، فشغّل `update.sh`.
- الإصدارات غير المدعومة مرفوضة.

## المشرف على المشروع

يدير المشروع ويشرف عليه [sultanamoa](https://github.com/sultanamoa)، وطُوِّر بمساعدة أدوات الذكاء الاصطناعي.

## الترخيص والإشعارات

- الترخيص **EUPL-1.2** (مثل واجهة Pi-hole)، وحقوق Pi-hole الأصلية محفوظة (انظر [NOTICE](NOTICE)).
- خط IBM Plex: رخصة SIL OFL-1.1.
- شعار الأسد (`soc/img/lion.svg` والأيقونات المشتقة منه) مملوك لـ sultanamoa وجميع حقوقه محفوظة، وهو **مستثنى** من ترخيص EUPL-1.2 ولا يجوز إعادة استخدامه خارج هذا المشروع دون إذن.
- المشروع غير رسمي؛ Pi-hole® علامة تجارية لـ Pi-hole LLC.
