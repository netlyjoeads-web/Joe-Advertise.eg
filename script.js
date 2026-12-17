/* =========================================================
   1. SPA Page Navigation & Browser History
   ========================================================= */
const pagesMap = {
  main: 'main-site',
  services: 'services-page',
  contact: 'contact-page',
  reviews: 'reviews-page'
};

const pageTitles = {
  main: 'Joe Advertise',
  services: 'Joe Advertise | Services',
  contact: 'Joe Advertise | Contact US',
  reviews: 'Joe Advertise | Reviews'
};

function closeMobileMenu() {
  const navToggle = document.getElementById('nav-toggle');
  if (navToggle) navToggle.checked = false;
}

function navigateTo(pageName, addToHistory = true) {
  const targetPage = pagesMap[pageName] ? pageName : 'main';
  document.title = pageTitles[targetPage];

  Object.entries(pagesMap).forEach(([key, elementId]) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.classList.toggle('active-page', key === targetPage);
    }
  });

  const navActions = {
    main: 'showMain',
    services: 'showServices',
    contact: 'showContact',
    reviews: 'showReviews'
  };

  document.querySelectorAll('.nav-links a').forEach(link => {
    const expectedAction = navActions[targetPage];
    const isActive = expectedAction &&
      typeof link.onclick === 'function' &&
      link.getAttribute('onclick')?.includes(expectedAction);
    link.classList.toggle('active-nav', Boolean(isActive));
  });

  const currentPage = window.location.hash.replace('#', '') || 'main';
  if (addToHistory && currentPage !== targetPage) {
    const newUrl = targetPage === 'main'
      ? window.location.pathname + window.location.search
      : '#' + targetPage;
    history.pushState({ page: targetPage }, '', newUrl);
  }

  closeMobileMenu();
  window.scrollTo(0, 0);
}

function showMain() { navigateTo('main'); }
function showServices() { navigateTo('services'); }
function showContact() { navigateTo('contact'); }
function showReviews() { navigateTo('reviews'); }

window.addEventListener('popstate', (e) => {
  const hashPage = window.location.hash.replace('#', '');
  const targetPage = (e.state && e.state.page) || hashPage || 'main';
  navigateTo(targetPage, false);
});

(function initRouter() {
  const initialHash = window.location.hash.replace('#', '');
  const initialPage = pagesMap[initialHash] ? initialHash : 'main';
  const initialUrl = initialPage === 'main'
    ? window.location.pathname + window.location.search
    : '#' + initialPage;

  history.replaceState({ page: initialPage }, '', initialUrl);
  navigateTo(initialPage, false);
})();



/* =========================================================
   4. 3D Rotating Gallery Orbit
   ========================================================= */
(function() {
  const orbit = document.querySelector('.gallery-orbit');
  const wrapper = document.querySelector('.gallery-wrapper');
  if (!orbit || !wrapper) return;

  let currentAngle = 0;
  let isDragging = false;
  let startX = 0;
  let prevX = 0;
  const autoRotateSpeed = -0.7; 
  let velocity = autoRotateSpeed; 
  let isHovered = false;
  let animationFrameId = null;

  wrapper.addEventListener('mouseenter', () => { isHovered = true; });
  wrapper.addEventListener('mouseleave', () => { isHovered = false; isDragging = false; });

  function dragStart(e) {
    isDragging = true;
    startX = e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
    prevX = startX;
    velocity = 0; 
  }

  function dragMove(e) {
    if (!isDragging) return;
    const x = e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
    const delta = x - prevX;
    velocity = delta * 0.4; 
    prevX = x;
  }

  function dragEnd() { isDragging = false; }

  wrapper.addEventListener('mousedown', dragStart);
  window.addEventListener('mousemove', dragMove);
  window.addEventListener('mouseup', dragEnd);
  wrapper.addEventListener('touchstart', dragStart, {passive: true});
  window.addEventListener('touchmove', dragMove, {passive: true});
  window.addEventListener('touchend', dragEnd);

  function animateCarousel() {
    if (!isDragging) {
      if (!isHovered) {
        velocity += (autoRotateSpeed - velocity) * 0.05; 
      } else {
        velocity += (0 - velocity) * 0.05;
      }
    }
    currentAngle += velocity;
    orbit.style.transform = `rotateY(${currentAngle}deg)`;
    animationFrameId = requestAnimationFrame(animateCarousel);
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isVisible = false;

  function startOrbit() {
    if (!prefersReducedMotion && isVisible && !document.hidden && animationFrameId === null) {
      animationFrameId = requestAnimationFrame(animateCarousel);
    }
  }

  function stopOrbit() {
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  const orbitVisibilityObserver = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) startOrbit();
    else stopOrbit();
  });
  orbitVisibilityObserver.observe(wrapper);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopOrbit();
    else startOrbit();
  });
})();

/* =========================================================
   5. Bilingual Switcher (Arabic / English)
   ========================================================= */
let isArabic = false;

