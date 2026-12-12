import type { Locale } from '@/lib/config/site';
import type {
  ClientBudgetId,
  ClientCollaborationId,
  ClientMilestoneId,
  ClientProjectStageId,
  ClientProjectTypeId,
  ClientPropertyStateId,
  ClientServiceId,
  ClientSiteStatusId,
  ClientStartTimeId,
  ContactMethodId,
  DeedTypeId,
  DesignerDegreeId,
  DesignerExperienceId,
  DesignerProjectCountId,
  DesignerSpecialtyId,
  DesignerTitleId,
  DesignerWorkStatusId,
  DocsStatusId,
  EntityType,
  InvestorActivityTypeId,
  InvestorCapitalRangeId,
  InvestorCapitalTypeId,
  InvestorExpDomainId,
  InvestorGeoScopeId,
  InvestorGoalId,
  InvestorHorizonId,
  InvestorRoleId,
  InvestorSectorId,
  InvestorServiceId,
  LandownerAccessId,
  LandownerCooperationId,
  LandownerCurrentStateId,
  LandownerGoalId,
  LandownerLandUseId,
  LandownerPropertyTypeId,
  LegalEntityTypeId,
  NegotiationId,
  OutsideCityId,
  OwnershipStatusId,
  PanelRoleId,
  PermitStatusId,
  ServiceTaskStatus,
  SoftwareId,
  SoftwareProficiencyDesigner,
  SoftwareProficiencyStudent,
  StudentDegreeId,
  StudentSkillNeedId,
  StudentSpecialtyInterestId,
  StudentVisitInterestId,
  StudentVisitLocationId,
  StudentVisitTopicId,
  UrbanTextureId,
  UtilityId,
  VirtualTourPhase,
  VisitAvailabilityId,
  VisitorInterestId,
  VisitorMotivationId,
  VisitorProfessionId,
  YesNoId,
} from '@/lib/panel/config/roles';
import type { ValidationErrorKey } from '@/lib/panel/schemas/panel-schemas';

export interface PanelDictionary {
  readonly common: {
    readonly requiredMark: string;
    readonly optionalTag: string;
    readonly back: string;
    readonly saveAndContinue: string;
    readonly completeAndEnter: string;
    readonly saveChanges: string;
    readonly savedDraft: string;
    readonly savingDraft: string;
    readonly stepOf: string;
    readonly selectedCount: string;
    readonly maxLimitPrefix: string;
    readonly verifiedBadge: string;
    readonly sqmUnit: string;
    readonly floorsUnit: string;
    readonly cancel: string;
    readonly close: string;
    readonly download: string;
    readonly viewDetails: string;
    readonly searchPlaceholder: string;
    readonly allFilter: string;
    readonly status: string;
    readonly selectPlaceholder: string;
    readonly states: {
      readonly loadingTitle: string;
      readonly loadingSubtitle: string;
      readonly emptyTitle: string;
      readonly emptySubtitle: string;
      readonly emptyCta: string;
      readonly partialBannerTitle: string;
      readonly partialBannerSubtitle: string;
      readonly partialResumeCta: string;
      readonly errorTitle: string;
      readonly errorSubtitle: string;
      readonly retryCta: string;
    };
  };
  readonly validation: Record<ValidationErrorKey, string>;
  readonly auth: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly phoneTab: string;
    readonly emailTab: string;
    readonly emailNotice: string;
    readonly phoneLabel: string;
    readonly phonePlaceholder: string;
    readonly emailLabel: string;
    readonly emailPlaceholder: string;
    readonly sendCodeCta: string;
    readonly otpTitle: string;
    readonly otpSubtitlePrefix: string;
    readonly otpHint: string;
    readonly verifyCta: string;
    readonly changeContact: string;
    readonly resendIn: string;
    readonly secondsSuffix: string;
    readonly resendCta: string;
    readonly demoHintTitle: string;
    readonly demoExistingBtn: string;
    readonly demoNewBtn: string;
    readonly backToSite: string;
  };
  readonly roleSelect: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly multiRoleNote: string;
    readonly stepCountSuffix: string;
    readonly startRoleCta: string;
    readonly continueDraftCta: string;
    readonly openDashboardCta: string;
    readonly completedBadge: string;
    readonly draftBadge: string;
    readonly backToDashboard: string;
    readonly roles: Record<
      PanelRoleId,
      {
        readonly title: string;
        readonly shortTitle: string;
        readonly description: string;
      }
    >;
  };
  readonly stepTitles: Record<PanelRoleId, readonly string[]>;
  readonly fields: {
    // Shared commercial & identity
    readonly entityType: string;
    readonly fullName: string;
    readonly phone: string;
    readonly email: string;
    readonly province: string;
    readonly city: string;
    readonly country: string;
    readonly district: string;
    readonly companyName: string;
    readonly legalEntityType: string;
    readonly nationalId: string;
    readonly representativeName: string;
    readonly activityDomain: string;
    readonly additionalNotes: string;
    readonly additionalNotesPlaceholder: string;
    readonly otherSpecifyPlaceholder: string;
    // Student
    readonly university: string;
    readonly major: string;
    readonly degree: string;
    readonly academicTerm: string;
    readonly softwares: string;
    readonly softwareProficiency: string;
    readonly skillNeeds: string;
    readonly visitInterest: string;
    readonly visitTopics: string;
    readonly visitLocations: string;
    readonly specialtyInterests: string;
    // Designer
    readonly professionalTitle: string;
    readonly fieldSpecialty: string;
    readonly experienceYears: string;
    readonly workStatus: string;
    readonly designerSpecialties: string;
    readonly portfolioUrl: string;
    readonly websiteUrl: string;
    readonly projectCount: string;
    // Visitor
    readonly visitorProfession: string;
    readonly studyField: string;
    readonly lastDegree: string;
    readonly visitorInterests: string;
    readonly visitorMotivations: string;
    // Client
    readonly projectTypes: string;
    readonly projectLocationHeading: string;
    readonly siteStatus: string;
    readonly landAreaSqm: string;
    readonly targetFloorAreaSqm: string;
    readonly targetFloors: string;
    readonly propertyState: string;
    readonly projectStage: string;
    readonly servicesNeeded: string;
    readonly startTimeline: string;
    readonly collaborationMode: string;
    readonly budgetRange: string;
    readonly hasPriorArchOrder: string;
    readonly hasCurrentTeam: string;
    readonly documentsStatus: string;
    // Investor
    readonly investorSectors: string;
    readonly locationSelected: string;
    readonly investorLocationHeading: string;
    readonly preferredGeoScopes: string;
    readonly urbanTexture: string;
    readonly investorActivityType: string;
    readonly investorDesiredRole: string;
    readonly capitalRange: string;
    readonly capitalType: string;
    readonly permitActionTaken: string;
    readonly tourismFacilityDecided: string;
    readonly primaryGoals: string;
    readonly timeHorizon: string;
    readonly hasInvestedBefore: string;
    readonly experienceDomains: string;
    readonly servicesFromRasman: string;
    readonly hasSpecificProject: string;
    readonly canPartnerOutsideCity: string;
    // Landowner
    readonly propertyType: string;
    readonly currentLandUse: string;
    readonly totalLandAreaSqm: string;
    readonly existingBuiltAreaSqm: string;
    readonly existingFloors: string;
    readonly currentState: string;
    readonly accessType: string;
    readonly landownerStep2Note: string;
    readonly registrationGoals: string;
    readonly cooperationTypes: string;
    readonly estimatedValue: string;
    readonly proposedSalePrice: string;
    readonly expectedRentAmount: string;
    readonly financialNegotiation: string;
    readonly ownershipStatus: string;
    readonly hasPriorOffers: string;
    readonly hasJointBuildExperience: string;
    readonly hasCurrentAdvisor: string;
    readonly siteVisitAvailable: string;
    readonly preferredContactMethod: string;
    readonly landownerStep3Note: string;
  };
  readonly options: {
    readonly entityTypes: Record<EntityType, string>;
    readonly yesNo: Record<YesNoId, string>;
    readonly docsStatus: Record<DocsStatusId, string>;
    readonly softwares: Record<SoftwareId, string>;
    readonly studentProficiency: Record<SoftwareProficiencyStudent, string>;
    readonly designerProficiency: Record<SoftwareProficiencyDesigner, string>;
    readonly studentDegrees: Record<StudentDegreeId, string>;
    readonly studentSkillNeeds: Record<StudentSkillNeedId, string>;
    readonly studentVisitInterests: Record<StudentVisitInterestId, string>;
    readonly studentVisitTopics: Record<StudentVisitTopicId, string>;
    readonly studentVisitLocations: Record<StudentVisitLocationId, string>;
    readonly studentSpecialtyInterests: Record<StudentSpecialtyInterestId, string>;
    readonly designerTitles: Record<DesignerTitleId, string>;
    readonly designerDegrees: Record<DesignerDegreeId, string>;
    readonly designerExperience: Record<DesignerExperienceId, string>;
    readonly designerWorkStatus: Record<DesignerWorkStatusId, string>;
    readonly legalEntityTypes: Record<LegalEntityTypeId, string>;
    readonly designerSpecialties: Record<DesignerSpecialtyId, string>;
    readonly designerProjectCounts: Record<DesignerProjectCountId, string>;
    readonly visitorProfessions: Record<VisitorProfessionId, string>;
    readonly visitorInterests: Record<VisitorInterestId, string>;
    readonly visitorMotivations: Record<VisitorMotivationId, string>;
    readonly clientProjectTypes: Record<ClientProjectTypeId, string>;
    readonly clientSiteStatuses: Record<ClientSiteStatusId, string>;
    readonly clientPropertyStates: Record<ClientPropertyStateId, string>;
    readonly clientProjectStages: Record<ClientProjectStageId, string>;
    readonly clientServices: Record<ClientServiceId, string>;
    readonly clientStartTimes: Record<ClientStartTimeId, string>;
    readonly clientCollaborations: Record<ClientCollaborationId, string>;
    readonly clientBudgets: Record<ClientBudgetId, string>;
    readonly investorSectors: Record<InvestorSectorId, string>;
    readonly investorGeoScopes: Record<InvestorGeoScopeId, string>;
    readonly urbanTextures: Record<UrbanTextureId, string>;
    readonly investorActivityTypes: Record<InvestorActivityTypeId, string>;
    readonly investorRoles: Record<InvestorRoleId, string>;
    readonly investorCapitalRanges: Record<InvestorCapitalRangeId, string>;
    readonly investorCapitalTypes: Record<InvestorCapitalTypeId, string>;
    readonly investorGoals: Record<InvestorGoalId, string>;
    readonly investorHorizons: Record<InvestorHorizonId, string>;
    readonly investorExpDomains: Record<InvestorExpDomainId, string>;
    readonly investorServices: Record<InvestorServiceId, string>;
    readonly outsideCity: Record<OutsideCityId, string>;
    readonly landownerPropertyTypes: Record<LandownerPropertyTypeId, string>;
    readonly landownerLandUses: Record<LandownerLandUseId, string>;
    readonly landownerCurrentStates: Record<LandownerCurrentStateId, string>;
    readonly landownerAccess: Record<LandownerAccessId, string>;
    readonly landownerGoals: Record<LandownerGoalId, string>;
    readonly landownerCooperations: Record<LandownerCooperationId, string>;
    readonly negotiations: Record<NegotiationId, string>;
    readonly ownershipStatuses: Record<OwnershipStatusId, string>;
    readonly visitAvailability: Record<VisitAvailabilityId, string>;
    readonly contactMethods: Record<ContactMethodId, string>;
    readonly deedTypes: Record<DeedTypeId, string>;
    readonly permitStatuses: Record<PermitStatusId, string>;
    readonly utilities: Record<UtilityId, string>;
  };
  readonly workspace: {
    readonly sidebarTitle: string;
    readonly activeRoleLabel: string;
    readonly switchRoleLabel: string;
    readonly addNewRoleCta: string;
    readonly notificationsTitle: string;
    readonly markAllRead: string;
    readonly noNotifications: string;
    readonly signOutCta: string;
    readonly editQuestionnaireCta: string;
    readonly nav: {
      readonly overview: string;
      readonly notifications: string;
      // Client
      readonly projects: string;
      readonly meetings: string;
      // Landowner
      readonly properties: string;
      readonly proposals: string;
      // Investor
      readonly profile: string;
      readonly opportunities: string;
      readonly feasibility: string;
      // Designer
      readonly skillsMatrix: string;
      readonly calls: string;
      // Student
      readonly learningPath: string;
      readonly scientificVisits: string;
      // Visitor
      readonly savedLibrary: string;
      readonly eventsCalendar: string;
      // Shared Account Info
      readonly accountInfo: string;
    };
    readonly accountInfo: {
      readonly title: string;
      readonly editTitle: string;
      readonly subtitle: string;
      readonly avatarHeading: string;
      readonly avatarHint: string;
      readonly uploadAvatarCta: string;
      readonly addAvatarCta: string;
      readonly changeAvatarCta: string;
      readonly removeAvatarCta: string;
      readonly identityHeading: string;
      readonly legalInfoHeading: string;
      readonly editCta: string;
      readonly savedToast: string;
      readonly noRoleData: string;
      readonly roleSwitcherAria: string;
      readonly noOtherRolesHint: string;
    };
    readonly client: {
      readonly projectsTitle: string;
      readonly projectsSubtitle: string;
      readonly registerProjectCta: string;
      readonly editProjectCta: string;
      readonly backToProjectsCta: string;
      readonly projectWizardStep1Title: string;
      readonly projectWizardStep2Title: string;
      readonly projectTitleLabel: string;
      readonly projectTitlePlaceholder: string;
      readonly projectCodeLabel: string;
      readonly projectProgressLabel: string;
      readonly projectSpecsHeading: string;
      readonly projectCreatedToast: string;
      readonly projectUpdatedToast: string;
      readonly projectStatuses: {
        readonly in_progress: string;
        readonly under_review: string;
        readonly approved: string;
      };
      readonly dossierTimelineTitle: string;
      readonly dossierTimelineSubtitle: string;
      readonly milestones: Record<ClientMilestoneId, string>;
      readonly technicalTimelineTitle: string;
      readonly technicalTimelineSubtitle: string;
      readonly taskStatuses: Record<ServiceTaskStatus, string>;
      readonly deliverablesTitle: string;
      readonly deliverablesSubtitle: string;
      readonly virtualTourTitle: string;
      readonly virtualTourSubtitle: string;
      readonly tourPhases: Record<VirtualTourPhase, string>;
      readonly tourInteractiveHint: string;
      readonly meetingsTitle: string;
      readonly meetingsSubtitle: string;
      readonly bookMeetingTitle: string;
      readonly modeLabel: string;
      readonly modeInPerson: string;
      readonly modeOnline: string;
      readonly dateLabel: string;
      readonly timeSlotLabel: string;
      readonly topicLabel: string;
      readonly topicPlaceholder: string;
      readonly bookMeetingCta: string;
      readonly requestMeetingCta: string;
      readonly meetingBookedToast: string;
      readonly upcomingMeetingsTitle: string;
      readonly cancelMeetingCta: string;
      readonly meetingStatuses: {
        readonly pending: string;
        readonly confirmed: string;
        readonly completed: string;
        readonly cancelled: string;
      };
    };
    readonly landowner: {
      readonly propertiesTitle: string;
      readonly propertiesSubtitle: string;
      readonly addPropertyCta: string;
      readonly backToPropertiesCta: string;
      readonly editPropertyCta: string;
      readonly propertyDetailTitle: string;
      readonly wizardStep1Title: string;
      readonly wizardStep2Title: string;
      readonly locationSpecsHeading: string;
      readonly legalSpecsHeading: string;
      readonly legalCompletedLabel: string;
      readonly legalPendingLabel: string;
      readonly propertySavedToast: string;
      readonly legalDossierTitle: string;
      readonly legalDossierSubtitle: string;
      readonly mapPickerTitle: string;
      readonly mapPickerHint: string;
      readonly exactAddressLabel: string;
      readonly postalCodeLabel: string;
      readonly deedTypeLabel: string;
      readonly permitStatusLabel: string;
      readonly mortgageLabel: string;
      readonly disputeLabel: string;
      readonly utilitiesLabel: string;
      readonly documentsHeading: string;
      readonly deedDocLabel: string;
      readonly cadastralDocLabel: string;
      readonly archPlanDocLabel: string;
      readonly uploadFileCta: string;
      readonly fileAttachedLabel: string;
      readonly saveLegalCta: string;
      readonly legalSavedNotice: string;
      readonly appraisalTitle: string;
      readonly siteVisitTitle: string;
      readonly proposalsTitle: string;
      readonly proposalsSubtitle: string;
      readonly acceptProposalCta: string;
      readonly negotiateProposalCta: string;
      readonly cancelNegotiationCta: string;
      readonly confirmProposalTitle: string;
      readonly confirmProposalMessage: string;
      readonly confirmProposalCta: string;
      readonly proposalAcceptedLabel: string;
      readonly proposalNegotiatingLabel: string;
    };
    readonly investor: {
      readonly profileTitle: string;
      readonly profileSubtitle: string;
      readonly editProfileCta: string;
      readonly goalCardEyebrow: string;
      readonly mandateCardEyebrow: string;
      readonly sectorsCardTitle: string;
      readonly servicesCardTitle: string;
      readonly opportunitiesTitle: string;
      readonly opportunitiesSubtitle: string;
      readonly expressInterestCta: string;
      readonly interestRecordedLabel: string;
      readonly feasibilityTitle: string;
      readonly feasibilitySubtitle: string;
      readonly meetingsHeading: string;
      readonly bookMeetingTitle: string;
      readonly upcomingSessionsTitle: string;
      readonly requestMeetingCta: string;
      readonly roiLabel: string;
      readonly capitalRequiredLabel: string;
      readonly horizonLabel: string;
      readonly areaLabel: string;
    };
    readonly designer: {
      readonly verificationTitle: string;
      readonly verificationStatusApproved: string;
      readonly verificationStatusPending: string;
      readonly matrixTitle: string;
      readonly matrixSubtitle: string;
      readonly editSkillsCta: string;
      readonly specialtiesHeading: string;
      readonly portfolioHeading: string;
      readonly portfolioSaveCta: string;
      readonly callsTitle: string;
      readonly callsSubtitle: string;
      readonly applyCallCta: string;
      readonly appliedLabel: string;
      readonly deadlineLabel: string;
      readonly feeLabel: string;
    };
    readonly student: {
      readonly pathTitle: string;
      readonly pathSubtitle: string;
      readonly editPathCta: string;
      readonly academicProfileHeading: string;
      readonly softwaresHeading: string;
      readonly interestsHeading: string;
      readonly visitsTitle: string;
      readonly visitsSubtitle: string;
      readonly registerVisitCta: string;
      readonly registeredLabel: string;
      readonly cancelRegistrationCta: string;
      readonly seatsLeftLabel: string;
    };
    readonly visitor: {
      readonly libraryTitle: string;
      readonly librarySubtitle: string;
      readonly removeSavedCta: string;
      readonly restoreSampleCta: string;
      readonly eventsTitle: string;
      readonly eventsSubtitle: string;
      readonly editInterestsCta: string;
      readonly profileSummaryHeading: string;
      readonly rsvpCta: string;
      readonly rsvpedLabel: string;
      readonly matchedInterestsLabel: string;
    };
  };
}

