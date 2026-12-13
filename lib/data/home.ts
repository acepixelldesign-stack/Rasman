import type { Locale } from '@/lib/config/site';

export interface HomeChapter {
  readonly index: string;
  readonly label: string;
  readonly title: string;
  readonly body: string;
  readonly image: string;
  readonly imageAlt: string;
}

export interface HomeExpertiseItem {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly services: readonly string[];
}

export interface HomeProcessStep {
  readonly index: string;
  readonly title: string;
  readonly summary: string;
}

export interface HomeAwardItem {
  readonly year: string;
  readonly title: string;
  readonly category: string;
  readonly result: 'winner' | 'shortlisted';
  readonly projectSlug: string;
  readonly projectTitle: string;
  readonly previewImage: string;
}

export interface HomeTestimonial {
  readonly id: string;
  readonly index: string;
  readonly quote: string;
  readonly author: string;
  readonly role: string;
  readonly projectTitle: string;
  readonly projectSlug: string;
  readonly image: string;
}

export interface HomeFaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export interface HomeDictionary {
  readonly hero: {
    readonly title: string;
    readonly subtitlePrefix: string;
    readonly subtitleNature: string;
    readonly subtitleConnector: string;
    readonly subtitleUrban: string;
    readonly subtitleSuffix: string;
    readonly imageAlt: string;
  };
  readonly manifesto: {
    readonly index: string;
    readonly part1: string;
    readonly part2: string;
    readonly part3: string;
    readonly inlineImage1Alt: string;
    readonly inlineImage2Alt: string;
    readonly footnote: string;
    readonly ctaLabel: string;
  };
  readonly work: {
    readonly index: string;
    readonly title: string;
    readonly subtitle: string;
    readonly viewAllCta: string;
    readonly hoverHint: string;
  };
  readonly story: {
    readonly index: string;
    readonly eyebrow: string;
    readonly chapters: readonly HomeChapter[];
  };
  readonly expertise: {
    readonly index: string;
    readonly title: string;
    readonly subtitle: string;
    readonly items: readonly HomeExpertiseItem[];
  };
  readonly interlude: {
    readonly lines: readonly [string, string, string];
    readonly tokens: readonly {
      readonly text: string;
      readonly accent?: boolean;
    }[];
    readonly description: string;
  };
  readonly daylight: {
    readonly index: string;
    readonly title: string;
    readonly subtitle: string;
    readonly sliderLabel: string;
    readonly startHourLabel: string;
    readonly endHourLabel: string;
    readonly roomAlt: string;
    readonly hourCaptions: Readonly<Record<number, string>>;
  };
  readonly process: {
    readonly index: string;
    readonly title: string;
    readonly subtitle: string;
    readonly steps: readonly HomeProcessStep[];
  };
  readonly team: {
    readonly index: string;
    readonly title: string;
    readonly subtitle: string;
    readonly fullTeamCta: string;
  };
  readonly awards: {
    readonly title: string;
    readonly subtitle: string;
    readonly winnersLabel: string;
    readonly shortlistedLabel: string;
    readonly winnerTag: string;
    readonly shortlistedTag: string;
    readonly items: readonly HomeAwardItem[];
  };
  readonly testimonials: {
    readonly index: string;
    readonly title: string;
    readonly titleLines: readonly [string, string, string];
    readonly subtitle: string;
    readonly prevAria: string;
    readonly nextAria: string;
    readonly viewProjectCta: string;
    readonly items: readonly HomeTestimonial[];
  };
  readonly sectionDrawing: {
    readonly index: string;
    readonly title: string;
    readonly subtitle: string;
    readonly sheetCode: string;
    readonly scaleLabel: string;
    readonly callouts: readonly {
      readonly code: string;
      readonly label: string;
      readonly value: string;
    }[];
  };
  readonly journal: {
    readonly index: string;
    readonly title: string;
    readonly subtitle: string;
    readonly viewAllCta: string;
    readonly readSuffix: string;
  };
  readonly faq: {
    readonly index: string;
    readonly title: string;
    readonly subtitle: string;
    readonly items: readonly HomeFaqItem[];
  };
  readonly closing: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly startProjectCta: string;
    readonly contactCta: string;
    readonly newsletterLabel: string;
    readonly newsletterPlaceholder: string;
    readonly newsletterSubmit: string;
    readonly newsletterSuccess: string;
    readonly studioLabel: string;
    readonly studioLocations: string;
    readonly emailHeading: string;
    readonly emailLabel: string;
    readonly backToTop: string;
    readonly copyright: string;
    readonly linksToggleLabel: string;
  };
}