function toggleLang() {
  const checkbox = document.getElementById('lang-toggle-checkbox');
  if (!checkbox) return;

  isArabic = checkbox.checked;
  localStorage.setItem('joe_lang', isArabic ? 'ar' : 'en');

  const footer = document.querySelector('.site-footer');
  if (footer) {
    footer.setAttribute('dir', isArabic ? 'rtl' : 'ltr');
    footer.querySelectorAll('[data-en][data-ar]').forEach(element => {
      const translation = isArabic ? element.dataset.ar : element.dataset.en;
      if (element.dataset.i18nAttribute) {
        element.setAttribute(element.dataset.i18nAttribute, translation);
      } else {
        element.textContent = translation;
      }
    });
  }

  const serviceCards = document.querySelectorAll('.service-card');
  const callbackInput = document.getElementById('callbackPhoneInput');
  const exitInput = document.getElementById('exitPhoneInput');

  if (isArabic) {
    const chatSub = document.getElementById('iphoneChatSubtitle');
    if (chatSub) chatSub.textContent = 'آراء العملاء • موثّق';
    const chatPill = document.getElementById('iphoneChatPill');
    if (chatPill) chatPill.textContent = 'تقييمات حقيقية';
    const chatInput = document.getElementById('iphoneInputPlaceholder');
    if (chatInput) chatInput.textContent = 'اكتب رأيك وتجربتك...';
const heroHeadlineStart = document.getElementById('heroHeadlineStart');
if (heroHeadlineStart) heroHeadlineStart.textContent = 'نحوّل الأفكار';
const heroHeadlineEnd = document.getElementById('heroHeadlineEnd');
if (heroHeadlineEnd) heroHeadlineEnd.textContent = 'إلى تجـارب.';
const btnSolid = document.querySelector('.btn-hero-solid');
if (btnSolid) btnSolid.textContent = 'ابدأ مشروعك';
const btnOutline = document.querySelector('.btn-hero-outline');
if (btnOutline) btnOutline.innerHTML = '<span class="arrow-box">↗</span> استكشف أعمالنا';
    if (callbackInput) callbackInput.placeholder = 'اكتب رقم الواتساب الخاص بك';
    if (exitInput) exitInput.placeholder = 'اكتب رقم الواتساب الخاص بك';
    const cbBadge = document.getElementById('callbackBadgeText');
    if (cbBadge) cbBadge.textContent = 'لتفاصيل اكتر !';
    const cbTitle = document.getElementById('callbackCardTitle');
    if (cbTitle) cbTitle.textContent = 'اترك رقم الواتساب الخاص بك';
    const cbSub = document.getElementById('callbackCardSub');
    if (cbSub) cbSub.textContent = 'هنبعتلك تفاصيل الباقات والأسعار على واتساب في دقائق.';
    const cbBtn = document.getElementById('callbackSubmitBtn');
    if (cbBtn) cbBtn.textContent = 'إرسال الرقم';
    const exTag = document.getElementById('exitPopupTag');
    if (exTag) exTag.textContent = 'لحظة واحدة ✦';
    const exTitle = document.getElementById('exitPopupTitle');
    if (exTitle) exTitle.textContent = 'عندك مشروع أو استفسار؟';
    const exDesc = document.getElementById('exitPopupDesc');
    if (exDesc) exDesc.textContent = 'سيب رقم الواتساب بتاعك قبل ما تمشي وهنبعتلك باقات الأسعار ونرد على كل استفساراتك فوراً.';
    const exBtn = document.getElementById('exitSubmitBtn');
    if (exBtn) exBtn.textContent = 'ارسلنا التفاصيل واتساب';
    document.documentElement.setAttribute('dir', 'rtl');
    document.documentElement.setAttribute('lang', 'ar');
   
    const webDevTitle = document.getElementById('web-dev-title');
    if(webDevTitle) webDevTitle.textContent = 'تصميم وتطوير المواقع الإلكترونية';
    const webDevIntro = document.getElementById('web-dev-intro');
    if(webDevIntro) webDevIntro.textContent = 'نصمّم ونطوّر مواقع إلكترونية وحلولًا رقمية مخصصة تساعد أعمالك على النمو. من مواقع الشركات والمتاجر الإلكترونية المصممة لزيادة التحويلات، إلى أنظمة الطلب الذكية ولوحات التحكم القوية، نبني كل مشروع بما يناسب هويتك وأهدافك وتجربة عملائك.';
    const webValueLine = document.getElementById('web-value-line');
    if(webValueLine) webValueLine.textContent = 'لــمــاذا تـتـعاون معنـــا ؟';
    const webCategoryTexts = {
      'web-category-ordering': 'أنظمة الطلب',
      'web-category-ordering-desc': 'أنظمة طلب ذكية للمطاعم',
      'web-category-ecommerce': 'متاجر إلكترونية',
      'web-category-ecommerce-desc': 'متاجر إلكترونية وكتالوجات منتجات',
      'web-category-business': 'مواقع الشركات',
      'web-category-business-desc': 'مواقع الشركات والخدمات',
      'web-category-admin': 'لوحات التحكم',
      'web-category-admin-desc': 'أدوات إدارة الأعمال',
      'web-showcase-bosna-type': 'موقع مطعم',
      'web-showcase-partytime-type': 'موقع أعمال',
      'web-showcase-openmart-type': 'متجر إلكتروني',
      'web-showcase-savor-type': 'نظام طلبات',
      'web-showcase-fastfood-name': 'نظام طلب ذكي',
      'web-showcase-fastfood-type': 'تجربة رقمية'
    };
    Object.entries(webCategoryTexts).forEach(([id, text]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = text;
    });
    const webFeatureTexts = {
      'web-feature-responsive-title': 'تصميم متجاوب',
      'web-feature-responsive-desc': 'تجربة متناسقة وواضحة على الموبايل والتابلت وجميع الشاشات.',
      'web-feature-performance-title': 'سرعة وأداء عالي',
      'web-feature-performance-desc': 'تحميل أسرع، تفاعل سلس، وتجربة تحوّل الزيارة إلى تواصل حقيقي.',
      'web-feature-management-title': 'إدارة سهلة',
      'web-feature-management-desc': 'تحكم بسيط وتحديثات مرنة بعد إطلاق الموقع بدون تعقيد.',
      'web-feature-smart-title': 'وظائف ذكية',
      'web-feature-smart-desc': 'مميزات مبنية على هدف مشروعك لتحوّل الزوار إلى عملاء فعليين.'
    };
    Object.entries(webFeatureTexts).forEach(([id, text]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = text;
    });

    const bosnaGrillWebTitle = document.getElementById('bosna-grill-web-title');
    if(bosnaGrillWebTitle) bosnaGrillWebTitle.textContent = 'موقع بوسنا جريل';

    const bosnaGrillWebDesc = document.getElementById('bosna-grill-web-desc');
    if(bosnaGrillWebDesc) bosnaGrillWebDesc.textContent = 'موقع مطعم عصري لعرض قائمة Bosna Grill وخيارات الطلب وتجربة تناول الطعام.';

    const openmartWebTitle = document.getElementById('openmart-web-title');
    if(openmartWebTitle) openmartWebTitle.textContent = 'متجر أوبن مارت الإلكتروني';

    const openmartWebDesc = document.getElementById('openmart-web-desc');
    if(openmartWebDesc) openmartWebDesc.textContent = 'متجر إلكتروني ثنائي اللغة يسهّل تصفح المنتجات وإتمام الطلبات.';

    const partytimeWebTitle = document.getElementById('partytime-web-title');
    if(partytimeWebTitle) partytimeWebTitle.textContent = 'موقع بارتي تايم';

    const partytimeWebDesc = document.getElementById('partytime-web-desc');
    if(partytimeWebDesc) partytimeWebDesc.textContent = 'تجربة موقع عصرية ومتجاوبة لعرض Partytime وخدماتها بطريقة واضحة وجذابة.';
    
    const newWebTitle = document.getElementById('new-web-title');
    if(newWebTitle) newWebTitle.textContent = 'سافور كافيه ومطعم';

    const newWebDesc = document.getElementById('new-web-desc');
    if(newWebDesc) newWebDesc.textContent = 'نظام طلب رقمي مخصص بالكامل مصمم لتسهيل عملية الطلب وتقديم تجربة عميل سلسة.';

    const bannerTitle = document.getElementById('banner-title');
    if (bannerTitle) bannerTitle.textContent = 'تصميم البانرات الإعلانية';

    const webDevLabel = document.getElementById('web-dev-label');
    if(webDevLabel) webDevLabel.textContent = 'معاينة حية لمشروع';

    const uniformTitle = document.getElementById('uniform-title');
    if (uniformTitle) uniformTitle.textContent = 'تصميم الأزياء';

    const webInfoTitle = document.getElementById('web-info-title');
    if(webInfoTitle) webInfoTitle.textContent = 'نموذج تجريبي لموقع إلكتروني ';
    const webProjectsTitle = document.getElementById('web-projects-title-text');
    if(webProjectsTitle) webProjectsTitle.textContent = 'أحدث مشاريعنا';

    const filterAll = document.querySelector('.filter-btn[data-filter="all"]');
    if (filterAll) filterAll.textContent = 'الكل';
    const filterFood = document.querySelector('.filter-btn[data-filter="food"]');
    if (filterFood) filterFood.textContent = 'مطاعم';
    const filterSnacks = document.querySelector('.filter-btn[data-filter="snacks"]');
    if (filterSnacks) filterSnacks.textContent = 'محمصات';
    const filterMedical = document.querySelector('.filter-btn[data-filter="medical"]');
    if (filterMedical) filterMedical.textContent = 'عيادات طبية';
    const filterCars = document.querySelector('.filter-btn[data-filter="cars"]');
    if (filterCars) filterCars.textContent = 'سيارات';

    const webInfoDesc = document.getElementById('web-info-desc');
    if(webInfoDesc) webInfoDesc.textContent = 'تطوير واجهة مستخدم تفاعلية وجذابة، مصممة بأحدث تقنيات الويب مع تجربة تصفح سلسة وسرعة استجابة عالية على جميع الشاشات والهواتف.';
    
    const webVisitBtn = document.querySelector('#web-visit-btn span');
    if(webVisitBtn) webVisitBtn.textContent = 'تصفح الموقع الحي';

    const navLinks = document.querySelectorAll('.nav-links li a');
    ['الرئيسية', 'الخدمات', 'آراء العملاء', 'تواصل معنا'].forEach((label, index) => {
      if (navLinks[index]) navLinks[index].textContent = label;
    });
    
    const heroDesc = document.querySelector('.hero-desc');
    if (heroDesc) heroDesc.textContent = 'نجمع بين الإبداع والتكنولوجيا لمساعدة الشركات على التميز. من التصميم الجرافيكي المؤثر والهويات البصرية إلى المواقع المخصصة والإعلانات المدعومة بالذكاء الاصطناعي، نحوّل الأفكار إلى تجارب رقمية هادفة.';
    const heroBtn = document.querySelector('.hero .btn-hero-solid');
    if (heroBtn) heroBtn.textContent = 'ابدأ مشروعك';

    const skillsLabel = document.querySelector('#skills .section-label');
    if(skillsLabel) {
        const impactLabelText = skillsLabel.querySelector('.impact-label-text');
        if (impactLabelText) impactLabelText.textContent = 'أثرنا';
        document.querySelector('#skills .section-title').textContent = 'تأثيرنا';
        const impactSubtitle = document.querySelector('.impact-subtitle');
        if (impactSubtitle) {
          impactSubtitle.innerHTML = '<span>نبنيه بثقة، ونقيسه بالنتائج</span><span>نحن لا نصمم تصاميم أو مواقع فقط. بل نصنع تجارب رقمية تساعد الشركات على النمو.</span>';
        }
        const metricCards = document.querySelectorAll('#skills .skill-card');
        if(metricCards.length >= 2) {
            metricCards[0].querySelector('.skill-desc').textContent = 'علامة تثق بجو أدفرتيز';
            metricCards[1].querySelector('.skill-desc').textContent = 'مشروعاً ناجحاً';
        }
    }
    
    const brandingTitle = document.getElementById('branding-title');
    if (brandingTitle) brandingTitle.textContent = 'الهوية البصرية';
    
    const ourWorkLabel = document.querySelector('#our-work .section-label');
    if (ourWorkLabel) ourWorkLabel.textContent = 'أحدث أعمالنا';
    const ourWorkTitle = document.querySelector('#our-work .section-title');
    if (ourWorkTitle) ourWorkTitle.textContent = 'التصميم الجرافيك';
    
    const clientsTitle = document.getElementById('clients-title');
    if(clientsTitle) clientsTitle.textContent = 'شركاء نجاحنا';
    
    const socialMediaTitle = document.getElementById('social-media-title');
    if (socialMediaTitle) socialMediaTitle.textContent = 'تصميمات السوشيال ميديا';

    const servicesTitle = document.getElementById('services-page-title');
    if (servicesTitle) servicesTitle.textContent = 'خـدمـاتـنـا';
    const servicesDesc = document.getElementById('services-page-desc');
    if (servicesDesc) servicesDesc.textContent = 'ما يمكننا تقديمه لتطوير ورقي علامتك التجارية';

    if(serviceCards.length >= 3) {
        serviceCards[0].querySelector('.service-name').textContent = 'تصميم جرافيك';
        serviceCards[1].querySelector('.service-name').textContent = 'تطوير المواقع الإلكترونية';
        serviceCards[2].querySelector('.service-name').textContent = 'اعلان بالذكاء الاصطناعي';
        
        serviceCards[0].querySelector('.service-desc').textContent = 'تصميم محتوى بصري احترافي لمنصات التواصل الاجتماعي، وبناء هويات بصرية مميزة، وشعارات احترافية، وتصاميم عالية التحويل تساعد العلامات التجارية على النمو والتميز في مختلف القطاعات.';
        serviceCards[1].querySelector('.service-desc').textContent = 'تطوير واجهات ويب تفاعلية وإبداعية — مواقع بورتفوليو، صفحات هبوط، وتجارب مستخدم مبهرة بأحدث تقنيات الويب.';
        serviceCards[2].querySelector('.service-desc').textContent = 'إنتاج إعلانات فيديو سينمائية وتعليقات صوتية واقعية بأحدث أدوات الذكاء الاصطناعي لتعزيز حملاتك الاعلانية.';
    }

    const contactPageTitle = document.querySelector('#contact-page .contact-header h1');
    if(contactPageTitle) contactPageTitle.textContent = 'تواصل معنا';
    const contactHeaderP = document.querySelector('#contact-page .contact-header p');
    if(contactHeaderP) contactHeaderP.textContent = 'جاهزين لتطوير البراند الخاص بك الآن';
    const contactTitle = document.querySelector('.contact-reasons-title');
    if(contactTitle) contactTitle.textContent = 'لـــيــــه تـتـعــاون مــــعـــــانــــا ؟';

    const reasonCards = document.querySelectorAll('.reason-item');
    if(reasonCards.length >= 3) {
        reasonCards[0].querySelector('h4').textContent = 'تصميم جرافيك — هوية متكاملة تنبض بالثقة';
        reasonCards[0].querySelector('p').textContent = 'نحوّل أفكار علامتك التجارية إلى هوية بصرية متكاملة وتصميمات جرافيك مؤثرة للسوشيال ميديا والإعلانات والطباعة، تجمع بين الإبداع والوضوح الاستراتيجي لبناء حضور قوي يعزز الوعي ويشجع جمهورك على التفاعل والتحويل.';

        reasonCards[1].querySelector('h4').textContent = 'تطوير المواقع الإلكترونية — تجربة رقمية استثنائية';
        reasonCards[1].querySelector('p').textContent = 'نصمم ونطوّر مواقع عصرية وسريعة ومتجاوبة تعكس احترافية مشروعك وتسهل رحلة المستخدم. من صفحات الهبوط إلى المواقع التعريفية والمتاجر الإلكترونية، نوازن بين الجمال والأداء وتجربة المستخدم الداعمة لأهدافك التجارية.';

        reasonCards[2].querySelector('h4').textContent = 'إعلانات بالذكاء الاصطناعي — إبداع سينمائي مؤثر';
        reasonCards[2].querySelector('p').textContent = 'ننتج مشاهد إعلانية سينمائية ومحتوى بصري مبتكر باستخدام أحدث تقنيات الذكاء الاصطناعي. نبني كل فكرة حول رسالة تسويقية واضحة، لتحقيق جذب أكبر للانتباه وسرد قصة علامتك ورفع أداء حملاتك عبر مختلف المنصات.';
    }

    const backBtns = document.querySelectorAll('.back-btn');
    backBtns.forEach(btn => btn.textContent = '← العودة للرئيسية');

    const reviewsPageTitle = document.getElementById('reviews-page-title');
    if (reviewsPageTitle) reviewsPageTitle.textContent = 'آراء العملاء';
    const clientReviewsTitle = document.getElementById('client-reviews-title');
    if (clientReviewsTitle) clientReviewsTitle.textContent = 'ماذا يقول عملاؤنا';
    const reviewsPageDesc = document.getElementById('reviews-page-desc');
    if (reviewsPageDesc) reviewsPageDesc.textContent = 'تجارب حقيقية من علامات نساعدها على النمو';
    const feedbackSubtitle = document.querySelector('.client-feedback-subtitle');
    if (feedbackSubtitle) feedbackSubtitle.textContent = 'تجارب حقيقية من علامات نساعدها على النمو';
    const reviewFormTitle = document.getElementById('reviewFormTitle');
    if (reviewFormTitle) reviewFormTitle.textContent = 'شاركنا رأيك';
    const reviewNameLabel = document.getElementById('reviewNameLabel');
    if (reviewNameLabel) reviewNameLabel.textContent = 'اسمك';
    const reviewStarsLabel = document.getElementById('reviewStarsLabel');
    if (reviewStarsLabel) reviewStarsLabel.textContent = 'تقييمك';
    const reviewCommentLabel = document.getElementById('reviewCommentLabel');
    if (reviewCommentLabel) reviewCommentLabel.textContent = 'تعليقك';
    const reviewSubmitBtn = document.getElementById('reviewSubmitBtn');
    if (reviewSubmitBtn) reviewSubmitBtn.textContent = 'إرسال الرأي';
    
    const emptyMsg = document.getElementById('reviewsEmptyMsg');
    if (emptyMsg) emptyMsg.textContent = 'لسه مفيش آراء، كن أول من يشارك رأيه';
    const sliderStatus = document.getElementById('reviewsSliderStatus');
    if (sliderStatus) sliderStatus.textContent = 'لسه مفيش آراء معتمدة';

  } else {
    const chatSubEn = document.getElementById('iphoneChatSubtitle');
    if (chatSubEn) chatSubEn.textContent = 'Client Feedback • Verified';
    const chatPillEn = document.getElementById('iphoneChatPill');
    if (chatPillEn) chatPillEn.textContent = 'Verified Reviews';
    const chatInputEn = document.getElementById('iphoneInputPlaceholder');
    if (chatInputEn) chatInputEn.textContent = 'Write your review...';
const heroHeadlineStartEn = document.getElementById('heroHeadlineStart');
if (heroHeadlineStartEn) heroHeadlineStartEn.textContent = 'We Turn Ideas';
const heroHeadlineEndEn = document.getElementById('heroHeadlineEnd');
if (heroHeadlineEndEn) heroHeadlineEndEn.textContent = 'Into Experiences.';
const btnSolidEn = document.querySelector('.btn-hero-solid');
if (btnSolidEn) btnSolidEn.textContent = 'Start a Project';
const btnOutlineEn = document.querySelector('.btn-hero-outline');
if (btnOutlineEn) btnOutlineEn.innerHTML = '<span class="arrow-box">↗</span> Explore Our Work';
    if (callbackInput) callbackInput.placeholder = 'Your WhatsApp Number';
    if (exitInput) exitInput.placeholder = '01XXXXXXXXX';
    const cbBadgeEn = document.getElementById('callbackBadgeText');
    if (cbBadgeEn) cbBadgeEn.textContent = 'For inquires or details';
    const cbTitleEn = document.getElementById('callbackCardTitle');
    if (cbTitleEn) cbTitleEn.textContent = 'Leave your WhatsApp number';
    const cbSubEn = document.getElementById('callbackCardSub');
    if (cbSubEn) cbSubEn.textContent = 'We’ll reach out with packages & details within minutes.';
    const cbBtnEn = document.getElementById('callbackSubmitBtn');
    if (cbBtnEn) cbBtnEn.textContent = 'Send Number';
    const exTagEn = document.getElementById('exitPopupTag');
    if (exTagEn) exTagEn.textContent = 'WAIT A SECOND ✦';
    const exTitleEn = document.getElementById('exitPopupTitle');
    if (exTitleEn) exTitleEn.textContent = 'Have a project in mind?';
    const exDescEn = document.getElementById('exitPopupDesc');
    if (exDescEn) exDescEn.textContent = 'Leave your WhatsApp number before you go and we’ll send you our packages & portfolio details right away.';
    const exBtnEn = document.getElementById('exitSubmitBtn');
    if (exBtnEn) exBtnEn.textContent = 'Get Details on WhatsApp';
    document.documentElement.setAttribute('dir', 'ltr');
    document.documentElement.setAttribute('lang', 'en');

    const openmartWebTitleEn = document.getElementById('openmart-web-title');
    if(openmartWebTitleEn) openmartWebTitleEn.textContent = 'Openmart E-commerce Website';

    const bosnaGrillWebTitleEn = document.getElementById('bosna-grill-web-title');
    if(bosnaGrillWebTitleEn) bosnaGrillWebTitleEn.textContent = 'Bosna Grill Website';

    const bosnaGrillWebDescEn = document.getElementById('bosna-grill-web-desc');
    if(bosnaGrillWebDescEn) bosnaGrillWebDescEn.textContent = 'A modern restaurant website designed to showcase the Bosna Grill menu, delivery options, and dining experience.';

    const openmartWebDescEn = document.getElementById('openmart-web-desc');
    if(openmartWebDescEn) openmartWebDescEn.textContent = 'A bilingual online store designed to make browsing products and placing orders simple and convenient.';

    const newWebTitleEn = document.getElementById('new-web-title');
    if(newWebTitleEn) newWebTitleEn.textContent = 'Savor Cafe & Restaurant';

    const partytimeWebTitleEn = document.getElementById('partytime-web-title');
    if(partytimeWebTitleEn) partytimeWebTitleEn.textContent = 'Partytime Website';

    const partytimeWebDescEn = document.getElementById('partytime-web-desc');
    if(partytimeWebDescEn) partytimeWebDescEn.textContent = 'A modern, responsive website experience designed to showcase Partytime and make exploring its services simple and engaging.';

    const newWebDescEn = document.getElementById('new-web-desc');
    if(newWebDescEn) newWebDescEn.textContent = 'A fully custom-built digital ordering system designed to streamline the ordering process and deliver a seamless customer experience.';

    const filterAllEn = document.querySelector('.filter-btn[data-filter="all"]');
    if (filterAllEn) filterAllEn.textContent = 'All';
    const filterFoodEn = document.querySelector('.filter-btn[data-filter="food"]');
    if (filterFoodEn) filterFoodEn.textContent = 'Restaurants';
    const filterSnacksEn = document.querySelector('.filter-btn[data-filter="snacks"]');
    if (filterSnacksEn) filterSnacksEn.textContent = 'Roasteries';
    const filterMedicalEn = document.querySelector('.filter-btn[data-filter="medical"]');
    if (filterMedicalEn) filterMedicalEn.textContent = 'Medical Clinics';
    const filterCarsEn = document.querySelector('.filter-btn[data-filter="cars"]');
    if (filterCarsEn) filterCarsEn.textContent = 'Cars';

    const bannerTitleEn = document.getElementById('banner-title');
    if (bannerTitleEn) bannerTitleEn.textContent = 'Banner Design';
    const uniformTitleEn = document.getElementById('uniform-title');
    if (uniformTitleEn) uniformTitleEn.textContent = 'Uniform Design';
    const aiAdsTitleEn = document.getElementById('ai-ads-title');
    if (aiAdsTitleEn) aiAdsTitleEn.textContent = 'AI ADS';

    const webDevTitleEn = document.getElementById('web-dev-title');
    if(webDevTitleEn) webDevTitleEn.textContent = 'Website Design & Development';
    const webDevIntroEn = document.getElementById('web-dev-intro');
    if(webDevIntroEn) webDevIntroEn.textContent = 'We design and develop custom websites and digital solutions that help businesses grow. From high-converting business websites and online stores to smart ordering systems and powerful admin dashboards, every project is built around your brand, goals, and customer experience.';
    const webValueLineEn = document.getElementById('web-value-line');
    if(webValueLineEn) webValueLineEn.textContent = 'Why Work With Us ?';
    const webCategoryTextsEn = {
      'web-category-ordering': 'Ordering Systems',
      'web-category-ordering-desc': 'Smart restaurant ordering',
      'web-category-ecommerce': 'E-commerce Websites',
      'web-category-ecommerce-desc': 'Online stores & product catalogs',
      'web-category-business': 'Business Websites',
      'web-category-business-desc': 'Corporate & service websites',
      'web-category-admin': 'Admin Dashboards',
      'web-category-admin-desc': 'Business management tools',
      'web-showcase-bosna-type': 'Restaurant website',
      'web-showcase-partytime-type': 'Business website',
      'web-showcase-openmart-type': 'E-commerce',
      'web-showcase-savor-type': 'Ordering system',
      'web-showcase-fastfood-name': 'Smart Ordering',
      'web-showcase-fastfood-type': 'Digital experience'
    };
    Object.entries(webCategoryTextsEn).forEach(([id, text]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = text;
    });
    const webFeatureTextsEn = {
      'web-feature-responsive-title': 'Responsive Design',
      'web-feature-responsive-desc': 'Pixel-perfect experiences across every screen and device.',
      'web-feature-performance-title': 'High Performance',
      'web-feature-performance-desc': 'Fast loading, smooth interactions, and stronger conversions.',
      'web-feature-management-title': 'Easy Management',
      'web-feature-management-desc': 'Simple updates and clear control after your website launches.',
      'web-feature-smart-title': 'Smart Functionality',
      'web-feature-smart-desc': 'Purpose-built features that turn visitors into real customers.'
    };
    Object.entries(webFeatureTextsEn).forEach(([id, text]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = text;
    });
    
    const webDevLabelEn = document.getElementById('web-dev-label');
    if(webDevLabelEn) webDevLabelEn.textContent = 'LIVE DEMO PREVIEW';
    
    const webInfoTitleEn = document.getElementById('web-info-title');
    if(webInfoTitleEn) webInfoTitleEn.textContent = 'Interactive Website Preview';
    const webProjectsTitleEn = document.getElementById('web-projects-title-text');
    if(webProjectsTitleEn) webProjectsTitleEn.textContent = 'Our Latest Projects';
    
    const webInfoDescEn = document.getElementById('web-info-desc');
    if(webInfoDescEn) webInfoDescEn.textContent = 'Developing an engaging and interactive user interface for a fast-food restaurant, built with modern web technologies to ensure seamless navigation and full responsiveness across all devices.';
    
    const webVisitBtnEn = document.querySelector('#web-visit-btn span');
    if(webVisitBtnEn) webVisitBtnEn.textContent = 'Explore Live Demo';

    const navLinks = document.querySelectorAll('.nav-links li a');
    ['Home', 'Services', 'Reviews', 'Contact Us'].forEach((label, index) => {
      if (navLinks[index]) navLinks[index].textContent = label;
    });
    
    const heroDesc = document.querySelector('.hero-desc');
    if (heroDesc) heroDesc.textContent = 'We bring creativity and technology together to help businesses stand out. From impactful graphic design and brand identities to custom websites and AI-powered advertising, we turn ideas into meaningful digital experiences.';
    const heroBtn = document.querySelector('.hero .btn-hero-solid');
    if (heroBtn) heroBtn.textContent = 'Start a Project';

    const skillsLabelEn = document.querySelector('#skills .section-label');
    if(skillsLabelEn) {
        const impactLabelTextEn = skillsLabelEn.querySelector('.impact-label-text');
        if (impactLabelTextEn) impactLabelTextEn.textContent = 'AGENCY IMPACT';
        const skillsTitle = document.querySelector('#skills .section-title');
        if (skillsTitle) skillsTitle.textContent = 'Our Impact';
        const impactSubtitleEn = document.querySelector('.impact-subtitle');
        if (impactSubtitleEn) {
          impactSubtitleEn.innerHTML = '<span>Built on trust. Measured by results.</span><span>We don\'t just create designs or websites. We build digital experiences that help businesses grow.</span>';
        }
        const metricCardsEn = document.querySelectorAll('#skills .skill-card');
        if(metricCardsEn.length >= 2) {
            metricCardsEn[0].querySelector('.skill-desc').textContent = 'Businesses Trust Joe Advertise';
            metricCardsEn[1].querySelector('.skill-desc').textContent = 'Successful Projects';
        }
    }
    
    const brandingTitleEn = document.getElementById('branding-title');
    if (brandingTitleEn) brandingTitleEn.textContent = 'Brand Identity';
    
    const ourWorkLabelEn = document.querySelector('#our-work .section-label');
    if (ourWorkLabelEn) ourWorkLabelEn.textContent = 'IMPRESSIVE DESIGNS';
    const ourWorkTitleEn = document.querySelector('#our-work .section-title');
    if (ourWorkTitleEn) ourWorkTitleEn.textContent = 'Graphic Design';

    const servicesTitleEn = document.getElementById('services-page-title');
    if (servicesTitleEn) servicesTitleEn.textContent = 'SERVICES';
    const servicesDescEn = document.getElementById('services-page-desc');
    if (servicesDescEn) servicesDescEn.textContent = 'What we can do to elevate your brand';
    
    if(serviceCards.length >= 3) {
        serviceCards[0].querySelector('.service-name').textContent = 'GRAPHIC DESIGN';
        serviceCards[1].querySelector('.service-name').textContent = 'WEB DEVELOPMENT';
        serviceCards[2].querySelector('.service-name').textContent = 'AI CREATOR';
        
        serviceCards[0].querySelector('.service-desc').textContent = 'Professional visual content design for social media platforms, including distinctive brand identity development, professional logo design, and high-converting creative assets that help brands grow, stand out, and thrive across diverse industries.';
        serviceCards[1].querySelector('.service-desc').textContent = 'Development of interactive and creative web interfaces — portfolio websites, landing pages, and engaging user experiences powered by the latest web technologies.';
        serviceCards[2].querySelector('.service-desc').textContent = 'Production of cinematic AI commercials and lifelike voiceovers, leveraging state-of-the-art artificial intelligence technologies to maximize engagement and drive marketing success.';
    }

    const contactPageTitleEn = document.querySelector('#contact-page .contact-header h1');
    if(contactPageTitleEn) contactPageTitleEn.textContent = 'GET IN TOUCH';
    const contactHeaderPEn = document.querySelector('#contact-page .contact-header p');
    if(contactHeaderPEn) contactHeaderPEn.textContent = 'Ready to elevate your brand right now';
    const contactTitleEn = document.querySelector('.contact-reasons-title');
    if(contactTitleEn) contactTitleEn.textContent = 'WHY CHOOSE US ?';

    const reasonCardsEn = document.querySelectorAll('.reason-item');
    if(reasonCardsEn.length >= 3) {
        reasonCardsEn[0].querySelector('h4').textContent = 'Graphic Design — A Confident, Complete Brand Identity';
        reasonCardsEn[0].querySelector('p').textContent = 'We transform your brand\'s ideas into cohesive visual identities and impactful graphic designs for social media, advertising, and print. We combine creativity with strategic clarity to strengthen recognition and inspire your audience to engage and convert.';

        reasonCardsEn[1].querySelector('h4').textContent = 'Web Design & Development — Exceptional Digital Experiences';
        reasonCardsEn[1].querySelector('p').textContent = 'We create modern, fast, and responsive websites that reflect your brand\'s professionalism and make every user journey effortless. From landing pages to portfolio websites and online stores, we balance refined aesthetics, performance, and measurable business goals.';

        reasonCardsEn[2].querySelector('h4').textContent = 'AI-Powered Ads — Cinematic Creative Impact';
        reasonCardsEn[2].querySelector('p').textContent = 'We produce cinematic advertising scenes and innovative visual content using the latest AI technologies. Every concept is grounded in a clear marketing message and designed to capture attention, tell your brand story, and elevate the performance of campaigns across every platform.';
    }

    const backBtnsEn = document.querySelectorAll('.back-btn');
    backBtnsEn.forEach(btn => btn.textContent = '← Back to Home');
    
    const reviewsPageTitleEn = document.getElementById('reviews-page-title');
    if (reviewsPageTitleEn) reviewsPageTitleEn.textContent = 'Client Feedback';
    const clientReviewsTitleEn = document.getElementById('client-reviews-title');
    if (clientReviewsTitleEn) clientReviewsTitleEn.textContent = 'What Clients Say';
    const reviewsPageDescEn = document.getElementById('reviews-page-desc');
    if (reviewsPageDescEn) reviewsPageDescEn.textContent = 'Real feedback from brands we help grow.';
    const feedbackSubtitleEn = document.querySelector('.client-feedback-subtitle');
    if (feedbackSubtitleEn) feedbackSubtitleEn.textContent = 'Real feedback from brands we help grow.';
    const reviewFormTitleEn = document.getElementById('reviewFormTitle');
    if (reviewFormTitleEn) reviewFormTitleEn.textContent = 'Share your experience';
    const reviewNameLabelEn = document.getElementById('reviewNameLabel');
    if (reviewNameLabelEn) reviewNameLabelEn.textContent = 'Your name';
    const reviewStarsLabelEn = document.getElementById('reviewStarsLabel');
    if (reviewStarsLabelEn) reviewStarsLabelEn.textContent = 'Your rating';
    const reviewCommentLabelEn = document.getElementById('reviewCommentLabel');
    if (reviewCommentLabelEn) reviewCommentLabelEn.textContent = 'Your comment';
    const reviewSubmitBtnEn = document.getElementById('reviewSubmitBtn');
    if (reviewSubmitBtnEn) reviewSubmitBtnEn.textContent = 'Submit review';

    const socialMediaTitleEn = document.getElementById('social-media-title');
    if (socialMediaTitleEn) socialMediaTitleEn.textContent = 'Social Media Designs';

    const clientsTitleEn = document.getElementById('clients-title');
    if(clientsTitleEn) clientsTitleEn.textContent = 'Our Clients';
    
    const emptyMsg = document.getElementById('reviewsEmptyMsg');
    if (emptyMsg) emptyMsg.textContent = 'No reviews yet — be the first to share yours';
    const sliderStatus = document.getElementById('reviewsSliderStatus');
    if (sliderStatus) sliderStatus.textContent = 'No approved reviews yet';
  }
}

