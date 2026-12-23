import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Language = 'ar' | 'fr' | 'en';

const messages = {
  ar: {
    home: 'الرئيسية', listings: 'كل الإعلانات', post: 'نشر إعلان',
    admin: 'لوحة الإدارة', sell: 'بيع منتجك', sellShort: 'بيع',
    menu: 'القائمة', searchPlaceholder: 'ابحث عن منتج… (هاتف، سيارة، أثاث…)',
    search: 'بحث', facebook: 'فيسبوك', instagram: 'إنستغرام',
    tiktok: 'تيك توك', whatsapp: 'واتساب', quickLinks: 'روابط سريعة',
    newAd: 'نشر إعلان جديد', note: 'ملاحظة',
    footerNote: 'كل الإعلانات تُراجع من طرف فريق الإدارة قبل النشر. التواصل والاتفاق يتم مباشرة بين البائع والمشتري عبر واتساب.',
    rights: 'جميع الحقوق محفوظة', language: 'اللغة', filter: 'تصفية:', all: 'الكل', wilaya: 'الولاية:', allWilayas: 'كل الولايات', searchResults: 'نتائج البحث عن:', inCategory: 'في:', adCount: 'إعلان', noMatches: 'ما لقيناش إعلانات بهاد المواصفات', tryOther: 'جرّب كلمة بحث أخرى أو غيّر التصنيف / الولاية.', loadListingsError: 'تعذر تحميل الإعلانات. حاول مجدداً.', homeError: 'تعذر تحميل البيانات. حاول تحديث الصفحة.', hero: 'السوق الجزائري الأول للبيع والشراء بلا تسجيل', tagline: 'بيع واشري — بلا حساب، بلا تعقيد', freePost: 'انشر إعلانك مجاناً', browse: 'تصفّح الإعلانات', noAccount: 'بلا حساب', noAccountText: 'انشر إعلانك في دقيقة، بلا تسجيل ولا تعقيد.', reviewed: 'إعلانات مراجَعة', reviewedText: 'كل إعلان يمرّ على الإدارة قبل النشر لضمان الجودة.', directContact: 'تواصل مباشر', directContactText: 'اطلب المنتج أو تواصل مع البائع عبر واتساب فوراً.', categories: 'التصنيفات', viewAll: 'عرض الكل', latest: 'أحدث الإعلانات', more: 'المزيد', noPublished: 'لا توجد إعلانات منشورة بعد', beFirst: 'كن أول من ينشر — أضف إعلانك الآن وسيظهر هنا بعد المراجعة.', details: 'التفاصيل', adminTitle: 'لوحة الإدارة', adminPrompt: 'أدخل رمز الإدارة للمتابعة', verifying: 'جارٍ التحقق…', login: 'دخول', orders: 'الطلبات', newOrders: 'طلبات جديدة', pendingStatus: 'في الانتظار', publishedStatus: 'منشورة', rejectedStatus: 'مرفوضة', changeCode: 'تغيير رمز الإدارة', newCodePlaceholder: 'رمز جديد (6 أحرف على الأقل)', saveNewCode: 'حفظ الرمز الجديد', publishedBadge: 'منشور', rejectedBadge: 'مرفوض', newStatus: 'جديد', contactedStatus: 'تم التواصل', confirmedStatus: 'مؤكد', deliveringStatus: 'قيد التوصيل', deliveredStatus: 'تم التسليم', completedOldStatus: 'مكتمل (قديم)', cancelledStatus: 'ملغى', hiddenStatus: 'مخفي', publishedFilter: 'المنشورة', rejectedFilter: 'المرفوضة', emptyListings: 'لا توجد إعلانات في هذه القائمة', rejectionReason: 'سبب الرفض:', rejectReasonPlaceholder: 'سبب الرفض (اختياري — يظهر داخلياً)', approve: 'موافقة', reject: 'رفض', delete: 'حذف', confirmReject: 'تأكيد الرفض', emptyOrders: 'لا توجد طلبات بعد', emptyOrdersHint: 'ستظهر هنا طلبات المشترين على المنتجات.', deletedListing: 'إعلان محذوف — الطلب محفوظ', wilayaLabel: 'الولاية:', municipalityLabel: 'البلدية:', addressLabel: 'العنوان:', deliveryLabel: 'التوصيل:', sellerLabel: 'البائع:', noteLabel: 'ملاحظة:', whatsappSeller: 'واتساب البائع', orderStatus: 'حالة الطلب', completedOldOption: 'مكتمل (حالة قديمة)', deleteOrder: 'حذف الطلب', emptyComments: 'لا توجد تعليقات بعد', show: 'إظهار', hide: 'إخفاء', categoryName: 'اسم التصنيف *', categorySlug: 'المعرّف (بالإنجليزية) *', sortOrder: 'الترتيب', add: 'إضافة', save: 'حفظ', cancel: 'إلغاء', sortPrefix: 'ترتيب:', edit: 'تعديل', loadingCategories: 'جارٍ تحميل التصنيفات…', dataError: 'تعذر تحميل البيانات. قد تكون الجلسة منتهية — أعد تسجيل الدخول.', loginError: 'الرمز غير صحيح، أو تم تجاوز عدد المحاولات المسموح. حاول بعد قليل.', verifyError: 'تعذر التحقق من الرمز. حاول مجدداً.', actionError: 'فشل تنفيذ العملية. حاول مجدداً.', codeMinError: 'الرمز الجديد يجب أن يكون 6 أحرف على الأقل.', codeChanged: 'تم تغيير الرمز بنجاح.', codeChangeError: 'تعذر تغيير الرمز. حاول مجدداً.', refresh: 'تحديث', logout: 'خروج', listingTab: 'الإعلانات', orderWord: 'طلب', imageTooLargePrefix: 'الصورة «', imageTooLargeMiddle: '» أكبر من', imageTooLargeSuffix: 'ميغا. اختر صورة أصغر.', titlePlaceholder: 'مثال: هاتف Samsung A54 بحالة ممتازة', pricePlaceholder: 'مثال: 45000', descriptionPlaceholder: 'اذكر حالة المنتج، مدة الاستعمال، سبب البيع…', imageAlt: 'صورة', deleteImage: 'حذف الصورة', wilayaExample: 'مثال: البليدة', noteExample: 'مثال: أريد الاستلام في الجزائر الوسطى…', yourName: 'اسمك', commentPlaceholder: 'اكتب تعليقك…', doneTitle: 'تم إرسال إعلانك!', doneDescription: 'إعلانك الآن في انتظار مراجعة الإدارة. بعد الموافقة سيظهر في السوق مباشرة.', backHome: 'العودة للرئيسية', postAnother: 'نشر إعلان آخر', postNewTitle: 'نشر إعلان جديد', postIntro: 'املأ المعلومات وأضف صوراً واضحة — بلا حساب، بلا رسوم.', adTitle: 'عنوان الإعلان *', category: 'التصنيف *', chooseCategory: 'اختر التصنيف…', wilayaRequired: 'الولاية *', chooseWilaya: 'اختر الولاية…', priceLabel: 'السعر (بالدينار) — اتركه فارغاً إن كان قابل للتفاوض', productDescription: 'وصف المنتج *', imageCount: 'صور المنتج (حتى', imageCountSuffix: 'صور)', imageFormatSuffix: 'ميغا للصورة.', addImage: 'أضف صورة', imageFormat: 'JPG أو PNG — أقصى', sellerName: 'اسمك (البائع) *', sellerPhone: 'رقم واتساب / الهاتف *', sellerPlaceholder: 'اسمك أو اسم متجرك', submitting: 'جارٍ نشر الإعلان…', sendReview: 'إرسال الإعلان للمراجعة', consent: 'بالإرسال، أنت توافق على أن الإعلان يخضع لمراجعة الإدارة قبل النشر.', postError: 'تعذر نشر الإعلان. تحقق من الاتصال وحاول مجدداً.', listingMissing: 'هذا الإعلان غير موجود أو لم تتم الموافقة عليه بعد.', listingLoadError: 'تعذر تحميل الإعلان. حاول مجدداً.', listingUnavailable: 'الإعلان غير متوفر', backToListings: 'عودة إلى قائمة الإعلانات للمتابعة.', viewListings: 'عرض كل الإعلانات', noImage: 'بلا صورة', seller: 'بائع', sellerInfo: 'معلومات البائع', orderProduct: 'اطلب المنتج', sellerWhatsapp: 'واتساب البائع', orderSuccess: 'تم إرسال طلبك بنجاح', sellerWillContact: 'سيتواصل معك البائع قريباً. لتسريع الاتفاق، راسله مباشرة على واتساب:', continueWhatsapp: 'متابعة على واتساب', orderDirect: 'طلب المنتج مباشرة', fullName: 'الاسم الكامل *', phoneRequired: 'رقم الهاتف *', quantity: 'الكمية', municipality: 'البلدية *', detailedAddress: 'العنوان بالتفصيل *', deliveryMethod: 'طريقة التوصيل *', sellerDelivery: 'التوصيل من طرف البائع', courierDelivery: 'شركة توصيل يختارها البائع', deliveryAgreement: 'يتم الاتفاق على تكاليف وموعد التوصيل مباشرة بين البائع والمشتري.', optionalNote: 'ملاحظة (اختياري)', sending: 'جارٍ الإرسال…', sendOrder: 'إرسال الطلب للبائع', comments: 'التعليقات', noComments: 'لا توجد تعليقات بعد. كن أول من يعلّق!', addComment: 'أضف تعليقاً', commentReceived: 'تم استلام تعليقك وسيظهر بعد مراجعة الإدارة، شكراً لك!', postComment: 'نشر التعليق', similarListings: 'إعلانات مشابهة', adListings: 'الإعلانات', orderError: 'تعذر إرسال الطلب. تحقق من معلوماتك وحاول مجدداً.', commentError: 'تعذر نشر التعليق. حاول مجدداً.', noDescription: 'لا يوجد وصف.',
  },
  fr: {
    home: 'Accueil', listings: 'Toutes les annonces', post: 'Publier une annonce',
    admin: 'Administration', sell: 'Vendre votre produit', sellShort: 'Vendre',
    menu: 'Menu', searchPlaceholder: 'Rechercher un produit… (téléphone, voiture, meubles…)',
    search: 'Rechercher', facebook: 'Facebook', instagram: 'Instagram',
    tiktok: 'TikTok', whatsapp: 'WhatsApp', quickLinks: 'Liens rapides',
    newAd: 'Publier une nouvelle annonce', note: 'Remarque',
    footerNote: 'Toutes les annonces sont vérifiées par l’équipe avant publication. Le vendeur et l’acheteur communiquent directement via WhatsApp.',
    rights: 'Tous droits réservés', language: 'Langue', filter: 'Filtrer :', all: 'Tout', wilaya: 'Wilaya :', allWilayas: 'Toutes les wilayas', searchResults: 'Résultats pour :', inCategory: 'Dans :', adCount: 'annonces', noMatches: 'Aucune annonce ne correspond à ces critères', tryOther: 'Essayez un autre mot-clé ou modifiez la catégorie / wilaya.', loadListingsError: 'Impossible de charger les annonces. Réessayez.', homeError: 'Impossible de charger les données. Actualisez la page.', hero: 'Le marché algérien pour acheter et vendre sans inscription', tagline: 'Achetez et vendez — sans compte, sans complication', freePost: 'Publier gratuitement', browse: 'Parcourir les annonces', noAccount: 'Sans compte', noAccountText: 'Publiez votre annonce en une minute, sans inscription ni complication.', reviewed: 'Annonces vérifiées', reviewedText: 'Chaque annonce est vérifiée par l’équipe avant publication.', directContact: 'Contact direct', directContactText: 'Commandez le produit ou contactez directement le vendeur via WhatsApp.', categories: 'Catégories', viewAll: 'Tout afficher', latest: 'Dernières annonces', more: 'Voir plus', noPublished: 'Aucune annonce publiée pour le moment', beFirst: 'Soyez le premier à publier — ajoutez votre annonce, elle apparaîtra après vérification.', details: 'Détails', adminTitle: 'Administration', adminPrompt: 'Saisissez le code administrateur pour continuer', verifying: 'Vérification…', login: 'Connexion', orders: 'Commandes', newOrders: 'Nouvelles commandes', pendingStatus: 'En attente', publishedStatus: 'Publiées', rejectedStatus: 'Refusées', changeCode: 'Modifier le code administrateur', newCodePlaceholder: 'Nouveau code (6 caractères minimum)', saveNewCode: 'Enregistrer le nouveau code', publishedBadge: 'Publiée', rejectedBadge: 'Refusée', newStatus: 'Nouvelle', contactedStatus: 'Contacté', confirmedStatus: 'Confirmée', deliveringStatus: 'En livraison', deliveredStatus: 'Livrée', completedOldStatus: 'Terminée (ancien)', cancelledStatus: 'Annulée', hiddenStatus: 'Masquée', publishedFilter: 'Publiées', rejectedFilter: 'Refusées', emptyListings: 'Aucune annonce dans cette liste', rejectionReason: 'Motif du refus :', rejectReasonPlaceholder: 'Motif du refus (facultatif — interne)', approve: 'Approuver', reject: 'Refuser', delete: 'Supprimer', confirmReject: 'Confirmer le refus', emptyOrders: 'Aucune commande pour le moment', emptyOrdersHint: 'Les commandes des acheteurs apparaîtront ici.', deletedListing: 'Annonce supprimée — commande conservée', wilayaLabel: 'Wilaya :', municipalityLabel: 'Commune :', addressLabel: 'Adresse :', deliveryLabel: 'Livraison :', sellerLabel: 'Vendeur :', noteLabel: 'Remarque :', whatsappSeller: 'WhatsApp du vendeur', orderStatus: 'Statut de la commande', completedOldOption: 'Terminée (ancien statut)', deleteOrder: 'Supprimer la commande', emptyComments: 'Aucun commentaire pour le moment', show: 'Afficher', hide: 'Masquer', categoryName: 'Nom de la catégorie *', categorySlug: 'Identifiant (en anglais) *', sortOrder: 'Ordre', add: 'Ajouter', save: 'Enregistrer', cancel: 'Annuler', sortPrefix: 'Ordre :', edit: 'Modifier', loadingCategories: 'Chargement des catégories…', dataError: 'Impossible de charger les données. La session a peut-être expiré — reconnectez-vous.', loginError: 'Code incorrect ou nombre maximal de tentatives dépassé. Réessayez plus tard.', verifyError: 'Impossible de vérifier le code. Réessayez.', actionError: 'Échec de l’opération. Réessayez.', codeMinError: 'Le nouveau code doit contenir au moins 6 caractères.', codeChanged: 'Code modifié avec succès.', codeChangeError: 'Impossible de modifier le code. Réessayez.', refresh: 'Actualiser', logout: 'Déconnexion', listingTab: 'Annonces', orderWord: 'Commande', imageTooLargePrefix: 'L’image «', imageTooLargeMiddle: '» dépasse', imageTooLargeSuffix: 'Mo. Choisissez une image plus petite.', titlePlaceholder: 'Ex. : téléphone Samsung A54 en excellent état', pricePlaceholder: 'Ex. : 45000', descriptionPlaceholder: 'Décrivez l’état du produit, sa durée d’utilisation et la raison de la vente…', imageAlt: 'Photo', deleteImage: 'Supprimer la photo', wilayaExample: 'Ex. : Blida', noteExample: 'Ex. : Je souhaite récupérer le produit au centre d’Alger…', yourName: 'Votre nom', commentPlaceholder: 'Écrivez votre commentaire…', doneTitle: 'Votre annonce a été envoyée !', doneDescription: 'Votre annonce est en attente de validation. Elle sera publiée sur le marché après approbation.', backHome: 'Retour à l’accueil', postAnother: 'Publier une autre annonce', postNewTitle: 'Publier une nouvelle annonce', postIntro: 'Remplissez les informations et ajoutez des photos claires — sans compte et sans frais.', adTitle: 'Titre de l’annonce *', category: 'Catégorie *', chooseCategory: 'Choisir une catégorie…', wilayaRequired: 'Wilaya *', chooseWilaya: 'Choisir une wilaya…', priceLabel: 'Prix (en dinars) — laissez vide si négociable', productDescription: 'Description du produit *', imageCount: 'Photos du produit (jusqu’à', imageCountSuffix: 'photos)', imageFormatSuffix: 'Mo par photo.', addImage: 'Ajouter une photo', imageFormat: 'JPG ou PNG — maximum', sellerName: 'Votre nom (vendeur) *', sellerPhone: 'Téléphone / WhatsApp *', sellerPlaceholder: 'Votre nom ou le nom de votre boutique', submitting: 'Publication en cours…', sendReview: 'Envoyer l’annonce pour vérification', consent: 'En envoyant, vous acceptez que l’annonce soit vérifiée par l’administration avant publication.', postError: 'Impossible de publier l’annonce. Vérifiez votre connexion et réessayez.', listingMissing: 'Cette annonce est introuvable ou n’a pas encore été approuvée.', listingLoadError: 'Impossible de charger l’annonce. Réessayez.', listingUnavailable: 'Annonce indisponible', noDescription: 'Aucune description.', backToListings: 'Retournez à la liste des annonces pour continuer.', viewListings: 'Voir toutes les annonces', noImage: 'Pas de photo', seller: 'Vendeur', sellerInfo: 'Informations sur le vendeur', orderProduct: 'Commander le produit', sellerWhatsapp: 'WhatsApp du vendeur', orderSuccess: 'Votre commande a été envoyée avec succès', sellerWillContact: 'Le vendeur vous contactera bientôt. Pour accélérer l’accord, contactez-le directement sur WhatsApp :', continueWhatsapp: 'Continuer sur WhatsApp', orderDirect: 'Commander directement', fullName: 'Nom complet *', phoneRequired: 'Numéro de téléphone *', quantity: 'Quantité', municipality: 'Commune *', detailedAddress: 'Adresse détaillée *', deliveryMethod: 'Mode de livraison *', sellerDelivery: 'Livraison par le vendeur', courierDelivery: 'Transporteur choisi par le vendeur', deliveryAgreement: 'Les frais et la date de livraison sont convenus directement entre le vendeur et l’acheteur.', optionalNote: 'Remarque (facultatif)', sending: 'Envoi en cours…', sendOrder: 'Envoyer la commande au vendeur', comments: 'Commentaires', noComments: 'Aucun commentaire. Soyez le premier à commenter !', addComment: 'Ajouter un commentaire', commentReceived: 'Votre commentaire a été reçu et sera publié après vérification. Merci !', postComment: 'Publier le commentaire', similarListings: 'Annonces similaires', adListings: 'Annonces', orderError: 'Impossible d’envoyer la commande. Vérifiez vos informations et réessayez.', commentError: 'Impossible de publier le commentaire. Réessayez.',
  },
  en: {
    home: 'Home', listings: 'All listings', post: 'Post an ad',
    admin: 'Admin panel', sell: 'Sell your product', sellShort: 'Sell',
    menu: 'Menu', searchPlaceholder: 'Search for a product… (phone, car, furniture…)',
    search: 'Search', facebook: 'Facebook', instagram: 'Instagram',
    tiktok: 'TikTok', whatsapp: 'WhatsApp', quickLinks: 'Quick links',
    newAd: 'Post a new ad', note: 'Note',
    footerNote: 'All listings are reviewed by the admin team before publication. Buyers and sellers communicate directly through WhatsApp.',
    rights: 'All rights reserved', language: 'Language', filter: 'Filter:', all: 'All', wilaya: 'Wilaya:', allWilayas: 'All wilayas', searchResults: 'Search results for:', inCategory: 'In:', adCount: 'listings', noMatches: 'No listings match these criteria', tryOther: 'Try another search term or change the category / wilaya.', loadListingsError: 'Could not load listings. Please try again.', homeError: 'Could not load data. Please refresh the page.', hero: 'The Algerian marketplace to buy and sell without signing up', tagline: 'Buy and sell — no account, no hassle', freePost: 'Post an ad for free', browse: 'Browse listings', noAccount: 'No account needed', noAccountText: 'Post your ad in a minute, with no registration or hassle.', reviewed: 'Reviewed listings', reviewedText: 'Every listing is reviewed by the admin team before publication.', directContact: 'Direct contact', directContactText: 'Order the product or contact the seller directly via WhatsApp.', categories: 'Categories', viewAll: 'View all', latest: 'Latest listings', more: 'More', noPublished: 'No listings have been published yet', beFirst: 'Be the first to post — add your ad now and it will appear here after review.', details: 'Details', adminTitle: 'Admin panel', adminPrompt: 'Enter the admin code to continue', verifying: 'Verifying…', login: 'Sign in', orders: 'Orders', newOrders: 'New orders', pendingStatus: 'Pending', publishedStatus: 'Published', rejectedStatus: 'Rejected', changeCode: 'Change admin code', newCodePlaceholder: 'New code (at least 6 characters)', saveNewCode: 'Save new code', publishedBadge: 'Published', rejectedBadge: 'Rejected', newStatus: 'New', contactedStatus: 'Contacted', confirmedStatus: 'Confirmed', deliveringStatus: 'Out for delivery', deliveredStatus: 'Delivered', completedOldStatus: 'Completed (legacy)', cancelledStatus: 'Cancelled', hiddenStatus: 'Hidden', publishedFilter: 'Published', rejectedFilter: 'Rejected', emptyListings: 'No listings in this list', rejectionReason: 'Rejection reason:', rejectReasonPlaceholder: 'Rejection reason (optional — internal only)', approve: 'Approve', reject: 'Reject', delete: 'Delete', confirmReject: 'Confirm rejection', emptyOrders: 'No orders yet', emptyOrdersHint: 'Buyer orders for products will appear here.', deletedListing: 'Deleted listing — order retained', wilayaLabel: 'Wilaya:', municipalityLabel: 'Municipality:', addressLabel: 'Address:', deliveryLabel: 'Delivery:', sellerLabel: 'Seller:', noteLabel: 'Note:', whatsappSeller: 'Seller WhatsApp', orderStatus: 'Order status', completedOldOption: 'Completed (legacy status)', deleteOrder: 'Delete order', emptyComments: 'No comments yet', show: 'Show', hide: 'Hide', categoryName: 'Category name *', categorySlug: 'Identifier (in English) *', sortOrder: 'Order', add: 'Add', save: 'Save', cancel: 'Cancel', sortPrefix: 'Order:', edit: 'Edit', loadingCategories: 'Loading categories…', dataError: 'Could not load data. The session may have expired — sign in again.', loginError: 'Incorrect code or maximum attempts exceeded. Try again later.', verifyError: 'Could not verify the code. Please try again.', actionError: 'The operation failed. Please try again.', codeMinError: 'The new code must be at least 6 characters long.', codeChanged: 'Code changed successfully.', codeChangeError: 'Could not change the code. Please try again.', refresh: 'Refresh', logout: 'Sign out', listingTab: 'Listings', orderWord: 'Order', imageTooLargePrefix: 'The image “', imageTooLargeMiddle: '” is larger than', imageTooLargeSuffix: 'MB. Choose a smaller image.', titlePlaceholder: 'Example: Samsung A54 phone in excellent condition', pricePlaceholder: 'Example: 45000', descriptionPlaceholder: 'Describe the product condition, usage period, and reason for selling…', imageAlt: 'Image', deleteImage: 'Delete image', wilayaExample: 'Example: Blida', noteExample: 'Example: I would like to collect it in central Algiers…', yourName: 'Your name', commentPlaceholder: 'Write your comment…', doneTitle: 'Your ad has been submitted!', doneDescription: 'Your ad is awaiting admin review. It will appear in the marketplace once approved.', backHome: 'Back to home', postAnother: 'Post another ad', postNewTitle: 'Post a new ad', postIntro: 'Fill in the details and add clear photos — no account and no fees.', adTitle: 'Ad title *', category: 'Category *', chooseCategory: 'Choose a category…', wilayaRequired: 'Wilaya *', chooseWilaya: 'Choose a wilaya…', priceLabel: 'Price (in dinars) — leave blank if negotiable', productDescription: 'Product description *', imageCount: 'Product photos (up to', imageCountSuffix: 'photos)', imageFormatSuffix: 'MB per image.', addImage: 'Add a photo', imageFormat: 'JPG or PNG — maximum', sellerName: 'Your name (seller) *', sellerPhone: 'WhatsApp / phone number *', sellerPlaceholder: 'Your name or store name', submitting: 'Publishing…', sendReview: 'Submit ad for review', consent: 'By submitting, you agree that the ad will be reviewed by the administration before publication.', postError: 'Could not publish the ad. Check your connection and try again.', listingMissing: 'This listing does not exist or has not been approved yet.', listingLoadError: 'Could not load the listing. Please try again.', listingUnavailable: 'Listing unavailable', noDescription: 'No description.', backToListings: 'Return to the listings to continue.', viewListings: 'View all listings', noImage: 'No image', seller: 'Seller', sellerInfo: 'Seller information', orderProduct: 'Order this product', sellerWhatsapp: 'Seller WhatsApp', orderSuccess: 'Your order was sent successfully', sellerWillContact: 'The seller will contact you soon. To speed things up, message them directly on WhatsApp:', continueWhatsapp: 'Continue on WhatsApp', orderDirect: 'Order this product directly', fullName: 'Full name *', phoneRequired: 'Phone number *', quantity: 'Quantity', municipality: 'Municipality *', detailedAddress: 'Detailed address *', deliveryMethod: 'Delivery method *', sellerDelivery: 'Delivery by the seller', courierDelivery: 'Courier chosen by the seller', deliveryAgreement: 'Delivery costs and timing are agreed directly between the seller and buyer.', optionalNote: 'Note (optional)', sending: 'Sending…', sendOrder: 'Send order to seller', comments: 'Comments', noComments: 'No comments yet. Be the first to comment!', addComment: 'Add a comment', commentReceived: 'Your comment has been received and will appear after admin review. Thank you!', postComment: 'Post comment', similarListings: 'Similar listings', adListings: 'Listings', orderError: 'Could not send the order. Check your information and try again.', commentError: 'Could not post the comment. Please try again.',
  },
} as const;