const HOME_FA: HomeDictionary = {
  hero: {
    title: 'معماری در ترازِ اقلیم، بوم و آینده شهر',
    subtitlePrefix: 'خلقِ فضاهای ماندگار در پیوندِ ',
    subtitleNature: 'طبیعت',
    subtitleConnector: ' و ',
    subtitleUrban: 'شهرسازی',
    subtitleSuffix: '',
    imageAlt: 'اسکیس معماری و طبیعت کوهستانی استودیو رسمان',
  },
  manifesto: {
    index: '۰۲ / مانیفست استودیو',
    part1: 'ما فضاهایی نمی‌سازیم که تنها دیده شوند؛ معماری را',
    part2: 'برای شنیدن سکوت، لمسِ صادقانه مصالح بومی و جریانِ آرامِ نور روز',
    part3: 'در مقیاس انسان و اقلیم طراحی می‌کنیم.',
    inlineImage1Alt: 'نور صبحگاهی بر دیوارهای خاک کوبیده در یزد',
    inlineImage2Alt: 'حیاط مرکزی سایه‌دار در کاشان',
    footnote:
      'هر پروژه در رسمان پیش از کشیدن نخستین خط سازه‌ای، با خوانش دقیق باد، ارتفاع خورشید، بافت تاریخی و ظرفیت اقتصادی زمین آغاز می‌شود.',
    ctaLabel: 'درباره شیوه کار ما',
  },
  work: {
    index: '۰۳ / آثار برگزیده',
    title: 'پروژه‌های منتخب',
    subtitle:
      'گزیده‌ای از خانه‌های حیاط‌دار، پاویون‌های فرهنگی و پروژه‌های شهری اجراشده و در دست ساخت استودیو رسمان.',
    viewAllCta: 'آرشیو کامل پروژه‌ها',
    hoverHint: 'برای مشاهده پیش‌نمایش روی هر پروژه مکث کنید',
  },
  story: {
    index: '۰۴ / فلسفه طراحی',
    eyebrow: 'سه‌گانه شکل‌گیری فضا در رسمان',
    chapters: [
      {
        index: '۰۱',
        label: 'ایده',
        title: 'خوانش زمین پیش از فرم',
        body: 'پیش از هر ترسیم، به توپوگرافی، جهت بادهای غالب، حافظه بافت و شیوه زیست کارفرما گوش می‌دهیم تا کانسپت از دل بستر بجوشد.',
        image: '/images/projects/cloister-hero.jpg',
        imageAlt: 'نمای رواق و فضای سایه‌دار پروژه رسمان',
      },
      {
        index: '۰۲',
        label: 'تجربه',
        title: 'نور، جرم حرارتی و سکوت',
        body: 'فضا نه با تزئینات، بلکه با نسبت بازشوها، سایه‌روشنِ دیوارهای سنگین و گذار آرام از عرصه عمومی به خلوت درونی تجربه می‌شود.',
        image: '/images/projects/lavasan-hero.jpg',
        imageAlt: 'ویلای کوهستانی لواسان در نور بعدازظهر',
      },
      {
        index: '۰۳',
        label: 'نتیجه',
        title: 'ساختمانی که با زمان بالغ می‌شود',
        body: 'انتخاب سنگ آهک، چوب مهندسی‌شده و اندودهای معدنی باعث می‌شود بنا در گذر سال‌ها فرسوده نشود، بلکه وقار و عمق بیشتری بیابد.',
        image: '/images/projects/fereshteh-hero.jpg',
        imageAlt: 'پروژه مسکونی فرشته با جزییات نما و مصالح طبیعی',
      },
    ],
  },
  expertise: {
    index: '۰۵ / حوزه‌های تخصص',
    title: 'تخصص‌های استودیو',
    subtitle:
      'همراهی یکپارچه از نخستین بررسی امکان‌سنجی زمین تا جزئیات اجرا و نظارت کارگاهی.',
    items: [
      {
        id: 'architecture',
        index: '۰۱',
        title: 'معماری',
        description:
          'طراحی بناهای مسکونی، فرهنگی و شهری با تکیه بر پاسخ‌گویی اقلیمی، تناسبات دقیق و سازه‌های صادقانه.',
        image: '/images/projects/yazd-detail-1.jpg',
        imageAlt: 'جزئیات دیوار خاک کوبیده و نورگیر معماری رسمان',
        services: [
          'طراحی کانسپت و فاز یک معماری',
          'نقشه‌های اجرایی فاز دو و جزئیات تکتونیک',
          'نظارت عالیه و کنترل کیفیت ساخت',
        ],
      },
      {
        id: 'interior',
        index: '۰۲',
        title: 'معماری داخلی',
        description:
          'خلق فضاهای درونی آرام با پیوستگی مصالح، نورپردازی طبیعی و مبلمانِ یکپارچه با کالبد بنا.',
        image: '/images/projects/laleh-hero.jpg',
        imageAlt: 'فضای داخلی با نور طبیعی و متریال معدنی',
        services: [
          'طراحی فضاهای درونی و آکوستیک',
          'انتخاب مصالح بومی و طراحی مبلمان سفارشی',
          'طراحی نورپردازی معماری و صحنه‌آرایی روز',
        ],
      },
      {
        id: 'strategy',
        index: '۰۳',
        title: 'راهبرد فضایی و توسعه',
        description:
          'تحلیل ضوابط شهری، امکان‌سنجی اقتصادی و برنامه‌ریزی فیزیکی برای مالکان زمین و سرمایه‌گذاران.',
        image: '/images/projects/arcade-hero.jpg',
        imageAlt: 'رواق شهری و مطالعه فضایی رسمان',
        services: [
          'امکان‌سنجی فنی، ضوابطی و اقتصادی سایت',
          'برنامه‌ریزی کاربری و ارزش‌افزایی ملک',
          'مشاوره مشارکت، سرمایه‌گذاری و انتخاب مدل اجرا',
        ],
      },
    ],
  },
  interlude: {
    lines: ['ساخته‌شده برای نور.', 'شکل‌گرفته در سکوت.', 'طراحی‌شده برای ماندن.'],
    tokens: [
      { text: 'ساخته‌شده' },
      { text: 'برای' },
      { text: 'نور.', accent: true },
      { text: 'شکل‌گرفته' },
      { text: 'در' },
      { text: 'سکوت.', accent: true },
      { text: 'طراحی‌شده' },
      { text: 'برای' },
      { text: 'ماندن.', accent: true },
    ],
    description:
      'معماری زمانی ماندگار می‌شود که با اقلیم زمین، حرکت آرام نور روز و شیوه زیست ساکنانش هم‌نفس شود؛ ما فضاهایی می‌آفرینیم که در گذر سال‌ها نه فرسوده، بلکه عمیق‌تر و صمیمی‌تر می‌شوند.',
  },
  daylight: {
    index: '۰۶ / مطالعه نور روز',
    title: 'یک روز در یک فضا',
    subtitle:
      'لغزنده ساعت را جابه‌جا کنید و ببینید چگونه زاویه خورشید و سایه‌ها شخصیت یک اتاق را از سپیده‌دم تا شب دگرگون می‌کنند.',
    sliderLabel: 'تنظیم ساعت روز برای مطالعه نور',
    startHourLabel: '۰۶:۰۰ سپیده‌دم',
    endHourLabel: '۲۱:۰۰ شب',
    roomAlt: 'فضای حیاط و نشیمن شیراز تحت شبیه‌سازی نور روز',
    hourCaptions: {
      6: 'سپیده‌دم آبی؛ نورِ افقیِ کم‌رمق از لبه دیوارهای آهکی می‌گذرد و سکوت صبح را ترسیم می‌کند.',
      7: 'طلوع آرام؛ نخستین شعاع‌های گرم بر کفِ سنگی می‌نشیند و سایه‌ها کشیده و نرم‌اند.',
      8: 'نورِ شفافِ صبح؛ بافتِ اندودِ معدنی و گره‌های چوب با بیشترین وضوح خوانده می‌شوند.',
      9: 'تعادل صبحگاهی؛ فضای نشیمن بدون تابش خیره‌کننده غرقِ روشناییِ غیرمستقیم است.',
      10: 'اوجِ زاویه شرقی؛ سایه‌بان عمیقِ ایوان، گرمای مستقیم را بیرون از جداره نگه می‌دارد.',
      11: 'پیش از ظهر؛ تقابل هندسیِ سایه و آفتاب بر کف حیاط، ریتمِ سازه را آشکار می‌کند.',
      12: 'ظهرِ عمودی؛ عمقِ پیش‌آمدگیِ سقف، حریمِ خنکِ درون را از تابشِ تندِ میانه روز محافظت می‌کند.',
      13: 'سکونِ نیمروز؛ بازتابِ نرمِ نور از حوضچه و سنگِ روشن، روشناییِ یکنواختی به سقف می‌بخشد.',
      14: 'اوایل بعدازظهر؛ نورِ مایلِ غربی آرام‌آرام گرمای کهربایی به جداره‌های داخلی می‌آورد.',
      15: 'طلایِ بعدازظهر؛ دیوارهای بافت‌دار جان می‌گیرند و سایه‌های مورب عمق فضا را دوچندان می‌کنند.',
      16: 'ساعتِ طلایی؛ نورِ کم‌ارتفاعِ خورشید از میانِ جرزها می‌تابد و تکتونیکِ فضا را برجسته می‌کند.',
      17: 'پیش از غروب؛ دمای رنگِ فضا گرم و صمیمی می‌شود و مرزِ بیرون و درون نرم‌تر می‌گردد.',
      18: 'گرگ‌ومیش؛ آسمانِ کبودِ حیاط با نخستین لایه‌های نورِ مخفیِ داخلی گفت‌وگو می‌کند.',
      19: 'شامگاه؛ نورپردازیِ موضعیِ گرم جای خورشید را می‌گیرد و جرمِ مصالح را در آرامش فرو می‌برد.',
      20: 'شبِ آرام؛ روشناییِ کنترل‌شده تنها بر سطوحِ زیست تمرکز دارد و آسمانِ شب حفظ می‌شود.',
      21: 'سکوتِ شبانه؛ بنا همچون فانوسیِ آرام و کم‌ادعا در تاریکیِ پیرامون تنفس می‌کند.',
    },
  },
  process: {
    index: '۰۷ / روند همکاری',
    title: 'پنج گام تا تحقق فضا',
    subtitle:
      'فرآیندی شفاف، مرحله‌بندی‌شده و قابل پیگیری در پنل کاربری رسمان.',
    steps: [
      {
        index: '۰۱',
        title: 'شنیدن',
        summary: 'دریافت نیازها، بودجه، اسناد زمین و بازدید دقیق میدانی از سایت و اقلیم.',
      },
      {
        index: '۰۲',
        title: 'تفسیر',
        summary: 'تحلیل ضوابط، امکان‌سنجی اقتصادی، مسیر خورشید و تدوین برنامه فیزیکی.',
      },
      {
        index: '۰۳',
        title: 'شکل‌دهی',
        summary: 'طراحی حجم، پلان‌های کلیدی، ماکت‌های مطالعاتی و شبیه‌سازی سه‌بعدی نور.',
      },
      {
        index: '۰۴',
        title: 'تدقیق',
        summary: 'تولید نقشه‌های اجرایی، جزئیات اتصالات، دفترچه مصالح و برآورد دقیق ساخت.',
      },
      {
        index: '۰۵',
        title: 'زیستن',
        summary: 'نظارت کارگاهی تا تحویل نهایی و همراهی در بهره‌برداریِ ماندگار از فضا.',
      },
    ],
  },
  team: {
    index: '۰۸ / تیم و افتخارات',
    title: 'رهبری استودیو',
    subtitle:
      'معماران، پژوهشگران مصالح و مهندسان سازه‌ای که پروژه‌های رسمان را از ایده تا اجرا پیش می‌برند.',
    fullTeamCta: 'آشنایی با تمام اعضای تیم',
  },
  awards: {
    title: 'جوایز و تقدیرها',
    subtitle: 'بازتابِ بین‌المللی و ملیِ پروژه‌های معماری پایدار و شهری رسمان.',
    winnersLabel: 'برگزیده',
    shortlistedLabel: 'راه‌یافته به فینال',
    winnerTag: 'برگزیده',
    shortlistedTag: 'نامزد نهایی',
    items: [
      {
        year: '2026',
        title: 'جایزه معماری پایدار خاورمیانه',
        category: 'مسکونی اقلیمی',
        result: 'winner',
        projectSlug: 'shiraz-passive-courtyard',
        projectTitle: 'خانه حیاط‌دار شیراز',
        previewImage: '/images/projects/shiraz-courtyard-hero.jpg',
      },
      {
        year: '2025',
        title: 'جایزه بین‌المللی تکتونیک خاک و چوب',
        category: 'فضای فرهنگی',
        result: 'winner',
        projectSlug: 'yazd-desert-pavilion',
        projectTitle: 'پاویون خاک کوبیده یزد',
        previewImage: '/images/projects/yazd-hero.jpg',
      },
      {
        year: '2025',
        title: 'جایزه معمار سال ایران',
        category: 'ویلا و بافت کوهستانی',
        result: 'shortlisted',
        projectSlug: 'lavasan-timber-pavilion',
        projectTitle: 'اقامتگاه چوبی لواسان',
        previewImage: '/images/projects/lavasan-hero.jpg',
      },
      {
        year: '2024',
        title: 'فستیوال جهانی معماری (WAF)',
        category: 'بازآفرینی بافت تاریخی',
        result: 'shortlisted',
        projectSlug: 'kashan-rammed-earth',
        projectTitle: 'گودال‌باغچه معاصر کاشان',
        previewImage: '/images/projects/kashan-hero.jpg',
      },
    ],
  },
  testimonials: {
    index: '۰۹ / روایت کارفرمایان',
    title: 'چه کسـانی مدیریت همـراهی با شمـا را بر عهده دارند؟',
    titleLines: ['چه کسـانی مدیریت', 'همـراهی با شمـا', 'را بر عهده دارند؟'],
    subtitle:
      'از نخستین ایده تا آخرین جزئیات اجرا، معماران ارشد رسمان کنار شما هستند.',
    prevAria: 'دیدگاه قبلی',
    nextAria: 'دیدگاه بعدی',
    viewProjectCta: 'مشاهده پروژه',
    items: [
      {
        id: 't1',
        index: '۰۱',
        quote:
          'در رسمان هر پروژه با گفت‌وگویی دقیق درباره زیست، اقلیم و ظرفیت واقعی زمین آغاز می‌شود؛ همراهی ما زمانی معنا دارد که معماری در گذر سال‌ها آرامش و ارزش پایدار بیافریند.',
        author: 'داریوش رسمان',
        role: 'بنیان‌گذار و معمار ارشد',
        projectTitle: 'خانه حیاط‌دار شیراز',
        projectSlug: 'shiraz-passive-courtyard',
        image: '/images/team/dariush-rasman.jpg',
      },
      {
        id: 't2',
        index: '۰۲',
        quote:
          'انتخاب مصالح بومی و آزمونِ دقیقِ بافت، نور و جرم حرارتی باعث می‌شود فضا پیش از ساخت برای کارفرما ملموس باشد و در اجرا هیچ تصمیم مبهمی باقی نماند.',
        author: 'سارا فرهمند',
        role: 'شریک و سرپرست پژوهش مصالح',
        projectTitle: 'پاویون خاک کوبیده یزد',
        projectSlug: 'yazd-desert-pavilion',
        image: '/images/team/sara-farahmand.jpg',
      },
      {
        id: 't3',
        index: '۰۳',
        quote:
          'هماهنگی کامل میان سازه، جزئیات اجرایی و برآورد هزینه، مسیر ساخت را شفاف و قابل پیش‌بینی می‌کند؛ از نخستین نقشه فاز دو تا تحویل کارگاه، کیفیت خط به خط کنترل می‌شود.',
        author: 'نوید منصوری',
        role: 'همکار ارشد — سازه‌های چوبی و اجرا',
        projectTitle: 'ویلای چوبی لواسان',
        projectSlug: 'lavasan-timber-pavilion',
        image: '/images/team/navid-mansouri.jpg',
      },
      {
        id: 't4',
        index: '۰۴',
        quote:
          'پروژه‌های شهری و سرمایه‌گذاری نیازمند خوانش هم‌زمانِ ضوابط، بافت محله و بازده اقتصادی هستند؛ ما همراهی با کارفرما و سرمایه‌گذار را بر پایه داده‌های روشن و طراحی ماندگار بنا می‌کنیم.',
        author: 'مینا توکلی',
        role: 'معمار ارشد طراحی شهری',
        projectTitle: 'مجتمع مسکونی فرشته',
        projectSlug: 'fereshteh-biophilic-terraces',
        image: '/images/team/mina-tavakoli.jpg',
      },
    ],
  },
  sectionDrawing: {
    index: '۱۰ / مقطع معماری',
    title: 'تکتونیکِ سایه و تهویه طبیعی',
    subtitle:
      'برشِ طولیِ نمونه که نحوه تعامل پیش‌آمدگی بام، جرم حرارتی دیوارها و کوران طبیعی حیاط مرکزی را نشان می‌دهد.',
    sheetCode: 'SECTION A–A · SHEET 04',
    scaleLabel: 'SCALE 1:100',
    callouts: [
      { code: 'A1', label: 'پیش‌آمدگی سایه‌بان بام', value: '3.40 m' },
      { code: 'A2', label: 'دیوار جرم حرارتی', value: '520 mm' },
      { code: 'A3', label: 'زاویه تابش تابستان / زمستان', value: '76° / 31°' },
      { code: 'A4', label: 'تراز حیاط خنک‌کننده', value: '-1.80 m' },
    ],
  },
  journal: {
    index: '۱۱ / یادداشت‌هایی بر فضا',
    title: 'مجله معماری رسمان',
    subtitle:
      'جستارهایی درباره معماری اقلیمی، مصالح بومی، تکتونیک شهری و سکوتِ فضا.',
    viewAllCta: 'مشاهده همه مقالات',
    readSuffix: 'دقیقه مطالعه',
  },
  faq: {
    index: '۱۲ / پرسش‌های متداول',
    title: 'سوالات متداول',
    subtitle: 'پاسخ روشن به رایج‌ترین پرسش‌های کارفرمایان، مالکان و سرمایه‌گذاران.',
    items: [
      {
        id: 'faq-1',
        question: 'فرآیند شروع یک پروژه جدید با استودیو رسمان چگونه است؟',
        answer:
          'از طریق پنل کاربری رسمان نقش خود (کارفرما، مالک ملک یا سرمایه‌گذار) را انتخاب کرده و پرسشنامه اولیه پروژه را تکمیل می‌کنید. ظرف ۴۸ ساعت کاری، جلسه ارزیابی اولیه و بررسی سایت با شما هماهنگ می‌شود.',
      },
      {
        id: 'faq-2',
        question: 'آیا رسمان علاوه بر طراحی، امکان‌سنجی و نظارت اجرا را هم بر عهده می‌گیرد؟',
        answer:
          'بله. خدمات ما شامل مطالعات امکان‌سنجی فنی و اقتصادی، طراحی معماری و داخلی، نقشه‌های اجرایی فاز دو، و نظارت عالیه یا مدیریت پیمان تا تحویل کامل پروژه است.',
      },
      {
        id: 'faq-3',
        question: 'حداقل متراژ یا نوع پروژه‌هایی که استودیو می‌پذیرد چیست؟',
        answer:
          'معیار اصلی ما کیفیت فضایی، جدیت کارفرما و ظرفیتِ اقلیمی پروژه است؛ از خانه‌های مسکونی و بازسازی‌های شاخص گرفته تا مجتمع‌های شهری، اقامتگاه‌های بوم‌گردی و فضاهای فرهنگی.',
      },
      {
        id: 'faq-4',
        question: 'آیا خارج از تهران و یا خارج از ایران نیز پروژه قبول می‌کنید؟',
        answer:
          'بله. استودیو رسمان میان تهران و زوریخ فعالیت می‌کند و در شهرهای مختلف ایران (شیراز، یزد، کاشان، اصفهان، شمال کشور) و پروژه‌های بین‌المللی تجربه مستقیم طراحی و نظارت دارد.',
      },
      {
        id: 'faq-5',
        question: 'چگونه پیشرفت پروژه و مدارک تحویلی را پیگیری کنم؟',
        answer:
          'پس از ثبت‌نام در پنل کاربری رسمان، به تایم‌لاین ۶ مرحله‌ای پرونده، وضعیت هر خدمت فنی، فایل‌های تحویلی قابل دانلود، تور مجازی ۳۶۰ درجه و سیستم رزرو جلسه دسترسی دائمی دارید.',
      },
      {
        id: 'faq-6',
        question: 'اگر زمین دارم و به دنبال سرمایه‌گذار یا مشارکت در ساخت هستم چه کنم؟',
        answer:
          'در پنل کاربری با نقش «مالک ملک» ثبت‌نام کنید تا پس از کارشناسی فنی و تکمیل پرونده حقوقی، پیشنهادهای مشارکت یا سرمایه‌گذاریِ تاییدشده مستقیماً در داشبورد شما ارائه شود.',
      },
    ],
  },
  closing: {
    eyebrow: 'آغاز یک گفت‌وگوی معماری',
    title: 'بیایید فضا را معنادار کنیم.',
    subtitle:
      'زمین، ایده یا سرمایه خود را در پنل کاربری رسمان ثبت کنید یا برای جلسه آشنایی با استودیو در تماس باشید.',
    startProjectCta: 'ورود به پنل و شروع پروژه',
    contactCta: 'تماس با استودیو',
    newsletterLabel: 'عضویت در فصل‌نامه و یادداشت‌های معماری',
    newsletterPlaceholder: 'نشانی ایمیل شما…',
    newsletterSubmit: 'عضویت',
    newsletterSuccess: 'نشانی شما با موفقیت در خبرنامه رسمان ثبت شد.',
    studioLabel: 'استودیوها',
    studioLocations: 'تهران · زوریخ',
    emailHeading: 'پست الکترونیک',
    emailLabel: 'studio@rasman.arch',
    backToTop: 'بازگشت به بالا',
    copyright: '© ۱۴۰۵ استودیو معماری رسمان. تمامی حقوق محفوظ است.',
    linksToggleLabel: 'لینک‌های سایت',
  },
};