/* =========================================================
   6. Animated Metrics Counters (Optimized with IntersectionObserver)
   ========================================================= */
(function initCounters() {
  const skillsSection = document.getElementById('skills');
  const counters = document.querySelectorAll('.counter-num');
  if (!skillsSection || !counters.length) return;

  let countersStarted = false;

  function runCounters() {
    if (countersStarted) return;
    countersStarted = true;

    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      const duration = 4500; 
      let startTime = null;

      function updateCount(timestamp) {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        counter.innerText = '+' + Math.floor(eased * target);
        if (progress < 1) {
          requestAnimationFrame(updateCount);
        } else {
          counter.innerText = '+' + target;
        }
      }
      requestAnimationFrame(updateCount);
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        runCounters();
        obs.disconnect();
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });
    observer.observe(skillsSection);
  } else {
    runCounters();
  }
})();

/* =========================================================
   7. Sliders, Lightbox & Portfolio Filters
   ========================================================= */
document.addEventListener("DOMContentLoaded", function() {
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navToggleLabel = document.querySelector('.nav-toggle-label');

  document.addEventListener('click', (event) => {
    if (
      !navToggle?.checked ||
      event.target === navToggle ||
      navLinks?.contains(event.target) ||
      navToggleLabel?.contains(event.target)
    ) return;

    closeMobileMenu();
  });

  const deviceLabels = {
    mobile: { ar: 'موبايل', en: 'Mobile' },
    tablet: { ar: 'تابلت', en: 'Tablet' },
    desktop: { ar: 'كمبيوتر', en: 'Desktop' }
  };
  const selectedDevices = new Map();
  const initialDevice = 'desktop';
  const deviceViewports = {
    desktop: { width: 1280, height: 720 },
    tablet: { width: 1024, height: 768 },
    mobile: { width: 390, height: 844 }
  };
  const showcaseProjects = [
    {
      id: 'bosna',
      name: 'Bosna Grill',
      url: 'https://www.bosnagrill.com/',
      domain: 'www.bosnagrill.com',
      type: { ar: 'موقع مطعم', en: 'Restaurant website' },
      description: {
        ar: 'تجربة رقمية متكاملة للمطعم، تعرض القائمة وتسهّل الطلب وتقرّب Bosna Grill من عملائها.',
        en: 'A complete restaurant digital experience designed to showcase the menu, simplify ordering, and connect with customers.'
      },
      features: {
        ar: ['الطلب أونلاين', '٣ فروع', 'لوحة تحكم إدارية'],
        en: ['Online Ordering', '3 Branches', 'Admin Dashboard']
      }
    },
    {
      id: 'partytime',
      name: 'PartyTime',
      url: 'https://www.partytime-eg.com/',
      domain: 'www.partytime-eg.com',
      type: { ar: 'موقع أعمال', en: 'Business website' },
      description: {
        ar: 'موقع عصري ومتجاوب يعرّف بخدمات PartyTime ويجعل استكشافها سهلًا وجذابًا.',
        en: 'A modern, responsive website that showcases PartyTime and makes exploring its services simple and engaging.'
      },
      features: {
        ar: ['تصميم متجاوب', 'عرض الخدمات', 'تجربة تفاعلية', 'لوحة تحكم إدارية'],
        en: ['Responsive Design', 'Service Showcase', 'Interactive Experience', 'Admin Dashboard']
      }
    },
    {
      id: 'openmart',
      name: 'OpenMart',
      url: 'https://www.openmartegypt.com/',
      domain: 'www.openmartegypt.com',
      type: { ar: 'متجر إلكتروني', en: 'E-commerce' },
      description: {
        ar: 'متجر إلكتروني ثنائي اللغة يسهّل تصفح المنتجات وإتمام الطلبات.',
        en: 'A bilingual online store designed to make browsing products and placing orders simple and engaging.'
      },
      features: {
        ar: ['متجر ثنائي اللغة', 'تصفح المنتجات', 'طلبات أونلاين', 'لوحة تحكم إدارية'],
        en: ['Bilingual Store', 'Product Browsing', 'Online Orders', 'Admin Dashboard']
      }
    },
    {
      id: 'savor',
      name: 'Savor',
      url: 'https://savoregy.vercel.app/',
      domain: 'savoregy.vercel.app',
      type: { ar: 'مقهى ومطعم', en: 'Cafe & restaurant' },
      description: {
        ar: 'نظام طلب رقمي مخصص يسهّل استعراض قائمة Savor وإتمام الطلب بتجربة سلسة.',
        en: 'A custom digital ordering experience that makes exploring the Savor menu and placing an order effortless.'
      },
      features: {
        ar: ['قائمة الطعام', 'الطلب أونلاين', 'تجربة سلسة', 'لوحة تحكم إدارية'],
        en: ['Digital Menu', 'Online Ordering', 'Seamless Experience', 'Admin Dashboard']
      }
    },
    {
      id: 'nar-spice',
      name: 'Nar & Spice',
      url: 'https://fastfoodhtml.vercel.app/',
      domain: 'fastfoodhtml.vercel.app',
      type: { ar: 'موقع مطعم', en: 'Restaurant website' },
      description: {
        ar: 'موقع تفاعلي لمطعم نار وتوابل، يتيح استكشاف قائمة الطعام وطلب الوجبات.',
        en: 'An interactive restaurant website for Nar & Spice, featuring its menu and online ordering.'
      },
      features: {
        ar: ['قائمة تفاعلية', 'طلب أونلاين', 'تصميم متجاوب', 'لوحة تحكم إدارية'],
        en: ['Interactive Menu', 'Online Ordering', 'Responsive Design', 'Admin Dashboard']
      }
    },
    {
      id: 'photo-editor',
      name: 'Photo Editor',
      url: 'https://photoeditor-joeadvertise.vercel.app/',
      domain: 'photoeditor-joeadvertise.vercel.app',
      type: { ar: 'محرر صور أونلاين', en: 'Online photo editor' },
      description: {
        ar: 'محرر صور مباشر يتيح رفع الصور وتعديل الألوان والفلاتر والقص والتحويل ثم تنزيل النتيجة.',
        en: 'A browser-based photo editor for uploading, filtering, cropping, transforming, and downloading images.'
      },
      features: {
        ar: ['فلاتر وتعديلات', 'قص وتدوير', 'تنزيل بصيغ متعددة'],
        en: ['Filters & Adjustments', 'Crop & Rotate', 'Multiple Export Formats']
      }
    }
  ];

  function updateDeviceLabels() {
    const language = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    document.querySelectorAll('.web-device-toolbar').forEach(toolbar => {
      toolbar.setAttribute('aria-label', language === 'ar' ? 'اختر جهاز المعاينة' : 'Preview device');
    });
    document.querySelectorAll('.web-device-button').forEach(button => {
      const label = deviceLabels[button.dataset.device];
      button.querySelector('.web-device-label').textContent = label[language];
      button.setAttribute('aria-label', label[language]);
    });

    document.querySelectorAll('.web-open-site-label').forEach(label => {
      label.textContent = language === 'ar' ? 'زيارة الموقع بالكامل' : 'Open Full Website';
    });

  }

const projectsStack = document.getElementById('web-projects-stack');
  if (projectsStack) {
    let previewResizeObserver;
  let previewVisibilityObserver;

    function fitPreviewFrame(row) {
      const frame = row.querySelector('.web-device-frame');
      const content = row.querySelector('.web-device-content');
      const iframe = row.querySelector('.web-live-iframe');
      const viewport = deviceViewports[frame.dataset.device];
      const availableWidth = content.clientWidth;
      const availableHeight = content.clientHeight;

      if (!availableWidth || !availableHeight) return;

      const cropDesktopBottom = frame.dataset.device === 'desktop' && window.matchMedia('(max-width: 700px)').matches;
      const scale = cropDesktopBottom
        ? availableWidth / viewport.width
        : Math.min(availableWidth / viewport.width, availableHeight / viewport.height);
      iframe.style.width = `${viewport.width}px`;
      iframe.style.height = `${viewport.height}px`;
      iframe.style.left = `${cropDesktopBottom ? 0 : (availableWidth - viewport.width * scale) / 2}px`;
      iframe.style.top = `${cropDesktopBottom ? 0 : (availableHeight - viewport.height * scale) / 2}px`;
      iframe.style.transform = `scale(${scale})`;
    }

    function renderFeatureBadge(feature) {
      const icon = ['Admin Dashboard', 'لوحة تحكم', 'لوحة تحكم إدارية'].includes(feature)
        ? ' data-icon="admin-dashboard"'
        : '';
      return `<span class="web-showcase-feature"${icon}>${feature}</span>`;
    }

    function updateProjectsLanguage() {
      const language = document.documentElement.lang === 'ar' ? 'ar' : 'en';
      projectsStack.querySelectorAll('.web-project-row').forEach(row => {
        const project = showcaseProjects.find(p => p.id === row.dataset.projectId);
        if (!project) return;

        const typeEl = row.querySelector('.web-showcase-type');
        if (typeEl) typeEl.textContent = project.type[language];

        const exitBrowseButton = row.querySelector('.web-iframe-lock-btn');
        if (exitBrowseButton) {
          const label = language === 'ar' ? 'إغلاق التصفح' : 'Exit browse';
          exitBrowseButton.setAttribute('aria-label', label);
          exitBrowseButton.setAttribute('title', label);
        }

       const openBtn = row.querySelector('.web-open-site');
if (openBtn) openBtn.textContent = language === 'ar' ? 'زيارة الموقع بالكامل ↗' : 'Open Full Website ↗';
        const descEl = row.querySelector('.web-project-desc');
        if (descEl) descEl.textContent = project.description[language];

        const featuresEl = row.querySelector('.web-project-features');
        if (featuresEl) {
          featuresEl.innerHTML = project.features[language]
            .map(renderFeatureBadge)
            .join('');
        }
      });
    }

    function renderProjectsStack() {
      const language = document.documentElement.lang === 'ar' ? 'ar' : 'en';
      if (previewResizeObserver) previewResizeObserver.disconnect();
      if (previewVisibilityObserver) previewVisibilityObserver.disconnect();
      document.body.classList.remove('web-preview-active');
      projectsStack.innerHTML = showcaseProjects.map(project => `
        <article class="web-project-row" data-project-id="${project.id}">
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <div>
              <span class="web-showcase-type">${project.type[language]}</span>
              <h4 style="margin: 0.4rem 0 0; font-size: 1.8rem; color: var(--text);">${project.name}</h4>
              </div>
          </div>
          <p class="web-project-desc" style="color: var(--muted); margin-bottom: 1rem; line-height: 1.7;">${project.description[language]}</p>
          <div class="web-project-features" style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.25rem;">
            ${project.features[language].map(renderFeatureBadge).join('')}
          </div>

          <!-- أزرار التبديل بين الكمبيوتر والتابلت والموبايل -->
          <div class="web-device-toolbar" role="group" aria-label="${language === 'ar' ? 'اختر جهاز المعاينة' : 'Preview device'}" style="border-radius: 999px; width: fit-content; margin: 0 auto 1rem;">
            <button type="button" class="web-device-button is-active" data-device="desktop">
              <svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
              <span class="web-device-label">${deviceLabels.desktop[language]}</span>
            </button>
            <button type="button" class="web-device-button" data-device="tablet">
              <svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18h.01"/></svg>
              <span class="web-device-label">${deviceLabels.tablet[language]}</span>
            </button>
            <button type="button" class="web-device-button" data-device="mobile">
              <svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/></svg>
              <span class="web-device-label">${deviceLabels.mobile[language]}</span>
            </button>
          </div>

          <div class="web-showcase-browser">
            <div class="web-showcase-browser-bar">
              <div class="web-showcase-browser-dots"><i></i><i></i><i></i></div>
              <div class="web-showcase-address"><span class="web-showcase-lock">🔒</span><span>${project.domain}</span></div>
              <button type="button" class="web-showcase-browser-actions web-iframe-lock-btn" aria-label="${language === 'ar' ? 'إغلاق التصفح' : 'Exit browse'}" title="${language === 'ar' ? 'إغلاق التصفح' : 'Exit browse'}">×</button>
            </div>
            <div class="web-showcase-viewport">
              <div class="web-device-frame" data-device="desktop">
                <!-- شريط حالة التابلت والموبايل (الساعة + الشبكة + البطارية) -->
                <div class="web-device-status">
                  <span style="font-weight:700;">9:41</span>
                  <div class="web-device-status-icons">
                    <svg viewBox="0 0 17 11"><path d="M1 7.5h2v3H1v-3zm3.5-2h2v5h-2v-5zm3.5-2.5h2v7.5H8V3zm3.5-2.5h2v10h-2V.5z"/></svg>
                    <svg viewBox="0 0 16 12"><path d="M8 9.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-3.6-2.1a5.2 5.2 0 0 1 7.2 0l1.1-1.1a6.8 6.8 0 0 0-9.4 0l1.1 1.1zm-2.5-2.5a8.8 8.8 0 0 1 12.2 0l1.1-1.1a10.4 10.4 0 0 0-14.4 0l1.1 1.1z"/></svg>
                    <svg viewBox="0 0 24 12"><rect x="1" y="1" width="19" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="3" y="3" width="15" height="6" rx="1" class="web-device-battery-charge"/><path d="M22 4v4a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z"/></svg>
                  </div>
                </div>
                <!-- كاميرا التابلت -->
                <div class="web-device-island"><span class="web-device-island-camera"></span></div>

                <div class="web-device-screen">
                  <div class="web-device-content is-locked">
                    <iframe src="${project.url}" title="${project.name}" loading="lazy" class="web-live-iframe"></iframe>
                    <button type="button" class="web-iframe-overlay" aria-label="${language === 'ar' ? 'تفعيل تصفح الموقع' : 'Enable live preview'}">
                      <span class="web-iframe-overlay-pill">
                        ${language === 'ar' ? '👆 اضغط لتصفح الموقع' : '👆 Tap to browse'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <a href="${project.url}" target="_blank" rel="noopener noreferrer" class="web-open-site" style="margin: 1.5rem auto 0;">
            ${language === 'ar' ? 'زيارة الموقع بالكامل ↗' : 'Open Full Website ↗'}
          </a>
        </article>
      `).join('');

      previewResizeObserver = new ResizeObserver(entries => {
        entries.forEach(entry => {
          const row = entry.target.closest('.web-project-row');
          if (row) fitPreviewFrame(row);
        });
      });
      const visiblePreviewFrames = new Set();
      previewVisibilityObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            visiblePreviewFrames.add(entry.target);
          } else {
            visiblePreviewFrames.delete(entry.target);
          }
        });
        document.body.classList.toggle('web-preview-active', visiblePreviewFrames.size > 0);
      }, { threshold: 0.1 });

      projectsStack.querySelectorAll('.web-project-row').forEach(row => {
       const buttons = row.querySelectorAll('.web-device-button');
  const frame = row.querySelector('.web-device-frame');
  const content = row.querySelector('.web-device-content');
  const iframe = row.querySelector('.web-live-iframe');

  const overlayBtn = row.querySelector('.web-iframe-overlay');
  const lockBtn = row.querySelector('.web-iframe-lock-btn');
if (overlayBtn && content) {
  overlayBtn.addEventListener('click', () => {
    content.classList.remove('is-locked');
    row.querySelector('.web-showcase-browser').classList.add('is-browsing');
  });
}

if (lockBtn && content) {
  lockBtn.addEventListener('click', () => {
    content.classList.add('is-locked');
    row.querySelector('.web-showcase-browser').classList.remove('is-browsing');
  });
}
        previewResizeObserver.observe(content);
        previewVisibilityObserver.observe(frame);
        iframe.addEventListener('load', () => fitPreviewFrame(row));

        function applyDevice(device) {
          buttons.forEach(button => {
            const isActive = button.dataset.device === device;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
          });
          row.dataset.device = device;
          frame.dataset.device = device;
          requestAnimationFrame(() => fitPreviewFrame(row));
        }

        applyDevice(selectedDevices.get(row.dataset.projectId) || initialDevice);
        buttons.forEach(btn => {
          btn.addEventListener('click', () => {
            selectedDevices.set(row.dataset.projectId, btn.dataset.device);
            applyDevice(btn.dataset.device);
          });
        });
      });
    }

    renderProjectsStack();
    new MutationObserver(updateProjectsLanguage).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });
  }

  updateDeviceLabels();
  new MutationObserver(updateDeviceLabels).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang']
  });

  const socialImages = document.querySelectorAll('.social-img');
  const observerOptions = { root: null, rootMargin: '0px', threshold: 0.15 };
  const imageFadeObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-up-active');
        observer.unobserve(entry.target); 
      }
    });
  }, observerOptions);
  socialImages.forEach(img => imageFadeObserver.observe(img));

  const lightbox = document.createElement('div');
  lightbox.id = 'lightbox';
  lightbox.className = 'lightbox-overlay';
  lightbox.innerHTML = `
    <span class="lightbox-close">&times;</span>
    <img id="lightbox-img" class="lightbox-image" src="" alt="Design Preview">
  `;
  document.body.appendChild(lightbox);

  const lightboxImg = document.getElementById('lightbox-img');
  document.querySelectorAll('.social-img, .brand-img').forEach(img => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src; 
      lightbox.classList.add('active');
    });
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target !== lightboxImg) {
      lightbox.classList.remove('active');
      setTimeout(() => { lightboxImg.src = ''; }, 400); 
    }
  });

  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filterValue = btn.getAttribute('data-filter');
      socialImages.forEach(img => {
        if (filterValue === 'all' || img.getAttribute('data-category') === filterValue) {
          img.classList.remove('hide');
        } else {
          img.classList.add('hide');
        }
      });
    });
  });
});