const wilayaNames: Record<string, { fr: string; en: string }> = {
  'أدرار': { fr: 'Adrar', en: 'Adrar' }, 'الشلف': { fr: 'Chlef', en: 'Chlef' },
  'الأغواط': { fr: 'Laghouat', en: 'Laghouat' }, 'أم البواقي': { fr: 'Oum El Bouaghi', en: 'Oum El Bouaghi' },
  'باتنة': { fr: 'Batna', en: 'Batna' }, 'بجاية': { fr: 'Béjaïa', en: 'Bejaia' },
  'بسكرة': { fr: 'Biskra', en: 'Biskra' }, 'بشار': { fr: 'Béchar', en: 'Bechar' },
  'البليدة': { fr: 'Blida', en: 'Blida' }, 'البويرة': { fr: 'Bouira', en: 'Bouira' },
  'تمنراست': { fr: 'Tamanrasset', en: 'Tamanrasset' }, 'تبسة': { fr: 'Tébessa', en: 'Tebessa' },
  'تلمسان': { fr: 'Tlemcen', en: 'Tlemcen' }, 'تيارت': { fr: 'Tiaret', en: 'Tiaret' },
  'تيزي وزو': { fr: 'Tizi Ouzou', en: 'Tizi Ouzou' }, 'الجزائر': { fr: 'Alger', en: 'Algiers' },
  'الجلفة': { fr: 'Djelfa', en: 'Djelfa' }, 'جيجل': { fr: 'Jijel', en: 'Jijel' },
  'سطيف': { fr: 'Sétif', en: 'Setif' }, 'سعيدة': { fr: 'Saïda', en: 'Saida' },
  'سكيكدة': { fr: 'Skikda', en: 'Skikda' }, 'سيدي بلعباس': { fr: 'Sidi Bel Abbès', en: 'Sidi Bel Abbes' },
  'عنابة': { fr: 'Annaba', en: 'Annaba' }, 'قالمة': { fr: 'Guelma', en: 'Guelma' },
  'قسنطينة': { fr: 'Constantine', en: 'Constantine' }, 'المدية': { fr: 'Médéa', en: 'Medea' },
  'مستغانم': { fr: 'Mostaganem', en: 'Mostaganem' }, 'المسيلة': { fr: "M'Sila", en: "M'Sila" },
  'معسكر': { fr: 'Mascara', en: 'Mascara' }, 'ورقلة': { fr: 'Ouargla', en: 'Ouargla' },
  'وهران': { fr: 'Oran', en: 'Oran' }, 'البيض': { fr: 'El Bayadh', en: 'El Bayadh' },
  'إليزي': { fr: 'Illizi', en: 'Illizi' }, 'برج بوعريريج': { fr: 'Bordj Bou Arréridj', en: 'Bordj Bou Arreridj' },
  'بومرداس': { fr: 'Boumerdès', en: 'Boumerdes' }, 'الطارف': { fr: 'El Tarf', en: 'El Tarf' },
  'تندوف': { fr: 'Tindouf', en: 'Tindouf' }, 'تيسمسيلت': { fr: 'Tissemsilt', en: 'Tissemsilt' },
  'الوادي': { fr: 'El Oued', en: 'El Oued' }, 'خنشلة': { fr: 'Khenchela', en: 'Khenchela' },
  'سوق أهراس': { fr: 'Souk Ahras', en: 'Souk Ahras' }, 'تيبازة': { fr: 'Tipaza', en: 'Tipaza' },
  'ميلة': { fr: 'Mila', en: 'Mila' }, 'عين الدفلى': { fr: 'Aïn Defla', en: 'Ain Defla' },
  'النعامة': { fr: 'Naâma', en: 'Naama' }, 'عين تموشنت': { fr: 'Aïn Témouchent', en: 'Ain Temouchent' },
  'غرداية': { fr: 'Ghardaïa', en: 'Ghardaia' }, 'غليزان': { fr: 'Relizane', en: 'Relizane' },
};