const HOME_EN: HomeDictionary = {
  hero: {
    title: 'Architecture aligned with climate, context, and urban future',
    subtitlePrefix: 'Crafting enduring spaces where ',
    subtitleNature: 'nature',
    subtitleConnector: ' and ',
    subtitleUrban: 'urbanism',
    subtitleSuffix: ' converge',
    imageAlt: 'Rasman architectural landscape and mountain nature sketch',
  },
  manifesto: {
    index: '02 / Studio Manifesto',
    part1: 'We do not design buildings to shout; we shape architecture',
    part2: 'to hold silence, honor raw local earth, and measure the slow arc of daylight',
    part3: 'at human scale across arid and alpine terrains.',
    inlineImage1Alt: 'Morning daylight washing over rammed earth walls in Yazd',
    inlineImage2Alt: 'Shaded central courtyard architecture in Kashan',
    footnote:
      'Before drawing a single structural line, every Rasman commission reads prevailing wind, solar altitude, urban fabric, and economic feasibility.',
    ctaLabel: 'What we do',
  },
  work: {
    index: '03 / Selected Work',
    title: 'Selected Projects',
    subtitle:
      'A curated index of courtyard houses, cultural pavilions, and urban residences shaped by Rasman Studio.',
    viewAllCta: 'Explore full archive',
    hoverHint: 'Hover any row to preview the commission',
  },
  story: {
    index: '04 / Philosophy',
    eyebrow: 'Three movements of spatial making',
    chapters: [
      {
        index: '01',
        label: 'The Idea',
        title: 'Reading the land before form',
        body: 'Every project begins by listening to topography, wind corridors, neighborhood memory, and how people inhabit stillness—so form emerges from context rather than spectacle.',
        image: '/images/projects/cloister-hero.jpg',
        imageAlt: 'Shaded architectural cloister and courtyard threshold',
      },
      {
        index: '02',
        label: 'The Experience',
        title: 'Light, thermal mass, and restraint',
        body: 'Space is felt not through ornament, but through calibrated apertures, deep shadow reveals, and calm transitions from civic thresholds into private rooms.',
        image: '/images/projects/lavasan-hero.jpg',
        imageAlt: 'Lavasan mountain timber retreat bathed in afternoon light',
      },
      {
        index: '03',
        label: 'The Outcome',
        title: 'Buildings that mature with time',
        body: 'Limestone, engineered timber, compacted earth, and breathable lime plasters allow our buildings to gather dignity and patina across decades.',
        image: '/images/projects/fereshteh-hero.jpg',
        imageAlt: 'Fereshteh urban residential facade crafted in natural stone',
      },
    ],
  },
  expertise: {
    index: '05 / Expertise',
    title: 'Studio Disciplines',
    subtitle:
      'Integrated architectural authorship from earliest site feasibility to refined on-site construction.',
    items: [
      {
        id: 'architecture',
        index: '01',
        title: 'Architecture',
        description:
          'Residential, cultural, and urban architecture rooted in passive environmental performance and quiet tectonic precision.',
        image: '/images/projects/yazd-detail-1.jpg',
        imageAlt: 'Rammed earth wall detail and aperture by Rasman Studio',
        services: [
          'Concept design & architectural planning',
          'Technical execution drawings & detailing',
          'Construction supervision & craft quality control',
        ],
      },
      {
        id: 'interior',
        index: '02',
        title: 'Interior Design',
        description:
          'Serene interior worlds built with continuous natural surfaces, acoustic calm, and integrated joinery.',
        image: '/images/projects/laleh-hero.jpg',
        imageAlt: 'Minimal daylight interior crafted in natural mineral plaster',
        services: [
          'Spatial choreography & acoustic design',
          'Natural material palettes & bespoke millwork',
          'Architectural daylight & evening lighting design',
        ],
      },
      {
        id: 'strategy',
        index: '03',
        title: 'Spatial Strategy',
        description:
          'Zoning intelligence, economic feasibility, and development advisory tailored for landowners and investors.',
        image: '/images/projects/arcade-hero.jpg',
        imageAlt: 'Urban pedestrian arcade and spatial planning study',
        services: [
          'Technical, zoning & economic site feasibility',
          'Program optimization & asset value strategy',
          'Joint-venture structuring & investment advisory',
        ],
      },
    ],
  },
  interlude: {
    lines: ['BUILT FOR LIGHT.', 'SHAPED BY SILENCE.', 'MADE TO LAST.'],
    tokens: [
      { text: 'BUILT' },
      { text: 'FOR' },
      { text: 'LIGHT.', accent: true },
      { text: 'SHAPED' },
      { text: 'BY' },
      { text: 'SILENCE.', accent: true },
      { text: 'MADE' },
      { text: 'TO' },
      { text: 'LAST.', accent: true },
    ],
    description:
      'Architecture endures when it breathes with its climate, the quiet arc of daylight, and the daily rituals of those who inhabit it—gathering warmth, clarity, and patina across decades.',
  },
  daylight: {
    index: '06 / Daylight Study',
    title: 'A day in one room',
    subtitle:
      'Drag the hour control to observe how shifting solar altitude and shadow depth transform a single courtyard room from dawn to dusk.',
    sliderLabel: 'Adjust hour of day for daylight simulation',
    startHourLabel: '06:00 Dawn',
    endHourLabel: '21:00 Night',
    roomAlt: 'Shiraz courtyard living room under interactive daylight study',
    hourCaptions: {
      6: 'Blue dawn. Faint horizontal light grazes the limestone threshold and reveals the stillness of the courtyard.',
      7: 'Early sunrise. First warm bands settle across the stone floor while shadows stretch long and soft.',
      8: 'Crisp morning. Lime plaster grain and timber joinery read with their sharpest tactile clarity.',
      9: 'Morning equilibrium. The living volume fills with diffused indirect daylight without glare.',
      10: 'Rising east sun. Deep loggia overhangs begin shielding the glazing from direct thermal gain.',
      11: 'Late morning. Geometric slices of shadow and light trace the structural rhythm across the floor.',
      12: 'Solar zenith. The cantilevered roof protects the cool interior core from harsh midday radiation.',
      13: 'Midday hush. Soft upward bounce from the shallow reflecting pool evens illumination across the ceiling.',
      14: 'Early afternoon. Oblique western light begins warming the textured masonry walls.',
      15: 'Amber afternoon. Diagonal shadows deepen spatial layering across thresholds and niches.',
      16: 'Golden hour. Low sunlight cuts horizontally across deep piers, accentuating architectural mass.',
      17: 'Pre-dusk. Color temperature softens into ochre warmth as indoor and outdoor boundaries blur.',
      18: 'Blue hour twilight. Deep indigo sky in the courtyard dialogues with the first warm interior wash.',
      19: 'Evening calm. Focused warm architectural lighting takes over, anchoring the room in intimacy.',
      20: 'Quiet night. Controlled illumination highlights living surfaces while preserving the dark sky above.',
      21: 'Late stillness. The pavilion breathes like a quiet lantern set softly into its landscape.',
    },
  },
  process: {
    index: '07 / Process',
    title: 'Five movements to build',
    subtitle:
      'A disciplined, transparent workflow tracked live inside the Rasman client workspace.',
    steps: [
      {
        index: '01',
        title: 'Listen',
        summary: 'Aligning ambitions, budget, site documents, and direct climatic field observation.',
      },
      {
        index: '02',
        title: 'Interpret',
        summary: 'Zoning analysis, economic feasibility, solar studies, and spatial programming.',
      },
      {
        index: '03',
        title: 'Shape',
        summary: 'Massing studies, key plans, physical craft models, and 3D daylight simulations.',
      },
      {
        index: '04',
        title: 'Refine',
        summary: 'Execution drawings, tectonic joinery details, material schedules, and cost control.',
      },
      {
        index: '05',
        title: 'Inhabit',
        summary: 'Site supervision through completion and long-term stewardship of the built work.',
      },
    ],
  },
  team: {
    index: '08 / Leadership & Awards',
    title: 'Studio Leadership',
    subtitle:
      'Architects, material researchers, and structural specialists guiding each commission from sketch to stone.',
    fullTeamCta: 'Meet the full studio',
  },
  awards: {
    title: 'Awards & Recognition',
    subtitle: 'International and regional recognition across sustainable and urban architecture.',
    winnersLabel: 'Winners',
    shortlistedLabel: 'Shortlisted',
    winnerTag: 'Winner',
    shortlistedTag: 'Shortlisted',
    items: [
      {
        year: '2026',
        title: 'Middle East Sustainable Architecture Prize',
        category: 'Climate Residential',
        result: 'winner',
        projectSlug: 'shiraz-passive-courtyard',
        projectTitle: 'Shiraz Courtyard House',
        previewImage: '/images/projects/shiraz-courtyard-hero.jpg',
      },
      {
        year: '2025',
        title: 'International Earth & Timber Tectonics Award',
        category: 'Cultural Pavilion',
        result: 'winner',
        projectSlug: 'yazd-desert-pavilion',
        projectTitle: 'Yazd Rammed Earth Pavilion',
        previewImage: '/images/projects/yazd-hero.jpg',
      },
      {
        year: '2025',
        title: 'Iranian Architect of the Year Award',
        category: 'Alpine Residence',
        result: 'shortlisted',
        projectSlug: 'lavasan-timber-pavilion',
        projectTitle: 'Lavasan Timber Retreat',
        previewImage: '/images/projects/lavasan-hero.jpg',
      },
      {
        year: '2024',
        title: 'World Architecture Festival (WAF)',
        category: 'Historic Fabric Renewal',
        result: 'shortlisted',
        projectSlug: 'kashan-rammed-earth',
        projectTitle: 'Kashan Sunken Courtyard',
        previewImage: '/images/projects/kashan-hero.jpg',
      },
    ],
  },
  testimonials: {
    index: '09 / Client Voices',
    title: 'Who leads the journey beside you?',
    titleLines: ['Who leads', 'the journey', 'beside you?'],
    subtitle:
      'From initial site appraisal to final craft, our senior directors guide every step beside you.',
    prevAria: 'Previous leader',
    nextAria: 'Next leader',
    viewProjectCta: 'View project',
    items: [
      {
        id: 't1',
        index: '01',
        quote:
          'Every Rasman commission begins with a candid conversation about climate, daily ritual, and the land’s true capacity—so the finished building earns calm and lasting value across decades.',
        author: 'Dariush Rasman',
        role: 'Founder & Principal Architect',
        projectTitle: 'Shiraz Courtyard House',
        projectSlug: 'shiraz-passive-courtyard',
        image: '/images/team/dariush-rasman.jpg',
      },
      {
        id: 't2',
        index: '02',
        quote:
          'Testing local earth, mineral plasters, and daylight behavior early makes the architecture tangible long before construction begins, eliminating guesswork on site.',
        author: 'Sara Farahmand',
        role: 'Partner & Materials Lead',
        projectTitle: 'Yazd Rammed Earth Pavilion',
        projectSlug: 'yazd-desert-pavilion',
        image: '/images/team/sara-farahmand.jpg',
      },
      {
        id: 't3',
        index: '03',
        quote:
          'Tight alignment between structure, joinery detailing, and budget keeps construction calm and predictable—every drawing is followed line by line through handover.',
        author: 'Navid Mansouri',
        role: 'Senior Associate — Timber & Structure',
        projectTitle: 'Lavasan Timber Retreat',
        projectSlug: 'lavasan-timber-pavilion',
        image: '/images/team/navid-mansouri.jpg',
      },
      {
        id: 't4',
        index: '04',
        quote:
          'Urban developments require reading zoning intelligence, neighborhood character, and long-term yield together—we anchor every partnership in clarity and architectural longevity.',
        author: 'Mina Tavakoli',
        role: 'Lead Urban Architect',
        projectTitle: 'Fereshteh Urban Residence',
        projectSlug: 'fereshteh-biophilic-terraces',
        image: '/images/team/mina-tavakoli.jpg',
      },
    ],
  },
  sectionDrawing: {
    index: '10 / Section Study',
    title: 'Tectonics of shade & passive airflow',
    subtitle:
      'Longitudinal architectural section illustrating roof cantilever geometry, thermal masonry mass, and sunken courtyard stack ventilation.',
    sheetCode: 'SECTION A–A · SHEET 04',
    scaleLabel: 'SCALE 1:100',
    callouts: [
      { code: 'A1', label: 'Roof shade cantilever', value: '3.40 m' },
      { code: 'A2', label: 'Thermal mass wall', value: '520 mm' },
      { code: 'A3', label: 'Summer / winter solar angle', value: '76° / 31°' },
      { code: 'A4', label: 'Sunken courtyard datum', value: '-1.80 m' },
    ],
  },
  journal: {
    index: '11 / Notes on Space',
    title: 'From the Rasman Magazine',
    subtitle:
      'Essays on passive climate architecture, vernacular craft, urban tectonics, and spatial stillness.',
    viewAllCta: 'Read all essays',
    readSuffix: 'min read',
  },
  faq: {
    index: '12 / Questions',
    title: 'Frequently Asked Questions',
    subtitle:
      'Clear answers for prospective clients, landowners, and real-estate investors.',
    items: [
      {
        id: 'faq-1',
        question: 'How do I initiate a new commission with Rasman Studio?',
        answer:
          'Select your role (Client, Landowner, or Investor) inside the Rasman User Panel and complete the brief. Within 48 business hours our lead team schedules an initial site and feasibility conversation.',
      },
      {
        id: 'faq-2',
        question: 'Does Rasman handle feasibility and site supervision beyond design?',
        answer:
          'Yes. Our practice spans technical and economic feasibility, architecture and interior design, Phase 2 execution documentation, and full on-site architectural supervision.',
      },
      {
        id: 'faq-3',
        question: 'What scale or typology of projects does the studio take on?',
        answer:
          'We evaluate commissions by spatial potential and climatic ambition—from private courtyard residences and adaptive renovations to urban mixed-use buildings, hospitality retreats, and cultural pavilions.',
      },
      {
        id: 'faq-4',
        question: 'Do you work outside Tehran and internationally?',
        answer:
          'Yes. Operating between Tehran and Zurich, Rasman designs and supervises commissions across Iran (Shiraz, Yazd, Kashan, Isfahan, northern foothills) as well as international sites.',
      },
      {
        id: 'faq-5',
        question: 'How can I track drawings, milestones, and deliverables during the project?',
        answer:
          'Every client receives dedicated access to the Rasman User Panel featuring a 6-stage dossier timeline, per-service technical logs, downloadable drawings, a 360° virtual tour, and meeting booking.',
      },
      {
        id: 'faq-6',
        question: 'I own land and am looking for an investor or joint-venture structure. Can Rasman help?',
        answer:
          'Register under the Landowner role in the User Panel. After technical appraisal and Stage-2 legal dossier completion, verified joint-venture and investment proposals are presented directly in your workspace.',
      },
    ],
  },
  closing: {
    eyebrow: 'Start a Spatial Conversation',
    title: 'Let’s make space matter.',
    subtitle:
      'Register your site, brief, or capital inside the Rasman Panel—or reach out directly to our Tehran and Zurich studios.',
    startProjectCta: 'Enter Panel & Start Project',
    contactCta: 'Contact Studio',
    newsletterLabel: 'Quarterly notes on architecture & craft',
    newsletterPlaceholder: 'Your email address…',
    newsletterSubmit: 'Subscribe',
    newsletterSuccess: 'Thank you—you are subscribed to Rasman notes.',
    studioLabel: 'Studios',
    studioLocations: 'Tehran · Zurich',
    emailHeading: 'Email',
    emailLabel: 'studio@rasman.arch',
    backToTop: 'Back to top',
    copyright: '© 2026 Rasman Architecture Studio. All rights reserved.',
    linksToggleLabel: 'Site Links',
  },
};

export function getHomeDictionary(locale: Locale): HomeDictionary {
  return locale === 'en' ? HOME_EN : HOME_FA;
}