/* =========================================================
   8. Client Reviews (Supabase) & Theme/Lang Persistence
   ========================================================= */
(function() {
  const SUPABASE_URL = "https://wzixccdyvajhyxjwijpa.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_mOJggeRNz_zCfDz65o814A_go2cgnrs";

  if (!window.supabase) return;
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  const grid = document.getElementById('reviewsGrid');
  const form = document.getElementById('reviewForm');
  const msg = document.getElementById('reviewMsg');
  const submitBtn = document.getElementById('reviewSubmitBtn');
  const starPicker = document.getElementById('starPicker');
  const sliderTrack = document.getElementById('reviewsSliderTrack');
  const sliderDots = document.getElementById('reviewsSliderDots');
  const prevBtn = document.getElementById('reviewsPrev');
  const nextBtn = document.getElementById('reviewsNext');
  
  if (!starPicker || !form) return;

  let currentReview = 0;
  let autoSlideTimer;

function showReview(index, reviews) {
    if (!sliderTrack || !reviews.length) return;
    currentReview = (index + reviews.length) % reviews.length;
    sliderTrack.style.transform = `translate3d(-${currentReview * 100}%, 0, 0)`;
    
    // ضبط ارتفاع السلايدر ليتناسب مع التعليق المعروض حالياً فقط
    const activeCard = sliderTrack.children[currentReview];
    if (activeCard && sliderTrack.parentElement) {
      sliderTrack.parentElement.style.height = activeCard.offsetHeight + 'px';
    }

    sliderDots.querySelectorAll('button').forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === currentReview));
  }

  function renderReviewSlider(reviews) {
    if (!sliderTrack) return;
    if (!reviews.length) {
      sliderTrack.innerHTML = `<div class="reviews-slider-empty">${isArabic ? 'لسه مفيش آراء معتمدة' : 'No approved reviews yet'}</div>`;
      sliderDots.innerHTML = '';
      prevBtn.hidden = true;
      nextBtn.hidden = true;
      return;
    }
sliderTrack.innerHTML = reviews.map(r => {
      const safeName = escapeHtml(r.name || 'Client');
      const initial = safeName.trim().charAt(0).toUpperCase();
      return `
        <div class="review-card">
          <div class="chat-bubble-box">
            <div class="chat-bubble-header">
              <div class="chat-sender-info">
                <div class="chat-sender-avatar">${initial}</div>
                <div class="review-name">${safeName}</div>
              </div>
              <div class="review-stars">${'★'.repeat(r.rating || 5)}${'☆'.repeat(5 - (r.rating || 5))}</div>
            </div>
            <div class="review-text">${escapeHtml(r.comment)}</div>
            <div class="chat-bubble-footer">
              <span class="review-date">${timeAgo(r.created_at)}</span>
              <span class="chat-read-ticks">✓✓</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
    sliderDots.innerHTML = reviews.map((_, index) => `<button type="button" class="reviews-slider-dot${index === 0 ? ' active' : ''}" aria-label="Review ${index + 1}"></button>`).join('');
    sliderDots.querySelectorAll('button').forEach((dot, index) => dot.addEventListener('click', () => { showReview(index, reviews); resetAutoSlide(reviews); }));
    currentReview = 0;
    showReview(0, reviews);
    prevBtn.hidden = reviews.length < 2;
    nextBtn.hidden = reviews.length < 2;
  }

  function resetAutoSlide(reviews) {
    clearInterval(autoSlideTimer);
    if (reviews.length > 1 && !document.hidden) {
      autoSlideTimer = setInterval(() => showReview(currentReview + 1, reviews), 4500);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(autoSlideTimer);
    else if (window.clientReviews && window.clientReviews.length > 1) resetAutoSlide(window.clientReviews);
  });

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => { showReview(currentReview - 1, window.clientReviews || []); resetAutoSlide(window.clientReviews || []); });
    nextBtn.addEventListener('click', () => { showReview(currentReview + 1, window.clientReviews || []); resetAutoSlide(window.clientReviews || []); });
  }

  const stars = starPicker.querySelectorAll('span');
  let selectedRating = 5;

  function paintStars(val) {
    stars.forEach(s => s.classList.toggle('active', +s.dataset.val <= val));
  }
  paintStars(selectedRating);
  stars.forEach(s => {
    s.addEventListener('mouseenter', () => paintStars(+s.dataset.val));
    s.addEventListener('mouseleave', () => paintStars(selectedRating));
    s.addEventListener('click', () => { selectedRating = +s.dataset.val; paintStars(selectedRating); });
  });

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function timeAgo(dateStr) {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60) return isArabic ? 'الآن' : 'just now';
    if (diff < 3600) return Math.floor(diff/60) + (isArabic ? ' دقيقة' : 'm ago');
    if (diff < 86400) return Math.floor(diff/3600) + (isArabic ? ' ساعة' : 'h ago');
    const days = Math.floor(diff/86400);
    return days + (isArabic ? ' يوم' : days === 1 ? ' day ago' : ' days ago');
  }

  async function loadReviews() {
    const statusEl = document.getElementById('reviewsSliderStatus');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const { data, error } = await sb
        .from('reviews')
        .select('*')
        .eq('is_approved', true)
        .order('created_at', { ascending: false })
        .abortSignal(controller.signal);

      clearTimeout(timeoutId);

      if (error) throw error;

      if (!data || data.length === 0) {
        if (grid) grid.innerHTML = `<div class="reviews-empty" id="reviewsEmptyMsg">${isArabic ? 'لسه مفيش آراء، كن أول من يشارك رأيه' : 'No reviews yet — be the first to share yours'}</div>`;
        renderReviewSlider([]);
        return;
      }
      window.clientReviews = data;
      renderReviewSlider(data);
      resetAutoSlide(data);
      const reviewsMarkup = data.map(r => `
        <div class="review-card">
          <div class="review-stars">${'★'.repeat(r.rating || 5)}${'☆'.repeat(5 - (r.rating || 5))}</div>
          <div class="review-text">${escapeHtml(r.comment)}</div>
          <div class="review-name">${escapeHtml(r.name)}</div>
          <div class="review-date">${timeAgo(r.created_at)}</div>
        </div>
      `).join('');
      if (grid) grid.innerHTML = reviewsMarkup;
    } catch (err) {
      clearTimeout(timeoutId);
      const errMsg = isArabic ? 'تعذر تحميل الآراء حاليًا' : 'Could not load reviews right now';
      if (grid) grid.innerHTML = `<div class="reviews-empty">${errMsg}</div>`;
      if (statusEl) statusEl.textContent = errMsg;
    }
  }

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const name = document.getElementById('reviewName').value.trim();
    const comment = document.getElementById('reviewComment').value.trim();
    if (!name || !comment) return;

    submitBtn.disabled = true;
    msg.textContent = '';
    msg.className = 'review-msg';

    const { error } = await sb.from('reviews').insert({
      name: name,
      comment: comment,
      rating: selectedRating
    });

    submitBtn.disabled = false;

    if (error) {
      msg.textContent = isArabic ? 'حصل خطأ، حاول تاني' : 'Something went wrong, please try again';
      msg.className = 'review-msg error';
      return;
    }

    msg.textContent = isArabic ? 'شكرًا لك! سيتم مراجعة رأيك ونشره قريبًا' : 'Thank you! Your review is pending approval';
    msg.className = 'review-msg success';
    form.reset();
    selectedRating = 5;
    paintStars(5);
    loadReviews();
  });

const reviewsPreviewSection = document.getElementById('client-reviews-preview');
  let reviewsLoaded = false;
  function loadReviewsOnce() {
    if (reviewsLoaded) return;
    reviewsLoaded = true;
    loadReviews();
  }

  if (reviewsPreviewSection && 'IntersectionObserver' in window) {
    const revObserver = new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        loadReviewsOnce();
        obs.disconnect();
      }
    }, { rootMargin: '200px' });
    revObserver.observe(reviewsPreviewSection);
  } else {
    loadReviewsOnce();
  }
})();

// دالة لتغيير الوضع الليلي / النهاري وحفظه
function toggleTheme() {
  const themeCheckbox = document.getElementById('theme-toggle-checkbox');
  const isLight = themeCheckbox.checked;
  document.body.classList.toggle('light-mode', isLight);
  localStorage.setItem('joe_theme', isLight ? 'light' : 'dark');
}

// استعادة إعدادات اللغة والثيم المحفوظة عند فتح الموقع
(function restorePreferences() {
  const savedTheme = localStorage.getItem('joe_theme');
  const themeCheckbox = document.getElementById('theme-toggle-checkbox');
  if (savedTheme === 'light' && themeCheckbox) {
    themeCheckbox.checked = true;
    document.body.classList.add('light-mode');
  }

  const savedLang = localStorage.getItem('joe_lang');
  const langCheckbox = document.getElementById('lang-toggle-checkbox');
  if (savedLang === 'ar' && langCheckbox) {
    langCheckbox.checked = true;
    toggleLang();
  }
})();
/* =========================================================
   9. Enhanced Visitor Tracking, Lead Capture & Exit Popup
   ========================================================= */
(function initTrackingAndLeads() {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const device = isMobile ? 'موبايل' : 'كمبيوتر';

  // === 1. ضع كود اللوجو والرمز السري هنا ===
  const OWNER_PIN = '200796'; // غيّر الرقم ده لأي رمز سري يعجبك
  let logoClicks = 0;
  let logoClickTimer = null;
  const navLogo = document.querySelector('.nav-logo, .logo, header a');

  if (navLogo) {
    navLogo.addEventListener('click', (e) => {
      logoClicks += 1;
      clearTimeout(logoClickTimer);
      logoClickTimer = setTimeout(() => { logoClicks = 0; }, 1500);

      if (logoClicks >= 5) {
        e.preventDefault();
        logoClicks = 0;

        const enteredPin = prompt('أدخل الرمز السري للمالك:');
        if (enteredPin !== OWNER_PIN) {
          if (enteredPin !== null) alert('❌ الرمز السري غير صحيح');
          return;
        }

        const isIgnored = localStorage.getItem('joe_ignore_me') === '1';
        if (isIgnored) {
          localStorage.removeItem('joe_ignore_me');
          alert('🔔 تم إلغاء وضع المالك: ستصلك إشعارات زيارات من هذا الجهاز الآن.');
        } else {
          localStorage.setItem('joe_ignore_me', '1');
          alert('🛡️ تم تفعيل وضع المالك بنجاح! لن تصلك أي إشعارات زيارات من هذا الجهاز بعد الآن.');
        }
      }
    });
  }

  function isOwnerDevice() {
    return localStorage.getItem('joe_ignore_me') === '1';
  }
  // === نهاية كود المالك ===

  function getTrafficSource() {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source');
    const rawRef = document.referrer || '';
    const ownHost = window.location.hostname;

    if (utmSource) return utmSource;
    if (params.has('fbclid') || /facebook\.com|fb\.com/i.test(rawRef)) return 'فيسبوك (Facebook)';
    if (/instagram\.com/i.test(rawRef)) return 'إنستجرام (Instagram)';
    if (params.has('gclid') || /google\./i.test(rawRef)) return 'جوجل (Google)';
    if (/tiktok\.com/i.test(rawRef)) return 'تيك توك (TikTok)';
    if (/t\.me|telegram/i.test(rawRef)) return 'تليجرام (Telegram)';
    if (rawRef && !rawRef.includes(ownHost)) return rawRef;
    return 'دخول مباشر (Direct)';
  }

  function getVisitorStatus() {
    let count = parseInt(localStorage.getItem('joe_visit_count') || '0', 10);
    if (!sessionStorage.getItem('joe_visit_counted')) {
      count += 1;
      localStorage.setItem('joe_visit_count', String(count));
      sessionStorage.setItem('joe_visit_counted', '1');
    }
    return count > 1
      ? `🔄 زائر عائد (مهتم - زيارة رقم ${count})`
      : 'زائر جديد 🆕';
  }

  const trafficSource = getTrafficSource();
  const visitorStatus = getVisitorStatus();

  // === 2. تأكد من وجود !isOwnerDevice() هنا ===
  if (!navigator.webdriver && !isOwnerDevice() && !sessionStorage.getItem('joe_visit_notified')) {
    sessionStorage.setItem('joe_visit_notified', '1');
    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'visit',
        page: window.location.pathname + window.location.hash,
        referrer: trafficSource,
        device,
        visitorStatus
      }),
      keepalive: true
    }).catch(() => {});
  }

  // === 3. وهنا أيضاً في تتبع النقرات ===
  function notifyInterest(key, actionLabel) {
    if (navigator.webdriver || isOwnerDevice() || sessionStorage.getItem('joe_int_' + key)) return;
    sessionStorage.setItem('joe_int_' + key, '1');
    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'interest',
        actionLabel,
        visitorStatus,
        device
      }),
      keepalive: true
    }).catch(() => {});
  }


  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.includes('partytime-eg.com')) notifyInterest('partytime', 'فتح معاينة موقع Partytime');
    else if (href.includes('openmartegypt.com')) notifyInterest('openmart', 'فتح معاينة متجر Openmart');
    else if (href.includes('savoregy.vercel.app')) notifyInterest('savor', 'فتح معاينة موقع Savor');
    else if (href.includes('fastfoodhtml.vercel.app')) notifyInterest('fastfood', 'فتح معاينة موقع المطعم التجريبي');
    else if (href.includes('wa.me')) notifyInterest('whatsapp', 'ضغط على زرار واتساب');
    else if (href.includes('facebook.com')) notifyInterest('facebook', 'ضغط على صفحة فيسبوك');
  });

function normalizeDigits(val) {
    const arabicNums = '٠١٢٣٤٥٦٧٨٩';
    return String(val || '')
      .replace(/[٠-٩]/g, d => arabicNums.indexOf(d))
      .replace(/\D/g, '');
  }

function validatePhoneNumber(raw) {
    let digits = normalizeDigits(raw);
    const ar = document.documentElement.getAttribute('lang') === 'ar';

    if (digits.startsWith('00')) {
      digits = digits.slice(2);
    }

    // تصحيح تلقائي لو كتب 20010... للرقم المصري
    if (/^2001[0125]\d{8}$/.test(digits)) {
      digits = '2' + digits.slice(2);
    }

    if (!digits) {
      return {
        valid: false,
        msg: ar ? 'من فضلك اكتب رقم الواتساب' : 'Please enter your WhatsApp number'
      };
    }

    // رفض الأرقام الوهمية المكررة أو المتسلسلة
    if (/^(\d)\1+$/.test(digits) || /^(0123456789|1234567890|9876543210)/.test(digits)) {
      return {
        valid: false,
        msg: ar ? 'من فضلك اكتب رقم واتساب صحيح' : 'Please enter a valid WhatsApp number'
      };
    }

    const isEgyptianLocalInvalid = digits.startsWith('01') && !/^01[0125]\d{8}$/.test(digits);
    const isEgyptianIntlInvalid = digits.startsWith('201') && !/^201[0125]\d{8}$/.test(digits);

if (
      digits.length < 8 ||
      digits.length > 15 ||
      isEgyptianLocalInvalid ||
      isEgyptianIntlInvalid
    ) {
      return {
        valid: false,
        msg: ar
          ? 'رقم الواتساب غير مكتمل أو غير صحيح، تأكد من كتابة جميع الأرقام'
          : 'Incomplete or invalid WhatsApp number, please check the digits'
      };
    }

    return { valid: true, digits };
  }

  function attachNumericFilter(inputEl) {
    if (!inputEl) return;
    inputEl.addEventListener('input', () => {
      const cleaned = normalizeDigits(inputEl.value).slice(0, 15);
      if (inputEl.value !== cleaned) inputEl.value = cleaned;
    });
  }

  // عناصر زرار الاتصال السريع فوق الواتساب
  const callbackBtn = document.getElementById('callbackFloatBtn');
  const callbackCard = document.getElementById('callbackCard');
  const callbackClose = document.getElementById('callbackCardClose');
  const callbackForm = document.getElementById('callbackFloatForm');
  const callbackInput = document.getElementById('callbackPhoneInput');
  const callbackError = document.getElementById('callbackError');
  const callbackSuccess = document.getElementById('callbackSuccess');
  const callbackSubmit = document.getElementById('callbackSubmitBtn');

  // عناصر نافذة الخروج (Exit Popup)
  const exitOverlay = document.getElementById('exitPopupOverlay');
  const exitClose = document.getElementById('exitPopupClose');
  const exitForm = document.getElementById('exitPopupForm');
  const exitInput = document.getElementById('exitPhoneInput');
  const exitError = document.getElementById('exitError');
  const exitSuccess = document.getElementById('exitSuccess');
  const exitSubmit = document.getElementById('exitSubmitBtn');

  attachNumericFilter(callbackInput);
  attachNumericFilter(exitInput);

  if (callbackBtn && callbackCard) {
    callbackBtn.addEventListener('click', () => {
      callbackCard.classList.toggle('open');
      if (callbackCard.classList.contains('open') && callbackInput) {
        setTimeout(() => callbackInput.focus(), 150);
      }
    });
  }
  if (callbackClose && callbackCard) {
    callbackClose.addEventListener('click', () => callbackCard.classList.remove('open'));
  }
document.addEventListener('click', (e) => {
    if (
      callbackCard &&
      callbackCard.classList.contains('open') &&
      !callbackCard.contains(e.target) &&
      !(callbackBtn && callbackBtn.contains(e.target))
    ) {
      callbackCard.classList.remove('open');
    }
  });
  async function handleLeadSubmit(e, inputEl, errorEl, successEl, submitBtn, leadSource, onDone) {
    e.preventDefault();
    const ar = document.documentElement.getAttribute('lang') === 'ar';
    errorEl.textContent = '';
    successEl.textContent = '';

    const check = validatePhoneNumber(inputEl.value);
    if (!check.valid) {
      errorEl.textContent = check.msg;
      inputEl.focus();
      return;
    }

    submitBtn.disabled = true;
    try {
      const res = await fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'lead',
          phone: check.digits,
          leadSource,
          referrer: trafficSource,
          device
        })
      });

      if (!res.ok) throw new Error('Request failed');

      // حفظ إن العميل ساب رقمه لمنع ظهور Exit Popup نهائياً
      localStorage.setItem('joe_lead_submitted', '1');
      if (callbackBtn) {
        callbackBtn.classList.add('submitted');
        setTimeout(() => callbackBtn.classList.remove('submitted'), 30000);
      }

      successEl.textContent = ar
        ? 'تم استلام رقمك بنجاح! هنتواصل معاك واتساب في دقائق ✅'
        : 'Received! We’ll message you on WhatsApp within minutes ✅';
      inputEl.value = '';
      if (onDone) setTimeout(onDone, 1800);
    } catch {
      errorEl.textContent = ar ? 'حصل خطأ في الإرسال، حاول تاني' : 'Could not send right now, please try again';
    } finally {
      submitBtn.disabled = false;
    }
  }

  if (callbackForm) {
    callbackForm.addEventListener('submit', (e) => {
      handleLeadSubmit(
        e,
        callbackInput,
        callbackError,
        callbackSuccess,
        callbackSubmit,
        'زر الاتصال السريع (فوق الواتساب)',
        () => callbackCard && callbackCard.classList.remove('open')
      );
    });
  }

  if (exitForm) {
    exitForm.addEventListener('submit', (e) => {
      handleLeadSubmit(
        e,
        exitInput,
        exitError,
        exitSuccess,
        exitSubmit,
        'نافذة الخروج (Exit Popup)',
        () => exitOverlay && exitOverlay.classList.remove('open')
      );
    });
  }

// منطق إظهار Exit Popup (دعم كامل للكمبيوتر وموبايل Back Button)
  let exitCooldown = false;
  let userInteracted = false;
  const sessionStartTime = Date.now();

  // تسجيل أن الزائر تفاعل مع الموقع فعلاً
  ['scroll', 'click', 'touchstart'].forEach(evt => {
    window.addEventListener(evt, () => { userInteracted = true; }, { once: true, passive: true });
  });

  function triggerExitPopup() {
    if (!exitOverlay) return false;
    if (localStorage.getItem('joe_lead_submitted') === '1') return false;
    
    // شروط عدم الإزعاج: مر 6 ثواني على الأقل + تفاعل الزائر + مش في فترة تهدئة
    if (!userInteracted || Date.now() - sessionStartTime < 6000) return false;
    if (exitOverlay.classList.contains('open') || exitCooldown) return false;

    if (callbackCard) callbackCard.classList.remove('open');
    exitOverlay.classList.add('open');
    exitOverlay.setAttribute('aria-hidden', 'false');
    if (exitInput) setTimeout(() => exitInput.focus(), 200);
    return true;
  }

  function closeExitPopup() {
    if (!exitOverlay) return;
    exitOverlay.classList.remove('open');
    exitOverlay.setAttribute('aria-hidden', 'true');
    exitCooldown = true;
    setTimeout(() => { exitCooldown = false; }, 30000); // فترة تهدئة 30 ثانية
  }

  if (exitClose && exitOverlay) {
    exitClose.addEventListener('click', closeExitPopup);
    exitOverlay.addEventListener('click', (e) => {
      if (e.target === exitOverlay) closeExitPopup();
    });
  }

  // 1. للكمبيوتر: عند خروج الماوس تماماً من أعلى إطار الصفحة
  document.addEventListener('mouseleave', (e) => {
    if (localStorage.getItem('joe_lead_submitted') === '1') return;
    if (e.clientY <= 0 && e.relatedTarget === null) {
      triggerExitPopup();
    }
  });

  // عند قرب الزائر من نهاية الصفحة تظهر النافذة نفسها على الموبايل والكمبيوتر
  let bottomPopupTriggered = false;
  let scrollCheckQueued = false;

  window.addEventListener('scroll', () => {
    if (scrollCheckQueued) return;
    scrollCheckQueued = true;

    window.requestAnimationFrame(() => {
      scrollCheckQueued = false;
      if (bottomPopupTriggered) return;
      if (localStorage.getItem('joe_lead_submitted') === '1') return;

      const pageHeight = document.documentElement.scrollHeight;
      const distanceFromBottom = pageHeight - (window.scrollY + window.innerHeight);
      if (distanceFromBottom <= 180) {
        if (triggerExitPopup()) bottomPopupTriggered = true;
      }
    });
  }, { passive: true });

  // 2. للموبايل: اعتراض زر الرجوع (Back) لإظهار النافذة عند محاولة الخروج الفعلي
  if (isMobile) {
    if (localStorage.getItem('joe_lead_submitted') !== '1') {
      history.pushState({ exitIntentGuard: true }, '', window.location.href);
    }

    window.addEventListener('popstate', (e) => {
      if (localStorage.getItem('joe_lead_submitted') === '1') return;

      // الرجوع إلى حالة الحراسة يعني تنقلاً داخلياً؛ أما الحالة السابقة لها فتعني محاولة مغادرة الموقع.
      if (e.state && e.state.exitIntentGuard) return;

      // زر الرجوع يغلق النافذة المفتوحة أولاً، وبعدها يظل الرجوع التالي متاحاً لمغادرة الموقع.
      if (exitOverlay && exitOverlay.classList.contains('open')) {
        closeExitPopup();
        return;
      }

      // أعد تفعيل الحراسة فقط عند ظهور النافذة، حتى لا نمنع الرجوع إذا لم تتحقق شروط الإظهار.
      if (triggerExitPopup()) {
        history.pushState({ exitIntentGuard: true }, '', window.location.href);
      }
    });
  }
})();
const siteFooter = document.querySelector('.site-footer');
if (siteFooter && 'IntersectionObserver' in window) {
  const siteFooterObserver = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('site-footer-visible', entry.isIntersecting);
  });
  siteFooterObserver.observe(siteFooter);
}

if ('IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll('#web-dev-section .web-value-card');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });

  revealTargets.forEach((element, index) => {
    element.classList.add('web-reveal-ready');
    element.style.setProperty('--reveal-delay', `${(index % 4) * 75}ms`);
    revealObserver.observe(element);
  });
}

(function initBgSpotlight() {
  const spotlight = document.getElementById('bgSpotlight');
  if (!spotlight || window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;
  document.addEventListener('mousemove', (e) => {
    if (!ticking) {
      requestAnimationFrame(() => {
        spotlight.style.setProperty('--mx', `${e.clientX}px`);
        spotlight.style.setProperty('--my', `${e.clientY}px`);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();