const FA_PANEL_DICTIONARY: PanelDictionary = {
  common: {
    requiredMark: '*',
    optionalTag: 'اختیاری',
    back: 'مرحله قبل',
    saveAndContinue: 'ذخیره و ادامه',
    completeAndEnter: 'تکمیل و ورود به پنل',
    saveChanges: 'ذخیره تغییرات',
    savedDraft: 'پیش‌نویس ذخیره شد',
    savingDraft: 'در حال ذخیره پیش‌نویس…',
    stepOf: 'مرحله',
    selectedCount: 'انتخاب شده',
    maxLimitPrefix: 'حداکثر',
    verifiedBadge: 'تایید پیامکی',
    sqmUnit: 'متر مربع',
    floorsUnit: 'طبقه',
    cancel: 'انصراف',
    close: 'بستن',
    download: 'دانلود فایل',
    viewDetails: 'مشاهده جزئیات',
    searchPlaceholder: 'جستجو…',
    allFilter: 'همه',
    status: 'وضعیت',
    selectPlaceholder: 'انتخاب کنید…',
    states: {
      loadingTitle: 'در حال آماده‌سازی اطلاعات',
      loadingSubtitle: 'لطفاً چند لحظه صبر کنید…',
      emptyTitle: 'موردی برای نمایش وجود ندارد',
      emptySubtitle: 'هنوز داده‌ای در این بخش ثبت یا انتخاب نشده است.',
      emptyCta: 'ایجاد اولین مورد',
      partialBannerTitle: 'پرسشنامه ناتمام موجود است',
      partialBannerSubtitle:
        'پیش‌نویس ذخیره‌شده برای یکی از نقش‌های شما تکمیل نشده است.',
      partialResumeCta: 'تکمیل پرسشنامه',
      errorTitle: 'خطا در اعتبارسنجی یا بارگذاری',
      errorSubtitle: 'لطفاً فیلدهای مشخص‌شده را بررسی و مجدداً تلاش کنید.',
      retryCta: 'تلاش مجدد',
    },
  },
  validation: {
    required: 'تکمیل این فیلد الزامی است.',
    invalidPhone: 'شماره موبایل معتبر وارد کنید (حداقل ۱۰ رقم).',
    invalidEmail: 'نشانی ایمیل معتبر نیست.',
    invalidOtp: 'کد تایید ۵ رقمی معتبر وارد کنید (کد نمونه: 11111).',
    invalidUrl: 'نشانی اینترنتی معتبر وارد کنید.',
    invalidNumber: 'مقدار عددی معتبر وارد کنید.',
    selectAtLeastOne: 'حداقل یک گزینه را انتخاب کنید.',
    maxFiveInterests: 'حداکثر ۵ حوزه علاقه‌مندی قابل انتخاب است.',
    proficiencyRequired: 'سطح تسلط برای هر نرم‌افزار انتخاب‌شده الزامی است.',
    invalidNationalId: 'شناسه ملی معتبر وارد کنید (حداقل ۸ رقم).',
    invalidPostalCode: 'کدپستی ۱۰ رقمی معتبر وارد کنید.',
  },
  auth: {
    eyebrow: 'احراز هویت یکپارچه رسمان',
    title: 'ورود و ثبت‌نام پنل کاربری',
    subtitle:
      'با یک حساب کاربری واحد می‌توانید به تمامی نقش‌های خود در رسمان دسترسی داشته باشید.',
    phoneTab: 'ورود با موبایل',
    emailTab: 'ورود با ایمیل',
    emailNotice: 'گزینه ورود با ایمیل برای نقش‌های غیرتجاری (دانشجو، طراح، بازدیدکننده) در دسترس است.',
    phoneLabel: 'شماره موبایل',
    phonePlaceholder: '0912 345 6789',
    emailLabel: 'نشانی ایمیل',
    emailPlaceholder: 'name@studio.com',
    sendCodeCta: 'ارسال کد تایید',
    otpTitle: 'تایید کد ارسال‌شده',
    otpSubtitlePrefix: 'کد ۵ رقمی ارسال‌شده به',
    otpHint: 'کد نمونه برای ورود آزمایشی: 11111',
    verifyCta: 'تایید و ادامه',
    changeContact: 'تغییر شماره یا ایمیل',
    resendIn: 'ارسال مجدد تا',
    secondsSuffix: 'ثانیه',
    resendCta: 'ارسال مجدد کد',
    demoHintTitle: 'ورود سریع آزمایشی',
    demoExistingBtn: 'کاربر قدیم',
    demoNewBtn: 'کاربر جدید',
    backToSite: 'بازگشت به سایت',
  },
  roleSelect: {
    eyebrow: 'انتخاب مسیر همکاری',
    title: 'نقش خود را در رسمان انتخاب کنید',
    subtitle:
      'پرسشنامه و داشبورد اختصاصی بر اساس نقش انتخابی شما آماده می‌شود.',
    multiRoleNote:
      'با یک حساب کاربری واحد، در آینده می‌توانید هر تعداد نقش دیگر را از داخل پنل به حساب خود اضافه کنید.',
    stepCountSuffix: 'مرحله',
    startRoleCta: 'شروع پرسشنامه',
    continueDraftCta: 'ادامه پیش‌نویس',
    openDashboardCta: 'ورود به داشبورد',
    completedBadge: 'تکمیل‌شده',
    draftBadge: 'پیش‌نویس',
    backToDashboard: 'بازگشت به داشبورد',
    roles: {
      client: {
        title: 'سفارش‌دهنده پروژه',
        shortTitle: 'سفارش‌دهنده',
        description: 'ثبت سفارش طراحی، بازسازی، نظارت و اجرا',
      },
      landowner: {
        title: 'مالک زمین / ملک',
        shortTitle: 'مالک ملک',
        description: 'ثبت ملک برای مشارکت در ساخت، فروش یا امکان‌سنجی',
      },
      investor: {
        title: 'سرمایه‌گذار',
        shortTitle: 'سرمایه‌گذار',
        description: 'مشارکت مالی و اجرایی در پروژه‌های معماری و گردشگری',
      },
      designer: {
        title: 'طراح و متخصص',
        shortTitle: 'طراح',
        description: 'همکاری تخصصی در پروژه‌ها و شبکه طراحان رسمان',
      },
      student: {
        title: 'دانشجو',
        shortTitle: 'دانشجو',
        description: 'مشارکت در بازدیدهای علمی، کارگاه‌ها و ارتقای مهارت',
      },
      visitor: {
        title: 'بازدیدکننده',
        shortTitle: 'بازدیدکننده',
        description: 'دنبال‌کردن آثار، رویدادها، پادکست‌ها و پژوهش‌ها',
      },
    },
  },
  stepTitles: {
    student: ['اطلاعات تحصیلی و نرم‌افزاری', 'نیازها، علایق و بازدید'],
    designer: ['اطلاعات هویتی و حرفه‌ای', 'توانمندی، تخصص و سوابق'],
    visitor: ['اطلاعات عمومی و علایق'],
    client: ['اطلاعات هویتی', 'اطلاعات پروژه', 'خدمات، شرایط و بودجه'],
    investor: [
      'اطلاعات هویتی',
      'حوزه، موقعیت و نوع مشارکت',
      'سرمایه، اهداف و خدمات',
    ],
    landowner: [
      'اطلاعات هویتی',
      'مشخصات ملک',
      'اهداف، همکاری و اطلاعات مالی',
    ],
  },
  fields: {
    entityType: 'نوع شخصیت',
    fullName: 'نام و نام خانوادگی',
    phone: 'شماره موبایل',
    email: 'ایمیل',
    province: 'استان',
    city: 'شهر',
    country: 'کشور',
    district: 'منطقه / محله',
    companyName: 'نام رسمی شرکت',
    legalEntityType: 'نوع شخصیت حقوقی',
    nationalId: 'شناسه ملی',
    representativeName: 'نام نماینده',
    activityDomain: 'حوزه فعالیت',
    additionalNotes: 'توضیحات تکمیلی',
    additionalNotesPlaceholder:
      'هر نکته، محدودیت یا اولویت مهم دیگری را اینجا بنویسید…',
    otherSpecifyPlaceholder: 'توضیح گزینه «سایر»…',
    university: 'نام دانشگاه یا مؤسسه آموزش عالی',
    major: 'رشته تحصیلی',
    degree: 'مقطع تحصیلی',
    academicTerm: 'ترم یا سال تحصیلی',
    softwares: 'نرم‌افزارهای تخصصی مورد تسلط',
    softwareProficiency: 'سطح تسلط به هر نرم‌افزار انتخاب‌شده',
    skillNeeds: 'حوزه‌های موردنیاز برای ارتقای مهارت',
    visitInterest: 'تمایل به مشارکت در بازدیدهای علمی',
    visitTopics: 'حوزه‌های مورد علاقه برای بازدید',
    visitLocations: 'مکان‌های ترجیحی برای بازدید',
    specialtyInterests: 'علایق تخصصی',
    professionalTitle: 'عنوان حرفه‌ای',
    fieldSpecialty: 'رشته و زمینه تخصصی',
    experienceYears: 'سابقه فعالیت حرفه‌ای',
    workStatus: 'وضعیت فعالیت',
    designerSpecialties: 'زمینه‌های تخصصی فعالیت',
    portfolioUrl: 'لینک پورتفولیو',
    websiteUrl: 'لینک وب‌سایت یا پروفایل حرفه‌ای',
    projectCount: 'تعداد پروژه‌های طراحی‌شده یا اجراشده',
    visitorProfession: 'زمینه فعالیت یا حرفه',
    studyField: 'رشته تحصیلی',
    lastDegree: 'آخرین مدرک تحصیلی',
    visitorInterests: 'حوزه‌های موردعلاقه در معماری',
    visitorMotivations: 'انگیزه مراجعه به سایت',
    projectTypes: 'نوع پروژه موردنظر',
    projectLocationHeading: 'موقعیت جغرافیایی پروژه',
    siteStatus: 'وضعیت محل اجرا',
    landAreaSqm: 'مساحت زمین (متر مربع)',
    targetFloorAreaSqm: 'مساحت زیربنای موردنظر (متر مربع)',
    targetFloors: 'تعداد طبقات موردنظر',
    propertyState: 'وضعیت فعلی ملک',
    projectStage: 'مرحله فعلی پروژه',
    servicesNeeded: 'خدمات موردنیاز',
    startTimeline: 'زمان شروع پروژه',
    collaborationMode: 'نحوه ترجیحی همکاری',
    budgetRange: 'بازه تقریبی بودجه',
    hasPriorArchOrder: 'سابقه سفارش پروژه معماری',
    hasCurrentTeam: 'همکاری فعلی با معمار / مشاور / پیمانکار',
    documentsStatus: 'مستندات در اختیار (سند، نقشه، تصاویر)',
    investorSectors: 'حوزه‌های مورد علاقه برای سرمایه‌گذاری',
    locationSelected: 'محل پروژه جانمایی شده است؟',
    investorLocationHeading: 'موقعیت جغرافیایی موردنظر',
    preferredGeoScopes: 'محدوده جغرافیایی ترجیحی',
    urbanTexture: 'بافت محل پروژه',
    investorActivityType: 'نوع فعالیت سرمایه‌گذاری',
    investorDesiredRole: 'نقش موردنظر در پروژه',
    capitalRange: 'بازه سرمایه قابل تخصیص',
    capitalType: 'نوع سرمایه',
    permitActionTaken: 'اقدام برای مجوز یا تعیین تکلیف مالکیت انجام شده؟',
    tourismFacilityDecided: 'تصمیم درباره نوع تأسیسات گردشگری گرفته شده؟',
    primaryGoals: 'هدف اصلی سرمایه‌گذاری',
    timeHorizon: 'افق زمانی',
    hasInvestedBefore: 'سابقه سرمایه‌گذاری در پروژه‌های معماری',
    experienceDomains: 'زمینه‌های تجربه',
    servicesFromRasman: 'خدمات موردنظر از رسمان',
    hasSpecificProject: 'پروژه مشخصی مدنظر دارید؟',
    canPartnerOutsideCity: 'امکان مشارکت خارج از شهر محل سکونت',
    propertyType: 'نوع ملک',
    currentLandUse: 'کاربری فعلی',
    totalLandAreaSqm: 'مساحت کل زمین یا ملک (متر مربع)',
    existingBuiltAreaSqm: 'مساحت زیربنای موجود (متر مربع)',
    existingFloors: 'تعداد طبقات',
    currentState: 'وضعیت فعلی',
    accessType: 'دسترسی ملک',
    landownerStep2Note:
      'نشانی دقیق، کدپستی و موقعیت روی نقشه در مرحله بعد (پس از احراز هویت در پنل کاربری) دریافت می‌شود.',
    registrationGoals: 'هدف از ثبت ملک',
    cooperationTypes: 'نوع همکاری موردنظر',
    estimatedValue: 'ارزش تقریبی ملک (در صورت اطلاع)',
    proposedSalePrice: 'قیمت پیشنهادی فروش (در صورت تمایل به فروش)',
    expectedRentAmount: 'مبلغ اجاره مورد انتظار (در صورت تمایل به اجاره)',
    financialNegotiation: 'امکان مذاکره مالی',
    ownershipStatus: 'وضعیت مالکیت',
    hasPriorOffers: 'سابقه دریافت پیشنهاد خرید / مشارکت',
    hasJointBuildExperience: 'سابقه مشارکت در ساخت',
    hasCurrentAdvisor: 'همکاری فعلی با مشاور / معمار / سرمایه‌گذار',
    siteVisitAvailable: 'امکان بازدید حضوری',
    preferredContactMethod: 'روش ترجیحی ارتباط',
    landownerStep3Note:
      'اطلاعات حقوقی (نوع سند، وضعیت مجوز، رهن، پرونده‌های حقوقی، انشعابات) و مستندات (تصویر سند، نقشه‌های ثبتی، نقشه معماری) در مرحله دوم و پس از احراز هویت در پنل دریافت می‌شوند.',
  },
  options: {
    entityTypes: {
      individual: 'حقیقی',
      legal: 'حقوقی',
    },
    yesNo: {
      yes: 'بله',
      no: 'خیر',
    },
    docsStatus: {
      yes: 'بله',
      no: 'خیر',
      preparing: 'در حال تهیه',
    },
    softwares: {
      autocad: 'AutoCAD',
      revit: 'Revit',
      rhino: 'Rhino',
      grasshopper: 'Grasshopper',
      sketchup: 'SketchUp',
      '3dsmax': '3ds Max',
      vray: 'V-Ray',
      lumion: 'Lumion',
      enscape: 'Enscape',
      photoshop: 'Photoshop',
      illustrator: 'Illustrator',
      archicad: 'ArchiCAD',
      other: 'سایر',
    },
    studentProficiency: {
      beginner: 'مقدماتی',
      intermediate: 'متوسط',
      advanced: 'پیشرفته',
    },
    designerProficiency: {
      beginner: 'مقدماتی',
      intermediate: 'متوسط',
      advanced: 'پیشرفته',
      professional: 'حرفه‌ای',
    },
    studentDegrees: {
      associate: 'کاردانی',
      bachelor: 'کارشناسی',
      master: 'کارشناسی ارشد',
      phd: 'دکتری',
    },
    studentSkillNeeds: {
      designSoftware: 'نرم‌افزارهای طراحی',
      bim: 'BIM',
      architecturalDesign: 'طراحی معماری',
      parametricDesign: 'طراحی پارامتریک',
      aiInArchitecture: 'هوش مصنوعی در معماری',
      sustainableArchitecture: 'معماری پایدار',
      historyTheory: 'تاریخ و مبانی نظری',
      emergingTech: 'فناوری‌های نوین',
      presentationDocs: 'ارائه و مستندسازی',
      researchWriting: 'پژوهش و نگارش علمی',
      other: 'سایر',
    },
    studentVisitInterests: {
      veryInterested: 'بسیار علاقه‌مندم',
      ifRelevant: 'در صورت تناسب',
      notInterested: 'علاقه‌مند نیستم',
    },
    studentVisitTopics: {
      historicBuildings: 'بناهای تاریخی',
      contemporaryProjects: 'پروژه‌های معاصر',
      constructionSites: 'کارگاه‌های ساختمانی',
      factories: 'کارخانه‌ها',
      researchCenters: 'مراکز تحقیقاتی',
      exhibitions: 'نمایشگاه‌ها',
      sustainableArchitecture: 'معماری پایدار',
    },
    studentVisitLocations: {
      homeCity: 'شهر محل سکونت',
      otherProvinceCities: 'سایر شهرهای استان',
      otherProvinces: 'سایر استان‌ها',
      historicRegions: 'مناطق تاریخی',
      naturalRegions: 'مناطق طبیعی',
      abroad: 'کشورهای خارجی',
      noRestriction: 'محدودیتی ندارم',
    },
    studentSpecialtyInterests: {
      archTech: 'معماری و فناوری',
      sustainableArch: 'معماری پایدار',
      interiorArch: 'معماری داخلی',
      landscapeArch: 'معماری منظر',
      urbanArch: 'معماری شهری',
      historicArch: 'معماری تاریخی',
      theoryPhilosophy: 'نظریه و فلسفه',
      artificialIntelligence: 'هوش مصنوعی',
      parametricDesign: 'طراحی پارامتریک',
    },
    designerTitles: {
      architect: 'معمار',
      architecturalDesigner: 'طراح معماری',
      interiorDesigner: 'طراح داخلی',
      landscapeDesigner: 'طراح منظر',
      urbanDesigner: 'طراح شهری',
      industrialDesigner: 'طراح صنعتی',
      other: 'سایر',
    },
    designerDegrees: {
      associate: 'کاردانی',
      bachelor: 'کارشناسی',
      master: 'کارشناسی ارشد',
      phd: 'دکتری',
      other: 'سایر',
    },
    designerExperience: {
      under2: 'کمتر از ۲ سال',
      '2to5': '۲ تا ۵ سال',
      '5to10': '۵ تا ۱۰ سال',
      over10: 'بیش از ۱۰ سال',
    },
    designerWorkStatus: {
      freelancer: 'فریلنسر',
      employed: 'شاغل در شرکت',
      studioOwner: 'صاحب دفتر',
      researcherLecturer: 'پژوهشگر / مدرس',
      other: 'سایر',
    },
    legalEntityTypes: {
      private: 'خصوصی',
      privateJointStock: 'سهامی خاص',
      llc: 'با مسئولیت محدود',
      nonCommercial: 'غیرتجاری',
      engineeringOffice: 'دفتر مهندسی',
      other: 'سایر',
    },
    designerSpecialties: {
      architecturalDesign: 'طراحی معماری',
      interiorDesign: 'طراحی داخلی',
      landscapeDesign: 'طراحی منظر',
      urbanDesign: 'طراحی شهری',
      residential: 'مسکونی',
      commercialOffice: 'تجاری و اداری',
      culturalPublic: 'فرهنگی و عمومی',
      sustainableDesign: 'طراحی پایدار',
      parametricDesign: 'طراحی پارامتریک',
      adaptiveReuse: 'بازآفرینی بناهای تاریخی',
      emergingTech: 'فناوری‌های نوین',
      other: 'سایر',
    },
    designerProjectCounts: {
      under5: 'کمتر از ۵',
      '5to10': '۵ تا ۱۰',
      '10to20': '۱۰ تا ۲۰',
      over20: 'بیش از ۲۰',
    },
    visitorProfessions: {
      schoolStudent: 'دانش‌آموز',
      universityStudent: 'دانشجو',
      employee: 'کارمند',
      businessOwner: 'صاحب کسب‌وکار',
      researcher: 'پژوهشگر',
      artDesignPractitioner: 'فعال هنر و طراحی',
      architectureEnthusiast: 'علاقه‌مند به معماری',
      other: 'سایر',
    },
    visitorInterests: {
      historicArch: 'معماری تاریخی',
      contemporaryArch: 'معماری معاصر',
      iranianIslamicArch: 'معماری ایرانی و اسلامی',
      interiorArch: 'معماری داخلی',
      landscapeArch: 'معماری منظر',
      urbanArch: 'معماری شهری',
      sustainableArch: 'معماری پایدار',
      smartArch: 'معماری هوشمند',
      conceptualArch: 'معماری مفهومی',
      philosophyTheory: 'فلسفه و نظریه',
      visualArts: 'هنرهای تجسمی',
      modelMaking: 'طراحی و ساخت ماکت',
      other: 'سایر',
    },
    visitorMotivations: {
      expandKnowledge: 'افزایش دانش',
      exploreWorks: 'آشنایی با آثار',
      browseDesignIdeas: 'مشاهده ایده‌های طراحی',
      learnHistory: 'آشنایی با تاریخ معماری',
      inspiration: 'الهام‌گیری',
      exploreTechnology: 'آشنایی با فناوری',
      newsEvents: 'اخبار و رویدادها',
      meetSpecialists: 'آشنایی با متخصصان',
      personalResearch: 'پژوهش شخصی',
      curiosity: 'کنجکاوی',
      other: 'سایر',
    },
    clientProjectTypes: {
      residential: 'مسکونی',
      villa: 'ویلایی',
      commercial: 'تجاری',
      office: 'اداری',
      culturalEducational: 'فرهنگی و آموزشی',
      healthcare: 'درمانی',
      industrial: 'صنعتی',
      tourismHospitality: 'گردشگری و اقامتی',
      sports: 'ورزشی',
      mixedUse: 'چندمنظوره',
      renovation: 'بازسازی',
      interiorDesign: 'طراحی داخلی',
      landscapeDesign: 'طراحی منظر',
      other: 'سایر',
    },
    clientSiteStatuses: {
      landowner: 'مالک زمین',
      purchasing: 'در حال خرید',
      partnershipIntent: 'قصد مشارکت',
      companyOwned: 'زمین در اختیار شرکت',
      undecided: 'هنوز مشخص نشده',
      other: 'سایر',
    },
    clientPropertyStates: {
      vacantLand: 'زمین خالی',
      existingBuilding: 'ساختمان موجود',
      underConstruction: 'در حال ساخت',
      needsRenovation: 'نیازمند بازسازی',
      other: 'سایر',
    },
    clientProjectStages: {
      ideation: 'ایده‌پردازی',
      initialStudies: 'مطالعات اولیه',
      designerSelection: 'انتخاب طراح',
      architecturalDesign: 'طراحی معماری',
      permitting: 'اخذ مجوز',
      executionPrep: 'آماده‌سازی اجرا',
      execution: 'اجرا',
      renovation: 'بازسازی',
      undecided: 'هنوز تصمیم قطعی نشده',
    },
    clientServices: {
      feasibilityStudies: 'مطالعات امکان‌سنجی',
      initialProgramming: 'مطالعات اولیه و برنامه‌ریزی',
      architecturalDesign: 'طراحی معماری',
      interiorDesign: 'طراحی داخلی',
      landscapeDesign: 'طراحی منظر',
      structuralDesign: 'طراحی سازه',
      mepDesign: 'طراحی تأسیسات',
      visualization3d: 'طراحی سه‌بعدی',
      constructionDrawings: 'نقشه‌های اجرایی',
      supervision: 'نظارت',
      projectManagement: 'مدیریت پروژه',
      fullExecution: 'اجرای کامل',
      renovation: 'بازسازی',
      consultation: 'مشاوره',
      other: 'سایر',
    },
    clientStartTimes: {
      asap: 'اسرع وقت',
      '3months': '۳ ماه آینده',
      '6months': '۶ ماه آینده',
      '1year': 'یک سال آینده',
      over1year: 'بیش از یک سال',
      uncertain: 'مشخص نیست',
    },
    clientCollaborations: {
      directContract: 'قرارداد مستقیم',
      companyContract: 'قرارداد با شرکت',
      jointVenture: 'همکاری مشارکتی',
      turnkey: 'واگذاری کامل',
      consultation: 'مشاوره',
      undecided: 'هنوز تصمیم نگرفته‌ام',
    },
    clientBudgets: {
      upTo100b: 'تا ۱۰۰ میلیارد تومان',
      '100to350b': '۱۰۰ تا ۳۵۰ میلیارد تومان',
      over350b: 'بیش از ۳۵۰ میلیارد تومان',
      noEstimate: 'برآوردی ندارم',
      preferNotDisclose: 'ترجیح می‌دهم اعلام نکنم',
    },
    investorSectors: {
      residential: 'مسکونی',
      villaLuxury: 'ویلایی و لوکس',
      commercialOffice: 'تجاری و اداری',
      tourismHospitality: 'گردشگری و اقامتی',
      culturalLeisure: 'فرهنگی و تفریحی',
      industrial: 'صنعتی',
      mixedUse: 'چندمنظوره',
      renovationRevitalization: 'بازسازی و احیا',
      sustainableArch: 'معماری پایدار',
      techSmart: 'فناوری‌محور و هوشمند',
      realEstateDevelopment: 'توسعه املاک',
      landAcquisition: 'خرید و توسعه زمین',
      other: 'سایر',
    },
    investorGeoScopes: {
      homeCity: 'شهر محل سکونت',
      otherCities: 'سایر شهرها',
      tourismZones: 'مناطق گردشگری',
      urbanGrowthZones: 'مناطق توسعه شهری',
      international: 'بین‌المللی',
      noRestriction: 'محدودیتی ندارم',
    },
    urbanTextures: {
      urban: 'شهری',
      rural: 'روستایی',
      outsideBoundary: 'خارج از بافت',
    },
    investorActivityTypes: {
      independent: 'مستقل',
      joint: 'مشارکتی',
      withLandowner: 'مشارکت با مالک',
      withDeveloper: 'مشارکت با سازنده',
      withArchStudio: 'مشارکت با شرکت معماری',
      viaCompany: 'از طریق شرکت',
      other: 'سایر',
    },
    investorRoles: {
      capitalProvider: 'تأمین‌کننده سرمایه',
      landownerProvider: 'مالک / تأمین‌کننده زمین',
      financialPartner: 'شریک مالی',
      executiveFinancialPartner: 'شریک اجرایی و مالی',
      investorOperator: 'سرمایه‌گذار و بهره‌بردار',
      other: 'سایر',
    },
    investorCapitalRanges: {
      upTo100b: 'تا ۱۰۰ میلیارد تومان',
      '100to350b': '۱۰۰ تا ۳۵۰ میلیارد تومان',
      over350b: 'بیش از ۳۵۰ میلیارد تومان',
      preferNotDisclose: 'ترجیح می‌دهم اعلام نکنم',
    },
    investorCapitalTypes: {
      cash: 'نقدی',
      landProperty: 'زمین / ملک',
      nonCashAsset: 'دارایی غیرنقدی',
      hybrid: 'ترکیبی',
    },
    investorGoals: {
      financialReturn: 'بازدهی مالی',
      valueAppreciation: 'توسعه و افزایش ارزش',
      archParticipation: 'مشارکت در پروژه‌های معماری',
      operatingIncome: 'درآمد از بهره‌برداری',
      commercialExpansion: 'توسعه فعالیت‌های تجاری',
      innovativeProjects: 'پروژه‌های نوآورانه',
      culturalSupport: 'حمایت از پروژه‌های فرهنگی',
      longTermInvestment: 'سرمایه‌گذاری بلندمدت',
      other: 'سایر',
    },
    investorHorizons: {
      shortUnder1y: 'کوتاه‌مدت (کمتر از ۱ سال)',
      medium1to3y: 'میان‌مدت (۱ تا ۳ سال)',
      long3to5y: 'بلندمدت (۳ تا ۵ سال)',
      longOver5y: 'بلندمدت (بیش از ۵ سال)',
      uncertain: 'مشخص نیست',
    },
    investorExpDomains: {
      residential: 'مسکونی',
      commercialOffice: 'تجاری و اداری',
      tourism: 'گردشگری',
      industrial: 'صنعتی',
      renovation: 'بازسازی',
      other: 'سایر',
    },
    investorServices: {
      techFeasibility: 'مشاوره فنی و امکان‌سنجی',
      conceptSiteAnalysis: 'طراحی مفهومی و تحلیل سایت',
      readyProjectsIntro: 'معرفی پروژه‌های آماده',
      opportunityDiscovery: 'شناسایی فرصت‌های سرمایه‌گذاری',
      fundingProjectsIntro: 'معرفی پروژه‌های نیازمند تأمین مالی',
      connectLandowners: 'ارتباط با مالکان',
      connectClients: 'ارتباط با سفارش‌دهندگان',
      connectArchitects: 'ارتباط با معماران',
      connectContractors: 'ارتباط با پیمانکاران',
      economicFeasibility: 'مطالعات امکان‌سنجی اقتصادی',
      evaluationReports: 'گزارش‌های ارزیابی',
      executionSupervision: 'نظارت و همراهی در اجرا',
      technicalHandover: 'تحویل فنی و راه‌اندازی',
      other: 'سایر',
    },
    outsideCity: {
      yes: 'بله',
      no: 'خیر',
      conditional: 'در صورت فراهم بودن شرایط',
    },
    landownerPropertyTypes: {
      vacantLand: 'زمین خالی',
      landWithBuilding: 'زمین دارای بنا',
      residentialProperty: 'ملک مسکونی',
      commercialProperty: 'ملک تجاری',
      officeProperty: 'ملک اداری',
      industrialProperty: 'ملک صنعتی',
      agriculturalProperty: 'ملک کشاورزی',
      mixedUse: 'کاربری مختلط',
      other: 'سایر',
    },
    landownerLandUses: {
      residential: 'مسکونی',
      commercial: 'تجاری',
      office: 'اداری',
      industrial: 'صنعتی',
      agricultural: 'کشاورزی',
      service: 'خدماتی',
      tourism: 'گردشگری',
      mixedUse: 'مختلط',
      none: 'فاقد کاربری',
      other: 'سایر',
    },
    landownerCurrentStates: {
      barrenLand: 'زمین بایر',
      hasBuilding: 'دارای ساختمان',
      usableBuilding: 'ساختمان قابل استفاده',
      needsRenovation: 'نیازمند بازسازی',
      unfinished: 'نیمه‌کاره',
      other: 'سایر',
    },
    landownerAccess: {
      mainStreet: 'خیابان اصلی',
      secondaryStreet: 'خیابان فرعی',
      alley: 'کوچه',
      culDeSac: 'بن‌بست',
      multiAccess: 'دسترسی از چند معبر',
      other: 'سایر',
    },
    landownerGoals: {
      sale: 'فروش',
      rent: 'اجاره',
      jointConstruction: 'مشارکت در ساخت',
      investorPartnership: 'مشارکت با سرمایه‌گذار',
      executionHandover: 'واگذاری برای اجرا',
      independentDevelopment: 'توسعه و ساخت مستقل',
      renovationConversion: 'بازسازی یا تغییر کاربری',
      designProposals: 'دریافت پیشنهادهای طراحی',
      opportunityDiscovery: 'شناسایی فرصت‌ها',
      showcaseUndecided: 'معرفی ملک بدون تصمیم قطعی',
      other: 'سایر',
    },
    landownerCooperations: {
      outrightSale: 'فروش قطعی',
      lease: 'اجاره کوتاه / بلندمدت',
      jointConstruction: 'مشارکت در ساخت',
      investorPartnership: 'مشارکت با سرمایه‌گذار',
      developerPartnership: 'مشارکت با سازنده',
      shareTransfer: 'واگذاری در ازای سهم',
      operatingRights: 'واگذاری حق بهره‌برداری',
      variousProposals: 'دریافت پیشنهادهای مختلف',
      undecided: 'هنوز تصمیم نگرفته‌ام',
      other: 'سایر',
    },
    negotiations: {
      yes: 'بله',
      no: 'خیر',
      afterOffer: 'پس از دریافت پیشنهاد',
    },
    ownershipStatuses: {
      fullDeed: 'مالک شش‌دانگ',
      partialOwner: 'مالک بخشی',
      sharedDeed: 'مالک مشاع',
      representative: 'نماینده / وکیل',
      other: 'سایر',
    },
    visitAvailability: {
      yes: 'بله',
      no: 'خیر',
      byAppointment: 'با هماهنگی قبلی',
    },
    contactMethods: {
      phoneCall: 'تماس تلفنی',
      platformMessage: 'پیام در سامانه',
      email: 'ایمیل',
      inPersonMeeting: 'جلسه حضوری',
    },
    deedTypes: {
      singleLeaf: 'سند تک‌برگ شش‌دانگ',
      bookletDeed: 'سند دفترچه‌ای',
      endowment: 'اوقافی',
      contractual: 'قولنامه‌ای / عادی',
      municipal: 'واگذاری شهرداری / دولتی',
    },
    permitStatuses: {
      issued: 'جواز صادر شده',
      inProgress: 'در دست اقدام',
      notApplied: 'اقدام نشده',
      expired: 'نیازمند تمدید',
    },
    utilities: {
      water: 'آب',
      electricity: 'برق',
      gas: 'گاز',
      telecom: 'تلفن و فیبر',
      sewage: 'فاضلاب شهری',
    },
  },
  workspace: {
    sidebarTitle: 'فضای کاری رسمان',
    activeRoleLabel: 'نقش فعال',
    switchRoleLabel: 'تغییر نقش',
    addNewRoleCta: 'افزودن نقش جدید',
    notificationsTitle: 'اعلان‌ها',
    markAllRead: 'خواندن همه',
    noNotifications: 'اعلان خوانده‌نشده‌ای وجود ندارد.',
    signOutCta: 'خروج از حساب',
    editQuestionnaireCta: 'ویرایش پرسشنامه',
    nav: {
      overview: 'نمای کلی',
      notifications: 'اعلان‌ها',
      projects: 'پروژه‌ها',
      meetings: 'جلسات و مشاوره',
      properties: 'املاک و پرونده حقوقی',
      proposals: 'کارشناسی و پیشنهادها',
      profile: 'پروفایل سرمایه‌گذاری',
      opportunities: 'فرصت‌های سرمایه‌گذاری',
      feasibility: 'جلسات و مشاوره',
      skillsMatrix: 'مهارت‌ها',
      calls: 'فراخوان‌های همکاری',
      learningPath: 'مسیر ارتقای مهارت',
      scientificVisits: 'بازدیدهای علمی و کمپ‌ها',
      savedLibrary: 'کتابخانه شخصی',
      eventsCalendar: 'تقویم رویدادها',
      accountInfo: 'اطلاعات کاربری',
    },
    accountInfo: {
      title: 'اطلاعات کاربری و مشخصات ثبت‌نام',
      editTitle: 'ویرایش اطلاعات کاربری',
      subtitle:
        'مشاهده و ویرایش اطلاعات هویتی، تصویر پروفایل و اطلاعات حقوقی (در صورت ثبت)',
      avatarHeading: 'تصویر پروفایل',
      avatarHint: 'فرمت‌های JPG، PNG یا WebP تا حداکثر ۵ مگابایت',
      uploadAvatarCta: 'افزودن عکس پروفایل',
      addAvatarCta: 'افزودن',
      changeAvatarCta: 'تغییر عکس',
      removeAvatarCta: 'حذف عکس',
      identityHeading: 'اطلاعات هویتی و تماس',
      legalInfoHeading: 'اطلاعات حقوقی',
      editCta: 'ویرایش اطلاعات',
      savedToast: 'تغییرات اطلاعات کاربری با موفقیت ذخیره شد.',
      noRoleData: 'هنوز اطلاعاتی برای این نقش ثبت نشده است.',
      roleSwitcherAria: 'انتخاب یا افزودن نقش کاربری',
      noOtherRolesHint: 'نقش دیگری ثبت نکرده‌اید',
    },
    client: {
      projectsTitle: 'پروژه‌های معماری شما',
      projectsSubtitle:
        'ثبت پروژه جدید و پیگیری تایم‌لاین، مدارک تحویلی و تور مجازی ۳۶۰° هر پروژه',
      registerProjectCta: 'ثبت پروژه',
      editProjectCta: 'ویرایش پروژه',
      backToProjectsCta: 'بازگشت به لیست پروژه‌ها',
      projectWizardStep1Title: 'اطلاعات مکانی و مشخصات پروژه',
      projectWizardStep2Title: 'خدمات موردنیاز، بودجه و شرایط',
      projectTitleLabel: 'عنوان پروژه',
      projectTitlePlaceholder: 'مثلاً ویلای حیاط‌محور لواسان',
      projectCodeLabel: 'کد پرونده',
      projectProgressLabel: 'پیشرفت کل پرونده',
      projectSpecsHeading: 'مشخصات ثبت‌شده پروژه',
      projectCreatedToast: 'پروژه جدید شما با موفقیت ثبت شد و در حال بررسی فنی است.',
      projectUpdatedToast: 'تغییرات مشخصات پروژه با موفقیت ذخیره شد.',
      projectStatuses: {
        in_progress: 'در حال اجرا',
        under_review: 'در حال بررسی',
        approved: 'تایید نهایی',
      },
      dossierTimelineTitle: 'تایم‌لاین ۶ مرحله‌ای وضعیت پرونده',
      dossierTimelineSubtitle:
        'پیگیری شفاف پیشرفت پرونده از ثبت اولیه تا تثبیت قرارداد',
      milestones: {
        initialRegistration: 'ثبت اولیه',
        formReview: 'بررسی فرم',
        phoneCall: 'مکالمه تلفنی',
        meetingBooking: 'رزرو قرار حضوری',
        feasibilitySession: 'جلسه امکان‌سنجی',
        contractFinalized: 'تثبیت قرارداد',
      },
      technicalTimelineTitle: 'تایم‌لاین فنی به تفکیک خدمات انتخاب‌شده',
      technicalTimelineSubtitle:
        'وضعیت دقیق هر خدمت با تاریخ و ساعت آخرین به‌روزرسانی',
      taskStatuses: {
        pending: 'در انتظار',
        in_progress: 'در حال انجام',
        approved: 'تایید شده',
      },
      deliverablesTitle: 'مدارک و فایل‌های تحویلی پروژه',
      deliverablesSubtitle:
        'دسترسی مستقیم به نقشه‌های معماری، گزارش‌های فنی و فایل‌های سه‌بعدی',
      virtualTourTitle: 'تور مجازی ۳۶۰ درجه پروژه',
      virtualTourSubtitle:
        'مقایسه تعاملی وضعیت موجود سایت، طرح پیشنهادی و پیشرفت اجرا',
      tourPhases: {
        existing: 'وضع موجود',
        proposed: 'طرح پیشنهادی',
        execution: 'مرحله اجرا',
      },
      tourInteractiveHint: 'برای تغییر زاویه دید، اسلایدر چرخش افقی را حرکت دهید.',
      meetingsTitle: 'مدیریت و رزرو جلسات',
      meetingsSubtitle: 'هماهنگی جلسات حضوری در دفتر رسمان یا مشاوره آنلاین',
      bookMeetingTitle: 'رزرو جلسه جدید',
      modeLabel: 'نوع جلسه',
      modeInPerson: 'حضوری (دفتر رسمان)',
      modeOnline: 'آنلاین (تصویری)',
      dateLabel: 'تاریخ پیشنهادی',
      timeSlotLabel: 'بازه زمانی',
      topicLabel: 'موضوع جلسه',
      topicPlaceholder: 'مثلاً بررسی فاز اول معماری یا برآورد هزینه اجرا',
      bookMeetingCta: 'ثبت درخواست جلسه',
      requestMeetingCta: 'درخواست جلسه',
      meetingBookedToast: 'درخواست جلسه با موفقیت ثبت شد و در حال بررسی است.',
      upcomingMeetingsTitle: 'جلسات',
      cancelMeetingCta: 'لغو جلسه',
      meetingStatuses: {
        pending: 'در حال بررسی',
        confirmed: 'تایید شده',
        completed: 'انجام شده',
        cancelled: 'لغو شده',
      },
    },
    landowner: {
      propertiesTitle: 'املاک ثبت‌شده و پرونده‌های حقوقی',
      propertiesSubtitle:
        'مدیریت املاک، تکمیل پرونده حقوقی و مکانی و پیگیری کارشناسی فنی هر ملک',
      addPropertyCta: 'ثبت ملک جدید',
      backToPropertiesCta: 'بازگشت به لیست املاک',
      editPropertyCta: 'ویرایش اطلاعات ملک',
      propertyDetailTitle: 'پرونده کامل ملک',
      wizardStep1Title: 'مرحله اول: مشخصات فنی و موقعیت زمین',
      wizardStep2Title: 'مرحله دوم: پرونده حقوقی، نقشه و مدارک',
      locationSpecsHeading: 'مشخصات کالبدی و مکانی',
      legalSpecsHeading: 'وضعیت حقوقی، نقشه و انشعابات',
      legalCompletedLabel: 'پرونده حقوقی تکمیل شده',
      legalPendingLabel: 'نیازمند تکمیل حقوقی',
      propertySavedToast: 'اطلاعات ملک و پرونده حقوقی با موفقیت ذخیره شد.',
      legalDossierTitle: 'تکمیل پرونده حقوقی و مکانی (مرحله دوم)',
      legalDossierSubtitle:
        'تعیین مختصات دقیق روی نقشه، کدپستی، اطلاعات سند، انشعابات و بارگذاری مستندات',
      mapPickerTitle: 'تعیین موقعیت دقیق ملک روی نقشه',
      mapPickerHint: 'روی شبکه مختصات کلیک کنید تا پین ملک جابه‌جا شود.',
      exactAddressLabel: 'نشانی دقیق پستی',
      postalCodeLabel: 'کدپستی ۱۰ رقمی',
      deedTypeLabel: 'نوع سند مالکیت',
      permitStatusLabel: 'وضعیت جواز و مجوزها',
      mortgageLabel: 'آیا ملک در رهن یا بازداشت است؟',
      disputeLabel: 'آیا پرونده حقوقی یا معارض دارد؟',
      utilitiesLabel: 'انشعابات موجود',
      documentsHeading: 'بارگذاری مستندات حقوقی و فنی',
      deedDocLabel: 'تصویر سند مالکیت',
      cadastralDocLabel: 'نقشه‌های ثبتی / UTM',
      archPlanDocLabel: 'نقشه معماری (در صورت وجود)',
      uploadFileCta: 'انتخاب فایل',
      fileAttachedLabel: 'فایل پیوست شد',
      saveLegalCta: 'ثبت ملک و پرونده حقوقی',
      legalSavedNotice: 'اطلاعات حقوقی و مکانی با موفقیت ذخیره و برای کارشناسی ارسال شد.',
      appraisalTitle: 'وضعیت کارشناسی زمین',
      siteVisitTitle: 'زمان‌بندی بازدید حضوری کارشناسان',
      proposalsTitle: 'پیشنهادهای سرمایه‌گذاری و مشارکت دریافت‌شده',
      proposalsSubtitle: 'بررسی شرایط پیشنهادی و اعلام آمادگی برای مذاکره',
      acceptProposalCta: 'تایید اولیه',
      negotiateProposalCta: 'درخواست مذاکره',
      cancelNegotiationCta: 'لغو درخواست مذاکره',
      confirmProposalTitle: 'تایید نهایی موافقت اولیه',
      confirmProposalMessage:
        'پس از تایید اولیه، این پیشنهاد برای هماهنگی حقوقی و قرارداد به تیم رسمان ارجاع می‌شود و گزینه‌های تغییر لغو خواهند شد. آیا مطمئن هستید؟',
      confirmProposalCta: 'بله، تایید اولیه ثبت شود',
      proposalAcceptedLabel: 'تایید اولیه ثبت شد',
      proposalNegotiatingLabel: 'در حال مذاکره',
    },
    investor: {
      profileTitle: 'پروفایل و ترجیحات سرمایه‌گذاری',
      profileSubtitle: 'خلاصه اهداف سرمایه‌گذاری، بازه سرمایه، نقش و افق زمانی شما',
      editProfileCta: 'ویرایش ترجیحات',
      goalCardEyebrow: 'هدف سرمایه‌گذاری',
      mandateCardEyebrow: 'الگوی مالی و نقش',
      sectorsCardTitle: 'حوزه‌های هدف سرمایه‌گذاری',
      servicesCardTitle: 'خدمات انتخاب‌شده از رسمان',
      opportunitiesTitle: 'کارتابل فرصت‌های سرمایه‌گذاری کارشناسی‌شده',
      opportunitiesSubtitle:
        'پروژه‌های منتخب متناسب با ترجیحات و ظرفیت سرمایه‌گذاری شما',
      expressInterestCta: 'اعلام علاقه‌مندی و دریافت جزییات',
      interestRecordedLabel: 'در لیست بررسی شما ثبت شد',
      feasibilityTitle: 'جلسات و مشاوره',
      feasibilitySubtitle: 'هماهنگی جلسات حضوری در دفتر رسمان یا مشاوره آنلاین سرمایه‌گذاری',
      meetingsHeading: 'جلسات بررسی و مشاوره سرمایه‌گذاری',
      bookMeetingTitle: 'رزرو جلسه جدید',
      upcomingSessionsTitle: 'جلسات',
      requestMeetingCta: 'درخواست جلسه',
      roiLabel: 'بازده سالانه برآوردی',
      capitalRequiredLabel: 'سرمایه موردنیاز',
      horizonLabel: 'افق اجرا',
      areaLabel: 'زیربنا / مساحت',
    },
    designer: {
      verificationTitle: 'وضعیت تایید پروفایل حرفه‌ای',
      verificationStatusApproved: 'پروفایل تاییدشده در شبکه طراحان رسمان',
      verificationStatusPending: 'در انتظار بررسی پورتفولیو توسط تیم فنی رسمان',
      matrixTitle: 'ماتریس مهارت‌های نرم‌افزاری و تخصص‌ها',
      matrixSubtitle:
        'بر اساس اطلاعات ثبت‌شده در پرسشنامه حرفه‌ای شما',
      editSkillsCta: 'ویرایش مهارت‌ها',
      specialtiesHeading: 'زمینه‌های تخصصی فعالیت',
      portfolioHeading: 'لینک پورتفولیو و وب‌سایت',
      portfolioSaveCta: 'به‌روزرسانی لینک‌ها',
      callsTitle: 'فراخوان‌های همکاری و پروژه‌های برون‌سپاری‌شده',
      callsSubtitle: 'موقعیت‌های همکاری متناسب با تخصص‌های شما',
      applyCallCta: 'ارسال اعلام آمادگی',
      appliedLabel: 'درخواست همکاری ثبت شد',
      deadlineLabel: 'مهلت ارسال',
      feeLabel: 'بازه حق‌الزحمه',
    },
    student: {
      pathTitle: 'مسیرهای پیشنهادی ارتقای مهارت',
      pathSubtitle: 'برنامه‌های آموزشی پیشنهادی متناسب با علایق و نیازهای شما',
      editPathCta: 'ویرایش مسیر و مهارت‌ها',
      academicProfileHeading: 'اطلاعات تحصیلی و دانشگاهی',
      softwaresHeading: 'نرم‌افزارها و سطح تسلط',
      interestsHeading: 'علایق تخصصی و مهارت‌های انتخاب‌شده',
      visitsTitle: 'بازدیدهای علمی و کمپ‌های آموزشی پیش‌رو',
      visitsSubtitle: 'رویدادهای میدانی متناسب با شهر و حوزه‌های موردعلاقه شما',
      registerVisitCta: 'ثبت‌نام مستقیم',
      registeredLabel: 'ثبت‌نام شما انجام شد',
      cancelRegistrationCta: 'لغو ثبت‌نام',
      seatsLeftLabel: 'ظرفیت باقی‌مانده',
    },
    visitor: {
      libraryTitle: 'کتابخانه شخصی شما',
      librarySubtitle: 'پروژه‌ها، مقالات مجله و پادکست‌های ذخیره‌شده',
      removeSavedCta: 'حذف از کتابخانه',
      restoreSampleCta: 'بازیابی آیتم‌های پیشنهادی',
      eventsTitle: 'تقویم رویدادها و نمایشگاه‌های معماری',
      eventsSubtitle: 'مرتبط با ۵ حوزه علاقه‌مندی انتخاب‌شده شما',
      editInterestsCta: 'ویرایش علاقه‌مندی‌ها',
      profileSummaryHeading: 'اطلاعات عمومی و انگیزه',
      rsvpCta: 'ثبت یادآور حضور',
      rsvpedLabel: 'در تقویم شما ثبت شد',
      matchedInterestsLabel: 'علایق انتخاب‌شده شما',
    },
  },
};

