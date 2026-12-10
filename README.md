# MASARI – مساري (نموذج أولي تفاعلي / Prototype)

## التشغيل في VS Code
1. افتح مجلد `masari` في VS Code.
2. ثبّت إضافة **Live Server** (Ritwick Dey).
3. انقر يميناً على `login.html` ← **Open with Live Server**.

مكتبة الخريطة (Leaflet) والخط (Cairo) داخل المجلد `vendor/`. أما **بلاطات الخريطة**
(CARTO / Esri، مع طبقة قمر صناعي) وخدمة **تتبع الطرق** (OSRM) فتُحمَّل من الإنترنت، فيلزم اتصال.

## الدخول
- **مسافر:** إنشاء حساب جديد من صفحة الدخول (اسم + بريد + كلمة سر).
- **إدارة (حساب تجريبي):** `admin@masari.dz` / `Masari@2026` ← غيّره قبل أي استعمال حقيقي (js/auth.js).

## الإحداثيات
- **جبل الوحش:** 36.40026, 6.66617 — مفكوك من Plus Code `CM28+4F3` لحديقة جبل الوحش (Google Maps).
- **محطة زعموش:** ≈ 36.3672, 6.6190 — بجوار محطة القطار ببات القنطرة، شارع علي زعموش. الدقة نحو 50–100 م.
- **المحطات الوسيطة:** لم أجد مصدراً موثوقاً لقائمتها وإحداثياتها، لذلك لم أخترعها.
  أضفها من واجهة الإدارة ← «المحطات» (انقر على الخريطة، أو أدخل إحداثيات Google Earth، أو استورد KML)،
  ثم رتّبها من «الخطوط».

## البنية
```
masari/
├─ login.html  index.html (مسافر)  admin.html (إدارة)
├─ css/  style.css  fonts.css
├─ vendor/  leaflet/  fonts/
└─ js/  i18n.js  store.js  auth.js  map.js  login.js  voyageur.js  admin.js
```

## ⚠ حدود النموذج الأولي
- الحسابات والبيانات تُخزَّن في `localStorage` داخل المتصفح (غير مشتركة بين الأجهزة) وتسجيل الدخول **ليس أمناً حقيقياً**.
  للإنتاج: Backend + قاعدة بيانات + HTTPS، واستبدل `js/store.js` و`js/auth.js` بطبقة تستدعي API.
- المسار يُحسب على الطرق بخدمة OSRM العامة (مناسبة للتجارب فقط).


## تحديث تدفق الحجز والتذاكر (نسخة نموذجية)
- تم دمج الخطوط والرحلات والحجز في تبويب واحد للمسافر، مع إبقاء البحث والخريطة مستقليْن.
- يمكن للإدارة إنشاء رحلة بتاريخ ووقت وسعر وحافلة واسم سائق وعدد مقاعد.
- لكل رحلة رمز QR مستقل بصيغة `MASARI:TRIP:<trip-id>` يظهر في `driver.html`.
- يمسح المسافر الرمز من صفحة تذاكري، أو يدخل رمز الرحلة يدوياً عند تعذر الكاميرا.
- عند قراءة الرمز يتم تسجيل حالة الصعود، ثم يمكن اختيار طريقة الدفع. الدفع الحالي تجريبي فقط ولا يتصل فعلياً بـ BaridiMob أو البنك.
- صفحة الإدارة تعرض سجل التذاكر والمدفوعات للقراءة فقط، وواجهة السائق تعرض رحلاته والمسافرين وحالات الصعود والدفع.

### حدود النموذج الحالي
البيانات مخزنة في `localStorage` على نفس المتصفح والجهاز؛ لذلك لن تتزامن تلقائياً بين هاتف المسافر وجهاز السائق والإدارة. كما أن حالة الدفع التجريبية لا تعني تحويل أموال. التشغيل الحقيقي يتطلب Backend وقاعدة بيانات مشتركة، وتكامل دفع رسمي مع تأكيد الدفع من الخادم، وHTTPS لتشغيل الكاميرا.


## Module des abonnements / نظام الاشتراكات

- Le voyageur peut consulter les offres ouvertes, choisir les stations de départ et d’arrivée, les horaires aller/retour et les jours hebdomadaires, saisir un code promo et activer une carte numérique après un paiement de démonstration.
- L’administration peut créer et modifier les offres, définir séparément la période d’inscription et la période de validité, fixer le tarif, la réduction et le nombre maximal d’abonnés, puis suspendre/réactiver un abonnement.
- Le conducteur dispose d’un onglet « Abonnés de la ligne » qui affiche les abonnés actifs du jour sur ses lignes attribuées et permet d’enregistrer leur montée sans QR.
- Les abonnements sont stockés dans `localStorage` (`subscriptionOffers`, `subscriptions`, `subscriptionPayments`). Comme le reste du prototype, les données ne sont pas partagées entre appareils ou navigateurs. Le paiement est simulé et ne débite aucun compte réel.
- Les billets individuels, leur paiement de démonstration, le scanner QR existant et la carte restent séparés et inchangés.
