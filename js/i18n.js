/* Traductions AR / FR + direction RTL/LTR */
const I18n = (() => {
  const D = {
    ar: {
      login_page_title: 'مساري – تسجيل الدخول', app_title: 'مساري – النقل الحضري', admin_title: 'مساري – الإدارة', admin_brand: 'مساري – الإدارة', app_sub: 'النقل الحضري بين يديك', nav_admin: 'واجهة الإدارة', nav_voyageur: 'واجهة المسافر', logout: 'تسجيل الخروج', hello: 'مرحباً',
      /* connexion */
      login_title: 'مرحباً بك في مساري', login_sub: 'تتبّع خطوط الحافلات والمحطات والرحلات في قسنطينة، وشارك ملاحظاتك لتحسين الخدمة.',
      hero_1: 'خطوط ومحطات على خريطة حقيقية', hero_2: 'أوقات الرحلات ومعلومات الحافلات', hero_3: 'تبليغ وتقييم لتحسين الخدمة',
      role_voyageur: 'مسافر', role_admin: 'إدارة', email: 'البريد الإلكتروني', password: 'كلمة السر', name: 'الاسم الكامل',
      login: 'تسجيل الدخول', register: 'إنشاء حساب', create_account: 'إنشاء حساب جديد', have_account: 'لديك حساب؟ سجّل الدخول', no_account: 'ليس لديك حساب؟ أنشئ حساباً',
      bad_creds: 'البريد الإلكتروني أو كلمة السر غير صحيحة.', email_used: 'هذا البريد مستعمل من قبل.', pw_short: 'كلمة السر قصيرة (6 أحرف على الأقل).',
      fill_all: 'يرجى ملء كل الحقول.', not_admin: 'هذا الحساب ليس حساب إدارة.', admin_note: 'حساب الإدارة التجريبي:', already: 'أنت مسجّل الدخول باسم', continue: 'متابعة', show_pw: 'إظهار',
      /* voyageur */
      tab_search: 'البحث', tab_lines: 'الخطوط والرحلات', tab_tickets: 'التذاكر والدفع', tab_feedback: 'التبليغ والتقييم', sub_nav: 'الاشتراكات', sub_admin_nav: 'إدارة الاشتراكات', sub_driver_nav: 'مشتركو الخط',
      tickets_title: 'التذاكر والدفع', currency_unit: 'دج', ticket_scan_note: 'بعد دفع الرحلة، امسح رمز QR الثابت الملصق داخل الحافلة عند الصعود.', scan_bus_qr: 'مسح رمز الحافلة QR', open_camera: 'فتح الكاميرا ومسح QR', stop_scan: 'إيقاف', or_enter_code: 'أو أدخل رمز الحافلة يدوياً', bus_code_ph: 'MASARI:BUS:معرّف الحافلة', confirm_boarding: 'تأكيد الصعود', unknown_bus_qr: 'رمز الحافلة غير معروف.', no_today_trip: 'لا توجد رحلة مجدولة لهذه الحافلة اليوم.', no_ticket_trip: 'لا توجد لديك تذكرة لهذه الرحلة. اختر الرحلة وادفع أولاً.', pay_before_board: 'يجب دفع قيمة الرحلة أولاً قبل تسجيل الصعود.', boarded_ok: 'تم تسجيل صعودك بنجاح. رحلة آمنة!', ticket: 'تذكرة', paid: 'مدفوع', awaiting_payment: 'بانتظار الدفع', bus: 'الحافلة', driver: 'السائق', price: 'السعر', boarding_status: 'حالة الصعود', boarded: 'تم تسجيل الصعود', not_boarded: 'لم يتم تسجيل الصعود بعد', no_tickets: 'لا توجد تذاكر بعد. ابحث عن مسارك واختر إحدى الرحلات المتاحة.',
      pay_trip: 'الدفع مقابل الرحلة', amount_due: 'المبلغ المطلوب', payment_method: 'طريقة الدفع', baridi_mob: 'بريدي موب', edahabia: 'البطاقة الذهبية', baridi_instruction: 'محاكاة لتأكيد الدفع عبر تطبيق بريدي موب: أدخل مرجع العملية ورمز التأكيد التجريبي بعد إتمام العملية داخل التطبيق. لا تدخل كلمة مرور التطبيق أو رمزك السري الحقيقي.', baridi_reference: 'مرجع عملية الدفع التجريبي', baridi_code: 'رمز تأكيد تجريبي (4 إلى 6 أرقام)', demo_card: 'رقم بطاقة تجريبي', expiry: 'تاريخ الانتهاء', demo_cvv: 'CVV تجريبي', demo_warning: 'هذه واجهة تجريبية فقط. لا تدخل بيانات بطاقتك الحقيقية؛ لا يوجد اتصال فعلي ببريدي موب أو البنك.', confirm_demo: 'تأكيد الدفع التجريبي', back_trips: 'رجوع إلى الرحلات', fill_demo: 'أكمل الحقول التجريبية.', demo_paid: 'تم تسجيل الدفع التجريبي وإنشاء التذكرة.',
      departure_label: 'الانطلاق', arrival_label: 'الوصول', scheduled_duration: 'مدة الرحلة حسب الجدول', bus_label: 'الحافلة', available_seats: 'المقاعد المتاحة', no_scheduled_trips: 'لا توجد رحلات مجدولة لهذا المسار في الوقت الحالي.', stations_on_route: 'المحطات على المسار', available_trips: 'الرحلات المتوفرة لهذا المسار', route_distance: 'المسافة', route_duration: 'المدة التقديرية للطريق', calculating_route: 'يتم حساب المسافة والمدة…', full_seats: 'اكتملت المقاعد', no_existing_ticket: 'لديك تذكرة لهذه الرحلة بالفعل.', seats_full: 'اكتملت المقاعد لهذه الرحلة.', feedback_rate_both: 'يرجى تقييم الرحلة والسائق كلٌّ على حدة.',
      search_hint: 'ستظهر هنا الخطوط والرحلات المطابقة مع أوقات الانطلاق والوصول والمدة والمسافة والسعر.', from: 'محطة الانطلاق', to: 'محطة الوصول', choose: 'اختر محطة…', search_btn: 'ابحث عن المسار', swap: 'عكس الاتجاه',
      pick_two: 'اختر محطتين مختلفتين للانطلاق والوصول.', no_line: 'لا يوجد خط مباشر بين هاتين المحطتين حالياً.',
      line: 'الخط', direction: 'الاتجاه', stops_count: 'محطات', stops_between: 'المحطات المتتالية',
      start: 'الانطلاق', end: 'الوصول', trips: 'أوقات الرحلات', trips_note: 'أوقات الانطلاق من بداية الخط في هذا الاتجاه.',
      no_trips: 'لا توجد أوقات مسجلة لهذا الاتجاه.', buses_on_line: 'حافلات في الخدمة على هذا الخط',
      distance: 'المسافة على الطريق', duration_est: 'مدة تقديرية', km: 'كم', min: 'د', routing: 'جارٍ حساب المسار على الطرق…', route_fallback: 'تعذّر حساب مسار الطرق (لا اتصال بالخدمة)، يظهر خط مباشر.',
      outbound: 'ذهاب', inbound: 'إياب', stations: 'المحطات', buses: 'الحافلات', show_map: 'عرض على الخريطة',
      fb_title: 'شاركنا ملاحظتك', fb_line: 'الخط', fb_type: 'نوع الملاحظة', fb_rating: 'تقييم جودة النقل', fb_msg: 'ملاحظاتك',
      fb_msg_ph: 'صف المشكل أو اقتراحك…', fb_send: 'إرسال', fb_thanks: 'شكراً، تم إرسال ملاحظتك.', fb_need_rating: 'اختر تقييماً من 1 إلى 5.',
      type_delay: 'تأخر', type_crowding: 'اكتظاظ', type_service: 'مشكل في الخدمة', type_other: 'أخرى',
      st_running: 'تعمل', st_stopped: 'متوقفة', st_out: 'خارج الخدمة',
      map_plan: 'خريطة', map_sat: 'قمر صناعي', map_osm: 'خريطة OpenStreetMap', locate: 'موقعي', locate_fail: 'تعذّر تحديد موقعك.',
      /* admin */
      m_dashboard: 'لوحة القيادة', m_buses: 'الحافلات', m_lines: 'الخطوط', m_stations: 'المحطات', m_trips: 'الرحلات', m_reports: 'الشكاوى والتبليغات', m_users: 'المستخدمون',
      k_buses: 'حافلات مسجلة', k_lines: 'خطوط', k_stations: 'محطات', k_reports: 'تبليغات', k_rating: 'متوسط التقييم', k_users: 'مسافرون مسجلون',
      bus_status: 'حالة الحافلات', report_types: 'التبليغات حسب النوع', no_data: 'لا توجد بيانات.',
      add: 'إضافة', edit: 'تعديل', delete: 'حذف', save: 'حفظ', cancel: 'إلغاء', confirm_del: 'هل تريد فعلاً الحذف؟',
      plate: 'رقم اللوحة', status: 'الحالة', code: 'الرمز', name_ar: 'الاسم بالعربية', name_fr: 'الاسم بالفرنسية',
      lat: 'خط العرض (Latitude)', lng: 'خط الطول (Longitude)', pick_map: 'انقر على الخريطة أو اسحب العلامة لتحديد الموقع.', click_add: 'انقر على أي نقطة في الخريطة لإضافة محطة هناك.',
      line_stations: 'محطات الخط (بالترتيب)', add_station: 'أضف محطة للخط', need_two: 'يجب اختيار محطتين على الأقل.',
      import_kml: 'استيراد KML', imported: 'محطة مستوردة', reset_data: 'إعادة البيانات الأصلية',
      departure: 'وقت الانطلاق', arrival: 'وقت الوصول', date: 'التاريخ', type: 'النوع', message: 'الرسالة', rating: 'التقييم', author: 'المرسل',
      all: 'الكل', filter_line: 'الخط', filter_type: 'النوع', saved: 'تم الحفظ', deleted: 'تم الحذف', required: 'يرجى ملء الحقول المطلوبة.',
      no_line_assigned: 'بدون خط', actions: 'إجراءات', stops: 'محطات', reset_confirm: 'سيتم مسح كل التعديلات واستعادة البيانات الأصلية. متابعة؟', created: 'تاريخ التسجيل',
      name_not_translated: 'الاسم غير متوفر بهذه اللغة', minute: 'دقيقة', undefined_bus: 'غير محددة', station_name: 'اسم المحطة', drivers_accounts: 'السائقون وحساباتهم', tickets_payments: 'التذاكر والمدفوعات', driver_name: 'اسم السائق', phone: 'الهاتف', license: 'رخصة السياقة', assigned_bus: 'الحافلة المعيّنة', no_bus_assigned: 'لم تُعيّن حافلة', add_driver: 'إضافة سائق', edit_driver: 'تعديل سائق', login_email: 'البريد الإلكتروني للدخول', initial_password: 'كلمة مرور أولية', driven_bus: 'الحافلة التي يقودها', no_bus: 'دون حافلة', assigned_other: 'مُعيّنة لسائق آخر', email_exists: 'البريد الإلكتروني مستخدم مسبقاً', trip_passengers: 'رحلاتي والمسافرون', driver_trip_note: 'لا يقوم السائق بإنشاء QR أو عرضه. رمز الصعود ثابت وملصق على الحافلة.', no_assigned_trips: 'لا توجد رحلات مسندة إليك حالياً. تواصل مع الإدارة لتعيينك إلى رحلة.', bus_label_admin: 'الحافلة', responsible_driver: 'السائق المسؤول', trip_date: 'تاريخ الرحلة', auto_driver_note: 'يُحدَّد السائق تلقائياً حسب السائق المعيّن للحافلة في صفحة الحافلات.', price_dzd: 'السعر (دج)', seat_count: 'عدد المقاعد', paid_status: 'مدفوع', unpaid_status: 'غير مدفوع', boarded_short: 'صعد', not_boarded_short: 'لم يصعد', passenger: 'المسافر', ticket_number: 'رقم التذكرة', payment: 'الدفع', boarding: 'الصعود', no_passengers: 'لا يوجد مسافرون لهذه الرحلة بعد.', ticket_register: 'سجل التذاكر والمدفوعات', view_only_note: 'عرض فقط: لا يوجد مسح QR أو تحكم في الصعود من الإدارة.', payment_status: 'حالة الدفع', boarding_state: 'حالة الصعود', trip_rating: 'تقييم الرحلة', driver_rating: 'تقييم السائق', save_failed: 'تعذر حفظ البيانات', no_driver: 'لم يُعيّن سائق', driver_count: 'عدد المسافرين', boarded_count: 'صعدوا', qr_trip: 'رمز QR لهذه الرحلة', browser_qr_unsupported: 'المتصفح لا يدعم قارئ QR المدمج. استخدم إدخال الرمز يدوياً.', camera_failed: 'تعذر فتح الكاميرا. تحقق من الإذن أو استخدم HTTPS/localhost.'
    },
    fr: {
      login_page_title: 'MASARI – Connexion', app_title: 'MASARI – Transport urbain', admin_title: 'MASARI – Gestion', admin_brand: 'MASARI – Gestion', app_sub: 'Votre transport urbain en main', nav_admin: 'Espace Gestion', nav_voyageur: 'Espace Voyageur', logout: 'Déconnexion', hello: 'Bonjour',
      login_title: 'Bienvenue sur Masari', login_sub: 'Suivez les lignes, stations et horaires de bus à Constantine, et partagez vos retours pour améliorer le service.',
      hero_1: 'Lignes et stations sur une vraie carte', hero_2: 'Horaires et informations sur les bus', hero_3: 'Signalements et avis pour améliorer le service',
      role_voyageur: 'Voyageur', role_admin: 'Gestion', email: 'Adresse e-mail', password: 'Mot de passe', name: 'Nom complet',
      login: 'Se connecter', register: 'Créer le compte', create_account: 'Créer un compte', have_account: 'Déjà inscrit ? Se connecter', no_account: 'Pas de compte ? Créer un compte',
      bad_creds: 'E-mail ou mot de passe incorrect.', email_used: 'Cette adresse e-mail est déjà utilisée.', pw_short: 'Mot de passe trop court (6 caractères minimum).',
      fill_all: 'Veuillez remplir tous les champs.', not_admin: "Ce compte n'est pas un compte de gestion.", admin_note: 'Compte de gestion de démonstration :', already: 'Vous êtes connecté en tant que', continue: 'Continuer', show_pw: 'Afficher',
      tab_search: 'Recherche', tab_lines: 'Lignes et horaires', tab_tickets: 'Billets et paiement', tab_feedback: 'Signalement et avis', sub_nav: 'Abonnements', sub_admin_nav: 'Gestion des abonnements', sub_driver_nav: 'Abonnés de la ligne',
      tickets_title: 'Billets et paiement', currency_unit: 'DZD', ticket_scan_note: 'Après le paiement, scannez le QR fixe affiché dans le bus au moment de monter.', scan_bus_qr: 'Scanner le QR du bus', open_camera: 'Ouvrir la caméra et scanner le QR', stop_scan: 'Arrêter', or_enter_code: 'Ou saisir manuellement le code du bus', bus_code_ph: 'MASARI:BUS:identifiant-du-bus', confirm_boarding: 'Confirmer la montée', unknown_bus_qr: 'Code QR du bus inconnu.', no_today_trip: 'Aucun trajet prévu pour ce bus aujourd’hui.', no_ticket_trip: 'Vous n’avez pas de billet pour ce trajet. Choisissez-le et payez d’abord.', pay_before_board: 'Le paiement est obligatoire avant de confirmer la montée.', boarded_ok: 'Montée confirmée. Bon voyage !', ticket: 'Billet', paid: 'Payé', awaiting_payment: 'En attente de paiement', bus: 'Bus', driver: 'Conducteur', price: 'Prix', boarding_status: 'État de montée', boarded: 'Montée enregistrée', not_boarded: 'Montée pas encore enregistrée', no_tickets: 'Aucun billet pour le moment. Recherchez un trajet et choisissez une option disponible.',
      pay_trip: 'Payer ce trajet', amount_due: 'Montant à payer', payment_method: 'Mode de paiement', baridi_mob: 'BaridiMob', edahabia: 'Carte Edahabia', baridi_instruction: 'Simulation de confirmation via BaridiMob : saisissez la référence de transaction et le code de confirmation de test après avoir effectué l’opération dans l’application. Ne saisissez jamais votre mot de passe ni votre code secret réel.', baridi_reference: 'Référence de transaction de test', baridi_code: 'Code de confirmation de test (4 à 6 chiffres)', demo_card: 'Numéro de carte de test', expiry: 'Date d’expiration', demo_cvv: 'CVV de test', demo_warning: 'Interface de démonstration uniquement. N’utilisez pas vos vraies données bancaires : aucun paiement réel n’est effectué.', confirm_demo: 'Confirmer le paiement de test', back_trips: 'Retour aux trajets', fill_demo: 'Veuillez compléter les champs de test.', demo_paid: 'Paiement de test enregistré et billet créé.',
      departure_label: 'Départ', arrival_label: 'Arrivée', scheduled_duration: 'Durée prévue', bus_label: 'Bus', available_seats: 'Places disponibles', no_scheduled_trips: 'Aucun trajet programmé pour cet itinéraire.', stations_on_route: 'Stations sur le trajet', available_trips: 'Trajets disponibles sur cet itinéraire', route_distance: 'Distance', route_duration: 'Durée estimée sur route', calculating_route: 'Calcul de la distance et de la durée…', full_seats: 'Complet', no_existing_ticket: 'Vous avez déjà un billet pour ce trajet.', seats_full: 'Ce trajet est complet.', feedback_rate_both: 'Veuillez noter séparément le trajet et le conducteur.',
      search_hint: 'Les lignes et trajets correspondants apparaîtront ici avec les horaires, la durée, la distance et le prix.', from: 'Station de départ', to: "Station d'arrivée", choose: 'Choisir une station…', search_btn: "Chercher l'itinéraire", swap: 'Inverser',
      pick_two: "Choisissez deux stations différentes pour le départ et l'arrivée.", no_line: "Aucune ligne directe entre ces deux stations pour l'instant.",
      line: 'Ligne', direction: 'Direction', stops_count: 'stations', stops_between: 'Stations successives',
      start: 'Départ', end: 'Arrivée', trips: 'Horaires', trips_note: 'Heures de départ depuis le terminus de la ligne dans ce sens.',
      no_trips: 'Aucun horaire enregistré pour ce sens.', buses_on_line: 'bus en service sur cette ligne',
      distance: 'Distance par la route', duration_est: 'Durée estimée', km: 'km', min: 'min', routing: 'Calcul du tracé sur route…', route_fallback: 'Tracé routier indisponible (service injoignable) : ligne directe affichée.',
      outbound: 'Aller', inbound: 'Retour', stations: 'Stations', buses: 'Bus', show_map: 'Voir sur la carte',
      fb_title: 'Partagez votre retour', fb_line: 'Ligne', fb_type: 'Type de retour', fb_rating: 'Qualité du transport', fb_msg: 'Votre message',
      fb_msg_ph: 'Décrivez le problème ou votre suggestion…', fb_send: 'Envoyer', fb_thanks: 'Merci, votre retour a bien été envoyé.', fb_need_rating: 'Choisissez une note de 1 à 5.',
      type_delay: 'Retard', type_crowding: 'Surcharge', type_service: 'Problème de service', type_other: 'Autre',
      st_running: 'En service', st_stopped: 'À l’arrêt', st_out: 'Hors service',
      map_plan: 'Plan', map_sat: 'Satellite', map_osm: 'Carte OpenStreetMap', locate: 'Ma position', locate_fail: 'Position indisponible.',
      m_dashboard: 'Tableau de bord', m_buses: 'Bus', m_lines: 'Lignes', m_stations: 'Stations', m_trips: 'Horaires', m_reports: 'Réclamations', m_users: 'Utilisateurs',
      k_buses: 'bus enregistrés', k_lines: 'lignes', k_stations: 'stations', k_reports: 'signalements', k_rating: 'note moyenne', k_users: 'voyageurs inscrits',
      bus_status: 'État des bus', report_types: 'Signalements par type', no_data: 'Aucune donnée.',
      add: 'Ajouter', edit: 'Modifier', delete: 'Supprimer', save: 'Enregistrer', cancel: 'Annuler', confirm_del: 'Voulez-vous vraiment supprimer ?',
      plate: 'Immatriculation', status: 'État', code: 'Code', name_ar: 'Nom en arabe', name_fr: 'Nom en français',
      lat: 'Latitude', lng: 'Longitude', pick_map: 'Cliquez sur la carte ou déplacez le repère pour fixer la position.', click_add: 'Cliquez sur la carte pour ajouter une station à cet endroit.',
      line_stations: 'Stations de la ligne (dans l’ordre)', add_station: 'Ajouter une station à la ligne', need_two: 'Choisissez au moins deux stations.',
      import_kml: 'Importer un KML', imported: 'station(s) importée(s)', reset_data: 'Restaurer les données d’origine',
      departure: 'Heure de départ', arrival: "Heure d'arrivée", date: 'Date', type: 'Type', message: 'Message', rating: 'Note', author: 'Auteur',
      all: 'Tous', filter_line: 'Ligne', filter_type: 'Type', saved: 'Enregistré', deleted: 'Supprimé', required: 'Veuillez remplir les champs obligatoires.',
      no_line_assigned: 'Sans ligne', actions: 'Actions', stops: 'stations', reset_confirm: 'Toutes vos modifications seront effacées et les données d’origine restaurées. Continuer ?', created: 'Inscription',
      currency_unit: 'DZD', name_not_translated: 'Nom non disponible dans cette langue', minute: 'min', undefined_bus: 'Non défini', station_name: 'Nom de la station', drivers_accounts: 'Conducteurs et comptes', tickets_payments: 'Billets et paiements', driver_name: 'Nom du conducteur', phone: 'Téléphone', license: 'Permis de conduire', assigned_bus: 'Bus attribué', no_bus_assigned: 'Aucun bus attribué', add_driver: 'Ajouter un conducteur', edit_driver: 'Modifier le conducteur', login_email: 'E-mail de connexion', initial_password: 'Mot de passe initial', driven_bus: 'Bus conduit', no_bus: 'Aucun bus', assigned_other: 'Attribué à un autre conducteur', email_exists: 'Cette adresse e-mail est déjà utilisée', trip_passengers: 'Mes trajets et passagers', driver_trip_note: 'Le conducteur ne crée ni n’affiche de QR. Le code de montée est fixe et collé dans le bus.', no_assigned_trips: 'Aucun trajet ne vous est attribué. Contactez la gestion pour obtenir une affectation.', bus_label_admin: 'Bus', responsible_driver: 'Conducteur responsable', trip_date: 'Date du trajet', auto_driver_note: 'Le conducteur est attribué automatiquement selon le conducteur affecté au bus dans la page des bus.', price_dzd: 'Prix (DZD)', seat_count: 'Nombre de places', paid_status: 'Payé', unpaid_status: 'Non payé', boarded_short: 'Monté', not_boarded_short: 'Pas encore monté', passenger: 'Passager', ticket_number: 'Numéro du billet', payment: 'Paiement', boarding: 'Montée', no_passengers: 'Aucun passager pour ce trajet.', ticket_register: 'Registre des billets et paiements', view_only_note: 'Consultation uniquement : aucun scan QR ni contrôle de montée depuis la gestion.', payment_status: 'État du paiement', boarding_state: 'État de montée', trip_rating: 'Note du trajet', driver_rating: 'Note du conducteur', save_failed: 'Impossible d’enregistrer les données', no_driver: 'Aucun conducteur attribué', driver_count: 'Nombre de passagers', boarded_count: 'Montés', qr_trip: 'QR de ce trajet', browser_qr_unsupported: 'Le navigateur ne prend pas en charge le lecteur QR intégré. Saisissez le code manuellement.', camera_failed: 'Impossible d’ouvrir la caméra. Vérifiez les autorisations ou utilisez HTTPS/localhost.'
    }
  };
  let lang = 'ar';
  try { lang = localStorage.getItem('masari_lang') || 'ar'; } catch (e) {}
  if (!['ar', 'fr'].includes(lang)) lang = 'ar';
  const handlers = [];
  const t = k => (D[lang] && D[lang][k]) || k;
  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    const pageTitle = document.querySelector('title[data-i18n]'); if (pageTitle) pageTitle.textContent = t(pageTitle.dataset.i18n);
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  }
  function set(l) {
    lang = l;
    try { localStorage.setItem('masari_lang', l); } catch (e) {}
    apply();
    handlers.forEach(f => f());
  }
  document.addEventListener('click', e => { const b = e.target.closest('.lang-btn'); if (b) set(b.dataset.lang); });
  return { t, apply, set, onChange: f => handlers.push(f), get lang() { return lang; } };
})();
const t = k => I18n.t(k);
const nm = o => (!o ? '' : (I18n.lang === 'ar' ? (o.nameAr || t('name_not_translated')) : (o.nameFr || t('name_not_translated'))));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
function toast(m) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = m;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2400);
}