const EN_PANEL_DICTIONARY: PanelDictionary = {
  common: {
    requiredMark: '*',
    optionalTag: 'Optional',
    back: 'Previous Step',
    saveAndContinue: 'Save & Continue',
    completeAndEnter: 'Complete & Open Panel',
    saveChanges: 'Save Changes',
    savedDraft: 'Draft auto-saved',
    savingDraft: 'Saving draft…',
    stepOf: 'Step',
    selectedCount: 'selected',
    maxLimitPrefix: 'Max',
    verifiedBadge: 'SMS Verified',
    sqmUnit: 'm²',
    floorsUnit: 'floors',
    cancel: 'Cancel',
    close: 'Close',
    download: 'Download',
    viewDetails: 'View Details',
    searchPlaceholder: 'Search…',
    allFilter: 'All',
    status: 'Status',
    selectPlaceholder: 'Select an option…',
    states: {
      loadingTitle: 'Preparing workspace',
      loadingSubtitle: 'Please wait a moment…',
      emptyTitle: 'Nothing here yet',
      emptySubtitle: 'No items have been added or matched in this section yet.',
      emptyCta: 'Add First Entry',
      partialBannerTitle: 'Incomplete questionnaire draft',
      partialBannerSubtitle:
        'You have an unfinished onboarding draft saved for another role.',
      partialResumeCta: 'Complete Questionnaire',
      errorTitle: 'Validation or loading issue',
      errorSubtitle: 'Please review the highlighted fields and try again.',
      retryCta: 'Try Again',
    },
  },
  validation: {
    required: 'This field is required.',
    invalidPhone: 'Enter a valid mobile number (at least 10 digits).',
    invalidEmail: 'Enter a valid email address.',
    invalidOtp: 'Enter a valid 5-digit verification code (demo: 11111).',
    invalidUrl: 'Enter a valid URL.',
    invalidNumber: 'Enter a valid numeric value.',
    selectAtLeastOne: 'Select at least one option.',
    maxFiveInterests: 'You can select up to 5 areas of interest.',
    proficiencyRequired: 'Select a proficiency level for every chosen software.',
    invalidNationalId: 'Enter a valid company National ID (at least 8 digits).',
    invalidPostalCode: 'Enter a valid 10-digit postal code.',
  },
  auth: {
    eyebrow: 'Rasman Unified Authentication',
    title: 'User Panel Sign In & Registration',
    subtitle:
      'Use a single unified account to access and switch between all your Rasman roles.',
    phoneTab: 'Mobile',
    emailTab: 'Email',
    emailNotice:
      'Email login is available for non-commercial roles (Student, Designer, Visitor).',
    phoneLabel: 'Mobile Number',
    phonePlaceholder: '+98 912 345 6789',
    emailLabel: 'Email Address',
    emailPlaceholder: 'name@studio.com',
    sendCodeCta: 'Send Verification Code',
    otpTitle: 'Enter Verification Code',
    otpSubtitlePrefix: 'Enter the 5-digit code sent to',
    otpHint: 'Demo verification code: 11111',
    verifyCta: 'Verify & Continue',
    changeContact: 'Change phone or email',
    resendIn: 'Resend in',
    secondsSuffix: 's',
    resendCta: 'Resend Code',
    demoHintTitle: 'Quick Demo Access',
    demoExistingBtn: 'Existing User',
    demoNewBtn: 'New User',
    backToSite: 'Back to Studio',
  },
  roleSelect: {
    eyebrow: 'Choose Your Path',
    title: 'Select Your Role at Rasman',
    subtitle:
      'Your questionnaire and dedicated workspace adapt directly to the role you choose.',
    multiRoleNote:
      'With one unified account, you can add additional roles anytime later from your workspace sidebar.',
    stepCountSuffix: 'steps',
    startRoleCta: 'Start Questionnaire',
    continueDraftCta: 'Resume Draft',
    openDashboardCta: 'Open Dashboard',
    completedBadge: 'Completed',
    draftBadge: 'Draft',
    backToDashboard: 'Back to Dashboard',
    roles: {
      client: {
        title: 'Project Client',
        shortTitle: 'Client',
        description:
          'Commission architectural design, renovation, supervision, and execution',
      },
      landowner: {
        title: 'Land / Property Owner',
        shortTitle: 'Landowner',
        description:
          'Register land for joint construction, sale, or architectural feasibility',
      },
      investor: {
        title: 'Investor',
        shortTitle: 'Investor',
        description:
          'Financial and executive participation in architecture & hospitality projects',
      },
      designer: {
        title: 'Designer & Specialist',
        shortTitle: 'Designer',
        description:
          'Collaborate on projects within the Rasman specialist network',
      },
      student: {
        title: 'Student',
        shortTitle: 'Student',
        description:
          'Join scientific site visits, workshops, and skill development tracks',
      },
      visitor: {
        title: 'Visitor',
        shortTitle: 'Visitor',
        description:
          'Follow architectural works, exhibitions, podcasts, and research',
      },
    },
  },
  stepTitles: {
    student: ['Academic & Software Profile', 'Needs, Visits & Interests'],
    designer: ['Identity & Professional Profile', 'Skills, Specialties & Track Record'],
    visitor: ['General Background & Interests'],
    client: ['Identity Details', 'Project Specifications', 'Services, Terms & Budget'],
    investor: [
      'Identity Details',
      'Sector, Location & Participation',
      'Capital, Goals & Services',
    ],
    landowner: [
      'Identity Details',
      'Property Specifications',
      'Goals, Cooperation & Financials',
    ],
  },
  fields: {
    entityType: 'Entity Type',
    fullName: 'Full Name',
    phone: 'Mobile Number',
    email: 'Email Address',
    province: 'Province / State',
    city: 'City',
    country: 'Country',
    district: 'District / Neighborhood',
    companyName: 'Official Company Name',
    legalEntityType: 'Legal Entity Classification',
    nationalId: 'Company National ID',
    representativeName: 'Authorized Representative Name',
    activityDomain: 'Field of Activity',
    additionalNotes: 'Additional Notes',
    additionalNotesPlaceholder:
      'Share any key constraints, goals, or context…',
    otherSpecifyPlaceholder: 'Specify other…',
    university: 'University or Higher Education Institution',
    major: 'Field of Study',
    degree: 'Academic Degree',
    academicTerm: 'Current Term or Academic Year',
    softwares: 'Specialized Software Proficiency',
    softwareProficiency: 'Proficiency Level per Selected Software',
    skillNeeds: 'Areas Needed for Skill Development',
    visitInterest: 'Interest in Scientific Site Visits',
    visitTopics: 'Preferred Site Visit Topics',
    visitLocations: 'Preferred Visit Locations',
    specialtyInterests: 'Specialized Interests',
    professionalTitle: 'Professional Title',
    fieldSpecialty: 'Discipline & Specialty Area',
    experienceYears: 'Professional Experience',
    workStatus: 'Current Work Status',
    designerSpecialties: 'Areas of Specialization',
    portfolioUrl: 'Portfolio URL',
    websiteUrl: 'Website or Professional Profile URL',
    projectCount: 'Number of Designed or Built Projects',
    visitorProfession: 'Occupation or Activity',
    studyField: 'Field of Study',
    lastDegree: 'Highest Academic Degree',
    visitorInterests: 'Areas of Interest in Architecture',
    visitorMotivations: 'Motivation for Visiting Rasman',
    projectTypes: 'Desired Project Type',
    projectLocationHeading: 'Project Geographic Location',
    siteStatus: 'Site Ownership / Availability Status',
    landAreaSqm: 'Land Area (m²)',
    targetFloorAreaSqm: 'Desired Built-Up Area (m²)',
    targetFloors: 'Desired Number of Floors',
    propertyState: 'Current Property Condition',
    projectStage: 'Current Project Stage',
    servicesNeeded: 'Required Services',
    startTimeline: 'Target Start Timeline',
    collaborationMode: 'Preferred Collaboration Model',
    budgetRange: 'Approximate Budget Range',
    hasPriorArchOrder: 'Prior experience commissioning an architectural project',
    hasCurrentTeam: 'Currently working with an architect / consultant / contractor',
    documentsStatus: 'Available Documentation (Deed, Drawings, Photos)',
    investorSectors: 'Target Investment Sectors',
    locationSelected: 'Has the project location been identified?',
    investorLocationHeading: 'Target Geographic Location',
    preferredGeoScopes: 'Preferred Geographic Scope',
    urbanTexture: 'Site Context / Fabric',
    investorActivityType: 'Investment Activity Type',
    investorDesiredRole: 'Desired Role in Project',
    capitalRange: 'Allocatable Capital Range',
    capitalType: 'Capital Type',
    permitActionTaken: 'Have permits or ownership clearance been initiated?',
    tourismFacilityDecided: 'Has the tourism facility type been decided?',
    primaryGoals: 'Primary Investment Objectives',
    timeHorizon: 'Investment Time Horizon',
    hasInvestedBefore: 'Prior investment experience in architecture projects',
    experienceDomains: 'Past Investment Domains',
    servicesFromRasman: 'Services Requested from Rasman',
    hasSpecificProject: 'Do you have a specific project in mind?',
    canPartnerOutsideCity: 'Open to partnering outside your city of residence',
    propertyType: 'Property Type',
    currentLandUse: 'Current Land Use / Zoning',
    totalLandAreaSqm: 'Total Land / Property Area (m²)',
    existingBuiltAreaSqm: 'Existing Built Area (m²)',
    existingFloors: 'Number of Existing Floors',
    currentState: 'Current Condition',
    accessType: 'Street / Site Access',
    landownerStep2Note:
      'Exact street address, postal code, and map coordinates are collected in Stage 2 inside your verified User Panel.',
    registrationGoals: 'Objective for Registering Property',
    cooperationTypes: 'Preferred Cooperation Model',
    estimatedValue: 'Estimated Property Value (if known)',
    proposedSalePrice: 'Proposed Sale Price (if selling)',
    expectedRentAmount: 'Expected Rent (if leasing)',
    financialNegotiation: 'Open to Financial Negotiation',
    ownershipStatus: 'Ownership Status',
    hasPriorOffers: 'Previously received purchase or partnership offers',
    hasJointBuildExperience: 'Prior joint-construction experience',
    hasCurrentAdvisor: 'Currently working with an advisor / architect / investor',
    siteVisitAvailable: 'In-Person Site Visit Availability',
    preferredContactMethod: 'Preferred Contact Method',
    landownerStep3Note:
      'Legal details (deed type, permits, mortgages, legal disputes, utilities) and documents (deed scan, cadastral maps, architectural plans) are collected in Stage 2 inside your User Panel.',
  },
  options: {
    entityTypes: {
      individual: 'Individual',
      legal: 'Legal Entity',
    },
    yesNo: {
      yes: 'Yes',
      no: 'No',
    },
    docsStatus: {
      yes: 'Yes',
      no: 'No',
      preparing: 'In Preparation',
    },
    softwares: {
      autocad: 'AutoCAD',
      revit: 'Revit',
      rhino: 'Rhino',
      grasshopper: 'Grasshopper',
      sketchup: 'SketchUp',
      '3dsmax': '3ds Max',
      vray: 'V-Ray',
      lumion: 'Lumion',
      enscape: 'Enscape',
      photoshop: 'Photoshop',
      illustrator: 'Illustrator',
      archicad: 'ArchiCAD',
      other: 'Other',
    },
    studentProficiency: {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    },
    designerProficiency: {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
      professional: 'Professional',
    },
    studentDegrees: {
      associate: 'Associate',
      bachelor: 'Bachelor',
      master: 'Master',
      phd: 'PhD',
    },
    studentSkillNeeds: {
      designSoftware: 'Design Software',
      bim: 'BIM',
      architecturalDesign: 'Architectural Design',
      parametricDesign: 'Parametric Design',
      aiInArchitecture: 'AI in Architecture',
      sustainableArchitecture: 'Sustainable Architecture',
      historyTheory: 'History & Theory',
      emergingTech: 'Emerging Technologies',
      presentationDocs: 'Presentation & Documentation',
      researchWriting: 'Research & Academic Writing',
      other: 'Other',
    },
    studentVisitInterests: {
      veryInterested: 'Very Interested',
      ifRelevant: 'If Relevant',
      notInterested: 'Not Interested',
    },
    studentVisitTopics: {
      historicBuildings: 'Historic Buildings',
      contemporaryProjects: 'Contemporary Projects',
      constructionSites: 'Construction Sites',
      factories: 'Material Factories',
      researchCenters: 'Research Centers',
      exhibitions: 'Exhibitions',
      sustainableArchitecture: 'Sustainable Architecture',
    },
    studentVisitLocations: {
      homeCity: 'City of Residence',
      otherProvinceCities: 'Other Cities in Province',
      otherProvinces: 'Other Provinces',
      historicRegions: 'Historic Regions',
      naturalRegions: 'Natural Regions',
      abroad: 'International',
      noRestriction: 'No Restriction',
    },
    studentSpecialtyInterests: {
      archTech: 'Architecture & Technology',
      sustainableArch: 'Sustainable Architecture',
      interiorArch: 'Interior Architecture',
      landscapeArch: 'Landscape Architecture',
      urbanArch: 'Urban Architecture',
      historicArch: 'Historic Architecture',
      theoryPhilosophy: 'Theory & Philosophy',
      artificialIntelligence: 'Artificial Intelligence',
      parametricDesign: 'Parametric Design',
    },
    designerTitles: {
      architect: 'Architect',
      architecturalDesigner: 'Architectural Designer',
      interiorDesigner: 'Interior Designer',
      landscapeDesigner: 'Landscape Designer',
      urbanDesigner: 'Urban Designer',
      industrialDesigner: 'Industrial Designer',
      other: 'Other',
    },
    designerDegrees: {
      associate: 'Associate',
      bachelor: 'Bachelor',
      master: 'Master',
      phd: 'PhD',
      other: 'Other',
    },
    designerExperience: {
      under2: 'Under 2 Years',
      '2to5': '2–5 Years',
      '5to10': '5–10 Years',
      over10: 'Over 10 Years',
    },
    designerWorkStatus: {
      freelancer: 'Freelancer',
      employed: 'Employed at Firm',
      studioOwner: 'Studio Principal',
      researcherLecturer: 'Researcher / Lecturer',
      other: 'Other',
    },
    legalEntityTypes: {
      private: 'Private',
      privateJointStock: 'Private Joint Stock',
      llc: 'Limited Liability (LLC)',
      nonCommercial: 'Non-Commercial',
      engineeringOffice: 'Engineering Office',
      other: 'Other',
    },
    designerSpecialties: {
      architecturalDesign: 'Architectural Design',
      interiorDesign: 'Interior Design',
      landscapeDesign: 'Landscape Design',
      urbanDesign: 'Urban Design',
      residential: 'Residential',
      commercialOffice: 'Commercial & Office',
      culturalPublic: 'Cultural & Public',
      sustainableDesign: 'Sustainable Design',
      parametricDesign: 'Parametric Design',
      adaptiveReuse: 'Heritage Adaptive Reuse',
      emergingTech: 'Emerging Technologies',
      other: 'Other',
    },
    designerProjectCounts: {
      under5: 'Under 5',
      '5to10': '5–10',
      '10to20': '10–20',
      over20: 'Over 20',
    },
    visitorProfessions: {
      schoolStudent: 'High School Student',
      universityStudent: 'University Student',
      employee: 'Employee',
      businessOwner: 'Business Owner',
      researcher: 'Researcher',
      artDesignPractitioner: 'Art & Design Practitioner',
      architectureEnthusiast: 'Architecture Enthusiast',
      other: 'Other',
    },
    visitorInterests: {
      historicArch: 'Historic Architecture',
      contemporaryArch: 'Contemporary Architecture',
      iranianIslamicArch: 'Iranian & Islamic Architecture',
      interiorArch: 'Interior Architecture',
      landscapeArch: 'Landscape Architecture',
      urbanArch: 'Urban Architecture',
      sustainableArch: 'Sustainable Architecture',
      smartArch: 'Smart Architecture',
      conceptualArch: 'Conceptual Architecture',
      philosophyTheory: 'Philosophy & Theory',
      visualArts: 'Visual Arts',
      modelMaking: 'Architectural Model Making',
      other: 'Other',
    },
    visitorMotivations: {
      expandKnowledge: 'Expand Knowledge',
      exploreWorks: 'Explore Built Works',
      browseDesignIdeas: 'Explore Design Ideas',
      learnHistory: 'Architectural History',
      inspiration: 'Inspiration',
      exploreTechnology: 'Building Technology',
      newsEvents: 'News & Events',
      meetSpecialists: 'Connect with Specialists',
      personalResearch: 'Personal Research',
      curiosity: 'Curiosity',
      other: 'Other',
    },
    clientProjectTypes: {
      residential: 'Residential',
      villa: 'Villa',
      commercial: 'Commercial',
      office: 'Office',
      culturalEducational: 'Cultural & Educational',
      healthcare: 'Healthcare',
      industrial: 'Industrial',
      tourismHospitality: 'Tourism & Hospitality',
      sports: 'Sports',
      mixedUse: 'Mixed-Use',
      renovation: 'Renovation',
      interiorDesign: 'Interior Design',
      landscapeDesign: 'Landscape Design',
      other: 'Other',
    },
    clientSiteStatuses: {
      landowner: 'Landowner',
      purchasing: 'In Acquisition',
      partnershipIntent: 'Seeking Partnership',
      companyOwned: 'Company-Owned Site',
      undecided: 'Not Decided Yet',
      other: 'Other',
    },
    clientPropertyStates: {
      vacantLand: 'Vacant Land',
      existingBuilding: 'Existing Building',
      underConstruction: 'Under Construction',
      needsRenovation: 'Needs Renovation',
      other: 'Other',
    },
    clientProjectStages: {
      ideation: 'Ideation',
      initialStudies: 'Initial Studies',
      designerSelection: 'Selecting Designer',
      architecturalDesign: 'Architectural Design',
      permitting: 'Permitting',
      executionPrep: 'Pre-Construction',
      execution: 'Construction',
      renovation: 'Renovation',
      undecided: 'Not Finalized Yet',
    },
    clientServices: {
      feasibilityStudies: 'Feasibility Studies',
      initialProgramming: 'Pre-Design & Programming',
      architecturalDesign: 'Architectural Design',
      interiorDesign: 'Interior Design',
      landscapeDesign: 'Landscape Design',
      structuralDesign: 'Structural Engineering',
      mepDesign: 'MEP Engineering',
      visualization3d: '3D Visualization',
      constructionDrawings: 'Construction Drawings',
      supervision: 'Site Supervision',
      projectManagement: 'Project Management',
      fullExecution: 'Turnkey Execution',
      renovation: 'Renovation',
      consultation: 'Advisory',
      other: 'Other',
    },
    clientStartTimes: {
      asap: 'As Soon As Possible',
      '3months': 'Within 3 Months',
      '6months': 'Within 6 Months',
      '1year': 'Within 1 Year',
      over1year: 'Over 1 Year',
      uncertain: 'Uncertain',
    },
    clientCollaborations: {
      directContract: 'Direct Contract',
      companyContract: 'Corporate Contract',
      jointVenture: 'Joint Venture',
      turnkey: 'Full Turnkey',
      consultation: 'Consultation',
      undecided: 'Undecided',
    },
    clientBudgets: {
      upTo100b: 'Up to 100B IRR',
      '100to350b': '100B–350B IRR',
      over350b: 'Over 350B IRR',
      noEstimate: 'No Estimate Yet',
      preferNotDisclose: 'Prefer Not to Disclose',
    },
    investorSectors: {
      residential: 'Residential',
      villaLuxury: 'Villa & Luxury',
      commercialOffice: 'Commercial & Office',
      tourismHospitality: 'Tourism & Hospitality',
      culturalLeisure: 'Cultural & Leisure',
      industrial: 'Industrial',
      mixedUse: 'Mixed-Use',
      renovationRevitalization: 'Renovation & Revitalization',
      sustainableArch: 'Sustainable Architecture',
      techSmart: 'Tech-Driven & Smart',
      realEstateDevelopment: 'Real Estate Development',
      landAcquisition: 'Land Acquisition & Dev',
      other: 'Other',
    },
    investorGeoScopes: {
      homeCity: 'City of Residence',
      otherCities: 'Other Cities',
      tourismZones: 'Tourism Corridors',
      urbanGrowthZones: 'Urban Expansion Zones',
      international: 'International',
      noRestriction: 'No Restriction',
    },
    urbanTextures: {
      urban: 'Urban',
      rural: 'Rural',
      outsideBoundary: 'Outside Urban Boundary',
    },
    investorActivityTypes: {
      independent: 'Independent',
      joint: 'Joint Participation',
      withLandowner: 'With Landowner',
      withDeveloper: 'With Developer',
      withArchStudio: 'With Architecture Studio',
      viaCompany: 'Through Company',
      other: 'Other',
    },
    investorRoles: {
      capitalProvider: 'Capital Provider',
      landownerProvider: 'Land / Asset Contributor',
      financialPartner: 'Financial Partner',
      executiveFinancialPartner: 'Executive & Financial Partner',
      investorOperator: 'Investor & Operator',
      other: 'Other',
    },
    investorCapitalRanges: {
      upTo100b: 'Up to 100B IRR',
      '100to350b': '100B–350B IRR',
      over350b: 'Over 350B IRR',
      preferNotDisclose: 'Prefer Not to Disclose',
    },
    investorCapitalTypes: {
      cash: 'Cash',
      landProperty: 'Land / Property',
      nonCashAsset: 'Non-Cash Asset',
      hybrid: 'Hybrid',
    },
    investorGoals: {
      financialReturn: 'Financial Return',
      valueAppreciation: 'Asset Value Appreciation',
      archParticipation: 'Architectural Participation',
      operatingIncome: 'Operating Cash Flow',
      commercialExpansion: 'Commercial Expansion',
      innovativeProjects: 'Innovative Projects',
      culturalSupport: 'Cultural Patronage',
      longTermInvestment: 'Long-Term Hold',
      other: 'Other',
    },
    investorHorizons: {
      shortUnder1y: 'Short-Term (< 1 Year)',
      medium1to3y: 'Medium-Term (1–3 Years)',
      long3to5y: 'Long-Term (3–5 Years)',
      longOver5y: 'Long-Term (> 5 Years)',
      uncertain: 'Uncertain',
    },
    investorExpDomains: {
      residential: 'Residential',
      commercialOffice: 'Commercial & Office',
      tourism: 'Tourism',
      industrial: 'Industrial',
      renovation: 'Renovation',
      other: 'Other',
    },
    investorServices: {
      techFeasibility: 'Technical Feasibility Advisory',
      conceptSiteAnalysis: 'Concept Design & Site Analysis',
      readyProjectsIntro: 'Curated Ready-to-Build Projects',
      opportunityDiscovery: 'Investment Opportunity Scouting',
      fundingProjectsIntro: 'Projects Seeking Financing',
      connectLandowners: 'Landowner Introductions',
      connectClients: 'Client Introductions',
      connectArchitects: 'Architect Introductions',
      connectContractors: 'Contractor Introductions',
      economicFeasibility: 'Economic Feasibility Studies',
      evaluationReports: 'Valuation & Appraisal Reports',
      executionSupervision: 'Execution & Supervision',
      technicalHandover: 'Technical Handover & Launch',
      other: 'Other',
    },
    outsideCity: {
      yes: 'Yes',
      no: 'No',
      conditional: 'Conditional on Terms',
    },
    landownerPropertyTypes: {
      vacantLand: 'Vacant Land',
      landWithBuilding: 'Land with Structure',
      residentialProperty: 'Residential Property',
      commercialProperty: 'Commercial Property',
      officeProperty: 'Office Property',
      industrialProperty: 'Industrial Property',
      agriculturalProperty: 'Agricultural Land',
      mixedUse: 'Mixed-Use',
      other: 'Other',
    },
    landownerLandUses: {
      residential: 'Residential',
      commercial: 'Commercial',
      office: 'Office',
      industrial: 'Industrial',
      agricultural: 'Agricultural',
      service: 'Service',
      tourism: 'Tourism',
      mixedUse: 'Mixed-Use',
      none: 'Unzoned',
      other: 'Other',
    },
    landownerCurrentStates: {
      barrenLand: 'Barren Land',
      hasBuilding: 'With Existing Structure',
      usableBuilding: 'Usable Building',
      needsRenovation: 'Needs Renovation',
      unfinished: 'Half-Built',
      other: 'Other',
    },
    landownerAccess: {
      mainStreet: 'Main Avenue',
      secondaryStreet: 'Secondary Street',
      alley: 'Alley',
      culDeSac: 'Cul-de-sac',
      multiAccess: 'Multi-Street Frontage',
      other: 'Other',
    },
    landownerGoals: {
      sale: 'Sale',
      rent: 'Lease',
      jointConstruction: 'Joint Construction',
      investorPartnership: 'Investor Partnership',
      executionHandover: 'Execution Handover',
      independentDevelopment: 'Independent Development',
      renovationConversion: 'Renovation / Change of Use',
      designProposals: 'Receive Design Proposals',
      opportunityDiscovery: 'Explore Options',
      showcaseUndecided: 'List Without Final Decision',
      other: 'Other',
    },
    landownerCooperations: {
      outrightSale: 'Outright Sale',
      lease: 'Short / Long-Term Lease',
      jointConstruction: 'Joint Construction',
      investorPartnership: 'Investor Partnership',
      developerPartnership: 'Developer Partnership',
      shareTransfer: 'Equity Share Transfer',
      operatingRights: 'Operating Rights Transfer',
      variousProposals: 'Open to Various Proposals',
      undecided: 'Undecided',
      other: 'Other',
    },
    negotiations: {
      yes: 'Yes',
      no: 'No',
      afterOffer: 'After Receiving Offer',
    },
    ownershipStatuses: {
      fullDeed: 'Sole Full Owner',
      partialOwner: 'Partial Owner',
      sharedDeed: 'Co-Owned / Shared Deed',
      representative: 'Authorized Representative',
      other: 'Other',
    },
    visitAvailability: {
      yes: 'Yes',
      no: 'No',
      byAppointment: 'By Appointment',
    },
    contactMethods: {
      phoneCall: 'Phone Call',
      platformMessage: 'Panel Message',
      email: 'Email',
      inPersonMeeting: 'In-Person Meeting',
    },
    deedTypes: {
      singleLeaf: 'Single-Leaf Official Deed',
      bookletDeed: 'Booklet Deed',
      endowment: 'Endowment (Waqf)',
      contractual: 'Contractual Agreement',
      municipal: 'Municipal / State Allocation',
    },
    permitStatuses: {
      issued: 'Permit Issued',
      inProgress: 'In Progress',
      notApplied: 'Not Applied',
      expired: 'Needs Renewal',
    },
    utilities: {
      water: 'Water',
      electricity: 'Electricity',
      gas: 'Gas',
      telecom: 'Telecom & Fiber',
      sewage: 'Municipal Sewage',
    },
  },
  workspace: {
    sidebarTitle: 'Rasman Workspace',
    activeRoleLabel: 'Active Role',
    switchRoleLabel: 'Switch Role',
    addNewRoleCta: 'Add New Role',
    notificationsTitle: 'Notifications',
    markAllRead: 'Read All',
    noNotifications: 'No unread notifications.',
    signOutCta: 'Sign Out',
    editQuestionnaireCta: 'Edit Questionnaire',
    nav: {
      overview: 'Overview',
      notifications: 'Notifications',
      projects: 'Projects',
      meetings: 'Meetings',
      properties: 'Properties & Legal Dossier',
      proposals: 'Appraisal & Offers',
      profile: 'Investment Profile',
      opportunities: 'Opportunities',
      feasibility: 'Meetings & Consultation',
      skillsMatrix: 'Skills',
      calls: 'Collaboration Calls',
      learningPath: 'Skill Tracks',
      scientificVisits: 'Site Visits & Camps',
      savedLibrary: 'Saved Library',
      eventsCalendar: 'Events Calendar',
      accountInfo: 'Account Info',
    },
    accountInfo: {
      title: 'Account & Registration Profile',
      editTitle: 'Edit Account Information',
      subtitle:
        'View and edit your identity details, profile photo, and legal entity information (if provided)',
      avatarHeading: 'Profile Photo',
      avatarHint: 'JPG, PNG or WebP up to 5 MB',
      uploadAvatarCta: 'Upload Profile Photo',
      addAvatarCta: 'Add',
      changeAvatarCta: 'Change Photo',
      removeAvatarCta: 'Remove Photo',
      identityHeading: 'Identity & Contact Information',
      legalInfoHeading: 'Legal Entity Information',
      editCta: 'Edit Details',
      savedToast: 'Your account details have been updated.',
      noRoleData: 'No questionnaire data has been recorded for this role yet.',
      roleSwitcherAria: 'Switch or add user role',
      noOtherRolesHint: 'No additional roles registered yet',
    },
    client: {
      projectsTitle: 'Your Architectural Projects',
      projectsSubtitle:
        'Register a new project and track milestones, deliverables, and 360° tours per dossier',
      registerProjectCta: 'Register Project',
      editProjectCta: 'Edit Project',
      backToProjectsCta: 'Back to Projects',
      projectWizardStep1Title: 'Location & Architectural Brief',
      projectWizardStep2Title: 'Services, Budget & Conditions',
      projectTitleLabel: 'Project Title',
      projectTitlePlaceholder: 'e.g. Lavasan Courtyard Villa',
      projectCodeLabel: 'Dossier Code',
      projectProgressLabel: 'Overall Dossier Progress',
      projectSpecsHeading: 'Registered Project Specifications',
      projectCreatedToast:
        'Your new project has been registered and queued for review.',
      projectUpdatedToast: 'Project specifications have been updated.',
      projectStatuses: {
        in_progress: 'In Progress',
        under_review: 'Under Review',
        approved: 'Approved',
      },
      dossierTimelineTitle: '6-Stage Project Dossier Timeline',
      dossierTimelineSubtitle:
        'Transparent tracking from initial brief through contract finalization',
      milestones: {
        initialRegistration: 'Initial Registration',
        formReview: 'Brief Review',
        phoneCall: 'Discovery Call',
        meetingBooking: 'In-Person Booking',
        feasibilitySession: 'Feasibility Session',
        contractFinalized: 'Contract Finalized',
      },
      technicalTimelineTitle: 'Technical Timeline by Selected Service',
      technicalTimelineSubtitle:
        'Live status per commissioned discipline with exact timestamps',
      taskStatuses: {
        pending: 'Pending',
        in_progress: 'In Progress',
        approved: 'Approved',
      },
      deliverablesTitle: 'Project Deliverables & Drawings',
      deliverablesSubtitle:
        'Direct download access to drawings, engineering reports, and 3D assets',
      virtualTourTitle: '360° Architectural Virtual Tour',
      virtualTourSubtitle:
        'Interactive comparison of existing site, proposed design, and execution',
      tourPhases: {
        existing: 'Existing Site',
        proposed: 'Proposed Design',
        execution: 'Execution Phase',
      },
      tourInteractiveHint: 'Drag the panorama slider to inspect spatial orientation.',
      meetingsTitle: 'Consultation & Session Management',
      meetingsSubtitle: 'Schedule in-person studio reviews or online consultations',
      bookMeetingTitle: 'Book a New Session',
      modeLabel: 'Session Format',
      modeInPerson: 'In-Person (Rasman Studio)',
      modeOnline: 'Online Video Call',
      dateLabel: 'Preferred Date',
      timeSlotLabel: 'Time Slot',
      topicLabel: 'Session Agenda',
      topicPlaceholder: 'e.g., Phase 1 massing review or execution budget',
      bookMeetingCta: 'Submit Request',
      requestMeetingCta: 'Request Meeting',
      meetingBookedToast: 'Meeting request submitted and is under review.',
      upcomingMeetingsTitle: 'Meetings',
      cancelMeetingCta: 'Cancel',
      meetingStatuses: {
        pending: 'Under Review',
        confirmed: 'Confirmed',
        completed: 'Completed',
        cancelled: 'Cancelled',
      },
    },
    landowner: {
      propertiesTitle: 'Registered Properties & Legal Dossiers',
      propertiesSubtitle:
        'Manage properties, complete Stage-2 legal & map dossiers, and track site appraisals',
      addPropertyCta: 'Register Property',
      backToPropertiesCta: 'Back to Properties',
      editPropertyCta: 'Edit Property Details',
      propertyDetailTitle: 'Full Property Dossier',
      wizardStep1Title: 'Step 1: Site & Technical Specifications',
      wizardStep2Title: 'Step 2: Legal Dossier, Map & Scans',
      locationSpecsHeading: 'Physical & Site Specifications',
      legalSpecsHeading: 'Legal Status, Location & Utilities',
      legalCompletedLabel: 'Legal Dossier Complete',
      legalPendingLabel: 'Legal Dossier Pending',
      propertySavedToast: 'Property and legal dossier details saved successfully.',
      legalDossierTitle: 'Stage-2 Legal & Location Dossier',
      legalDossierSubtitle:
        'Pin exact map coordinates, postal code, deed status, utilities, and legal scans',
      mapPickerTitle: 'Pin Exact Property Location',
      mapPickerHint: 'Click anywhere on the coordinate grid to place the parcel pin.',
      exactAddressLabel: 'Full Street Address',
      postalCodeLabel: '10-Digit Postal Code',
      deedTypeLabel: 'Deed Classification',
      permitStatusLabel: 'Permit Status',
      mortgageLabel: 'Is the property mortgaged or under lien?',
      disputeLabel: 'Are there any active legal disputes?',
      utilitiesLabel: 'Connected Utilities',
      documentsHeading: 'Legal & Technical Document Uploads',
      deedDocLabel: 'Title Deed Scan',
      cadastralDocLabel: 'Cadastral / UTM Survey Map',
      archPlanDocLabel: 'Architectural Drawings (if any)',
      uploadFileCta: 'Attach File',
      fileAttachedLabel: 'Attached',
      saveLegalCta: 'Save Property & Legal Dossier',
      legalSavedNotice:
        'Legal & location dossier saved and queued for technical verification.',
      appraisalTitle: 'Technical Land Appraisal',
      siteVisitTitle: 'On-Site Inspection Schedule',
      proposalsTitle: 'Incoming Investment & Partnership Proposals',
      proposalsSubtitle: 'Review vetted joint-venture and acquisition offers',
      acceptProposalCta: 'Preliminary Accept',
      negotiateProposalCta: 'Request Negotiation',
      cancelNegotiationCta: 'Cancel Negotiation',
      confirmProposalTitle: 'Confirm Preliminary Acceptance',
      confirmProposalMessage:
        'Confirming locks your preliminary acceptance and forwards this offer to Rasman legal team. Action buttons for this offer will be removed. Continue?',
      confirmProposalCta: 'Confirm Preliminary Accept',
      proposalAcceptedLabel: 'Preliminary Acceptance Sent',
      proposalNegotiatingLabel: 'In Negotiation',
    },
    investor: {
      profileTitle: 'Investment Mandate & Preferences',
      profileSubtitle: 'Summary of your investment goals, capital bracket, role, and horizon',
      editProfileCta: 'Edit Mandate',
      goalCardEyebrow: 'Investment Objective',
      mandateCardEyebrow: 'Capital & Mandate',
      sectorsCardTitle: 'Target Investment Sectors',
      servicesCardTitle: 'Commissioned Rasman Services',
      opportunitiesTitle: 'Curated Vetted Investment Opportunities',
      opportunitiesSubtitle:
        'Architecturally vetted projects aligned with your investment criteria',
      expressInterestCta: 'Express Interest & Unlock Brief',
      interestRecordedLabel: 'Shortlisted in Your Pipeline',
      feasibilityTitle: 'Meetings & Consultation',
      feasibilitySubtitle: 'Schedule in-person studio consultations or online investment review sessions',
      meetingsHeading: 'Investment Review Sessions',
      bookMeetingTitle: 'Book a New Session',
      upcomingSessionsTitle: 'Sessions',
      requestMeetingCta: 'Request Meeting',
      roiLabel: 'Projected Annual ROI',
      capitalRequiredLabel: 'Required Capital',
      horizonLabel: 'Delivery Horizon',
      areaLabel: 'Gross Area',
    },
    designer: {
      verificationTitle: 'Professional Verification Status',
      verificationStatusApproved: 'Verified Member — Rasman Designer Network',
      verificationStatusPending: 'Portfolio Under Review by Rasman Technical Jury',
      matrixTitle: 'Software Proficiency Matrix & Specialties',
      matrixSubtitle: 'Synced from your professional onboarding profile',
      editSkillsCta: 'Edit Skills',
      specialtiesHeading: 'Areas of Specialization',
      portfolioHeading: 'Portfolio & Professional Links',
      portfolioSaveCta: 'Update Links',
      callsTitle: 'Open Collaboration Calls & Outsourced Briefs',
      callsSubtitle: 'Active studio assignments matched to your disciplines',
      applyCallCta: 'Submit Availability',
      appliedLabel: 'Application Submitted',
      deadlineLabel: 'Deadline',
      feeLabel: 'Fee Structure',
    },
    student: {
      pathTitle: 'Recommended Skill Upgrade Tracks',
      pathSubtitle: 'Curated architectural learning modules aligned to your needs',
      editPathCta: 'Edit Roadmap & Skills',
      academicProfileHeading: 'Academic Profile',
      softwaresHeading: 'Software Proficiency',
      interestsHeading: 'Selected Specialties & Skill Goals',
      visitsTitle: 'Upcoming Scientific Site Visits & Camps',
      visitsSubtitle: 'Field visits matched to your city and architectural interests',
      registerVisitCta: 'Register Directly',
      registeredLabel: 'Seat Reserved',
      cancelRegistrationCta: 'Cancel Seat',
      seatsLeftLabel: 'Seats Left',
    },
    visitor: {
      libraryTitle: 'Personal Saved Library',
      librarySubtitle: 'Bookmarked projects, magazine essays, and podcast episodes',
      removeSavedCta: 'Remove',
      restoreSampleCta: 'Restore Curated Picks',
      eventsTitle: 'Architecture Events & Exhibitions Calendar',
      eventsSubtitle: 'Curated around your 5 selected areas of architectural interest',
      editInterestsCta: 'Edit Interests',
      profileSummaryHeading: 'Background & Motivations',
      rsvpCta: 'Save to Calendar',
      rsvpedLabel: 'Saved to Calendar',
      matchedInterestsLabel: 'Your Selected Interests',
    },
  },
};

export function getPanelDictionary(locale: Locale): PanelDictionary {
  if (locale === 'en') {
    return EN_PANEL_DICTIONARY;
  }
  return FA_PANEL_DICTIONARY;
}