const categoryNames: Record<string, { fr: string; en: string }> = {
  electronics: { fr: 'Électronique', en: 'Electronics' },
  phones: { fr: 'Téléphones et tablettes', en: 'Phones and tablets' },
  cars: { fr: 'Voitures et véhicules', en: 'Cars and vehicles' },
  'real-estate': { fr: 'Immobilier', en: 'Real estate' },
  furniture: { fr: 'Meubles et maison', en: 'Furniture and home' },
  fashion: { fr: 'Vêtements et mode', en: 'Clothing and fashion' },
  kitchen: { fr: 'Cuisine et articles ménagers', en: 'Kitchen and household' },
  sports: { fr: 'Sport et fitness', en: 'Sports and fitness' },
  toys: { fr: 'Jouets pour enfants', en: 'Children’s toys' },
  books: { fr: 'Livres et études', en: 'Books and study' },
  services: { fr: 'Services', en: 'Services' },
  other: { fr: 'Autres', en: 'Other' },
};

export function translateCategory(slug: string, name: string, language: Language) {
  if (language === 'ar') return name;
  return categoryNames[slug]?.[language] ?? name;
}

export function translateWilaya(name: string, language: Language) {
  if (language === 'ar') return name;
  return wilayaNames[name]?.[language] ?? name;
}

type MessageKey = keyof typeof messages.ar;
type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: MessageKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('taqlach_lang');
      return saved === 'fr' || saved === 'en' || saved === 'ar' ? saved : 'ar';
    } catch {
      return 'ar';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('taqlach_lang', language);
    } catch {
      // Keep the selected language for this session if storage is unavailable.
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage: setLanguageState,
    t: (key) => messages[language][key],
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
