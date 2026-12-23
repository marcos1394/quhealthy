import axiosInstance from '@/lib/axios';
import { SignalQuality } from '@/types/admin-signal';

export interface ChartPointDTO {
  date: string;
  subscriptions: number;
  commissions: number;
}

export interface FinanceMetricsDTO {
  totalSubscriptionsRevenue: number;
  totalCommissionsRevenue: number;
  totalRevenue: number;
  activeSubscriptionsCount: number;
  chartData: ChartPointDTO[];
}

export interface SalesVolumeDTO {
  itemType: string;
  volumeCount: number;
  revenue: number;
}

export interface ProviderEarningsDTO {
  providerId: number;
  providerName: string;
  totalEarned: number;
  onlineEarned?: number;
  inClinicEarned?: number;
}

export interface PlanTierDistributionDTO {
  tierName: string;
  activeSubscribers: number;
  monthlyRevenue: number;
  percentageShare: number;
}

export interface UnitEconomicsDTO {
  totalUsers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  totalSubscriptionsRevenue: number;
  totalCommissionsRevenue: number;
  onlineRevenue?: number;
  inClinicRevenue?: number;
  totalGmv?: number;
  chartData?: ChartPointDTO[];
  
  // Costos Operativos Granulares
  cloudCosts?: number;
  aiCosts?: number;
  satFacturamaCosts?: number;
  communicationsCosts?: number;
  stripeFees?: number;
  marketingCosts?: number;
  totalCosts?: number;

  // SaaS
  mrr?: number;
  arr?: number;
  churnRate?: number;
  planTiers?: PlanTierDistributionDTO[];

  // Payouts & Conciliación
  totalDoctorPayouts?: number;
  pendingDoctorPayouts?: number;
  reconciliationMatch?: boolean;

  topProviders: ProviderEarningsDTO[];
  salesByType: SalesVolumeDTO[];
  arpu: number;
  costPerUser?: number;
  grossMargin?: number;
  netProfit?: number;

  // Veracidad & Auditoría (ADMIN-TRUST-01)
  asOf?: string;
  period?: string;
  isEstimatedScenario?: boolean;
  reconciliationQuality?: SignalQuality;
  reconciliationNotes?: string;
  costsQuality?: Record<string, SignalQuality>;
}

export interface AdminDashboardDTO {
  appointmentsToday: number;
  appointmentsThisMonth: number;
  activeProvidersThisMonth: number;
  newProvidersThisMonth: number;
  completedAppointmentsThisMonth: number;
  cancelledAppointmentsThisMonth: number;
  noShowAppointmentsThisMonth: number;
  revenueThisMonth: number;
  signedConsentsCount?: number;
  aiSoapDraftsCount?: number;
  activeTreatmentPlansCount?: number;
  b2bOrdersCount?: number;
  generatedAt: string;
}

export interface TransactionReportDTO {
  date: string;
  transactionId: string;
  transactionType: 'MARKETPLACE' | 'SAAS_SUBSCRIPTION' | 'REFUND' | string;
  description: string;
  grossAmount: number;
  stripeFee: number;
  quhealthyCommission: number;
  providerEarnings: number;
}

export interface ProviderSubscriptionAuditDTO {
  providerId: number;
  providerName: string;
  providerEmail: string;
  businessName?: string;
  planName: string;
  planCode: string;
  planPrice: number;
  status: string; // ACTIVE, TRIALING, PAST_DUE, CANCELED, EXPIRED, NO_PLAN
  gateway: string; // STRIPE, MERCADOPAGO, COURTESY, CASH
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  daysRemaining: number;
  isExpired: boolean;
  autoRenew: boolean;
}

export interface ClinicalAppointmentLedgerDTO {
  appointmentId: number;
  providerId: number;
  providerName: string;
  providerSpecialty?: string;
  consumerId?: number;
  patientName: string;
  patientEmail?: string;
  serviceName: string;
  startTime: string;
  endTime?: string;
  appointmentType: string;
  appointmentStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  channel: 'ONLINE' | 'IN_CLINIC';
  totalPrice: number;
  amountPaid: number;
  quhealthyFee: number;
  providerNetEarnings: number;
}

export interface ModuleUsageDTO {
  moduleCode: string;
  moduleName: string;
  category: string;
  totalEvents: number;
  uniqueUsers: number;
  percentageShare: number;
  totalDurationMinutes: number;
}

export interface DauTrendDTO {
  date: string;
  activeUsers: number;
  totalSessions: number;
}

export interface FunnelStepDTO {
  stepName: string;
  count: number;
  conversionRate: number;
  dropOffRate: number;
}

export interface ProductMetricsDTO {
  asOf?: string;
  dau: number;
  wau: number;
  mau: number;
  stickinessRatio: number;
  totalSessionsMonth: number;
  activeProvidersMonth: number;
  activePatientsMonth: number;
  avgSessionDurationMinutes: number;
  avgProviderSessionDurationMinutes: number;
  avgPatientSessionDurationMinutes: number;
  topModules: ModuleUsageDTO[];
  dauTrends: DauTrendDTO[];
  providerOnboardingFunnel: FunnelStepDTO[];
  patientBookingFunnel: FunnelStepDTO[];
}

export interface AuditLogDTO {
  id: number;
  action: string;
  targetId: number;
  detail: string;
  performedAt: string;
  performedBy: number;
  ipAddress: string;
  userAgent: string;
  role: string;
  success: boolean;
  eventType: string;
}

export interface GscTotalsDTO {
  clicks: number;
  impressions: number;
  ctr: number;
  avgPosition: number;
}

export interface GscDailyPointDTO {
  date: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscQueryRowDTO {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface SeoQuickWinDTO {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  estimatedExtraClicks: number;
  recommendation: string;
}

export interface GscPageRowDTO {
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscDimensionRowDTO {
  key: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface SitemapStatusDTO {
  path: string;
  submitted: number;
  indexed: number;
  warnings: number;
  errors: number;
  lastDownloaded: string;
}

export interface SearchConsoleReportDTO {
  connected: boolean;
  siteUrl?: string;
  error?: string;
  totals?: GscTotalsDTO;
  previousTotals?: GscTotalsDTO;
  clicksDeltaPct?: number | null;
  impressionsDeltaPct?: number | null;
  ctrDeltaPct?: number | null;
  positionDelta?: number | null;
  dailyTrend: GscDailyPointDTO[];
  topQueries: GscQueryRowDTO[];
  quickWinQueries: SeoQuickWinDTO[];
  topPages: GscPageRowDTO[];
  countries: GscDimensionRowDTO[];
  devices: GscDimensionRowDTO[];
  sitemaps: SitemapStatusDTO[];
}

export interface Ga4TotalsDTO {
  activeUsers: number;
  newUsers: number;
  sessions: number;
  engagedSessions: number;
  engagementRate: number;
  screenPageViews: number;
  avgSessionDurationSec: number;
}

export interface Ga4DailyPointDTO {
  date: string;
  activeUsers: number;
  sessions: number;
  screenPageViews: number;
}

export interface Ga4ChannelRowDTO {
  channel: string;
  sessions: number;
  activeUsers: number;
  engagedSessions: number;
  engagementRate: number;
}

export interface Ga4PageRowDTO {
  pagePath: string;
  views: number;
  activeUsers: number;
}

export interface Ga4EventRowDTO {
  eventName: string;
  count: number;
}

export interface Ga4CityRowDTO {
  city: string;
  country: string;
  activeUsers: number;
  sessions: number;
}

export interface Ga4SourceMediumRowDTO {
  source: string;
  medium: string;
  category: string;
  sessions: number;
  activeUsers: number;
  engagedSessions: number;
  engagementRate: number;
}

export interface Ga4AcquisitionBucketDTO {
  category: string;
  sessions: number;
  activeUsers: number;
  sharePct: number;
}

export interface Ga4BrowserRowDTO {
  browser: string;
  deviceCategory: string;
  sessions: number;
  activeUsers: number;
}

export interface Ga4LandingPageRowDTO {
  landingPage: string;
  sessions: number;
  activeUsers: number;
  engagementRate: number;
}

export interface Ga4ReportDTO {
  connected: boolean;
  propertyId?: string;
  error?: string;
  totals?: Ga4TotalsDTO;
  previousTotals?: Ga4TotalsDTO;
  usersDeltaPct?: number | null;
  sessionsDeltaPct?: number | null;
  pageViewsDeltaPct?: number | null;
  dailyTrend: Ga4DailyPointDTO[];
  channels: Ga4ChannelRowDTO[];
  topPages: Ga4PageRowDTO[];
  keyEvents: Ga4EventRowDTO[];
  topCities: Ga4CityRowDTO[];
  sourceMediums?: Ga4SourceMediumRowDTO[];
  aiReferrals?: Ga4SourceMediumRowDTO[];
  acquisitionBuckets?: Ga4AcquisitionBucketDTO[];
  browsers?: Ga4BrowserRowDTO[];
  landingPages?: Ga4LandingPageRowDTO[];
}

export interface GrowthActionableInsightDTO {
  id: string;
  severity: 'HIGH' | 'MEDIUM' | 'INFO' | string;
  category: 'SEO' | 'TRAFFIC' | 'CONVERSION' | string;
  title: string;
  description: string;
  metricBadge?: string;
  targetTab?: string;
}

export interface GrowthOverviewDTO {
  periodDays: number;
  generatedAt: string;
  cached: boolean;
  searchConsole: SearchConsoleReportDTO;
  ga4: Ga4ReportDTO;
  insights: GrowthActionableInsightDTO[];
}

export interface MicroserviceHealthDTO {
  name: string;
  serviceKey: string;
  port: number;
  status: 'UP' | 'DOWN' | 'UNAVAILABLE' | 'DEGRADED';
  latencyMs?: number | null;
  version?: string | null;
  uptime?: string | null;
  lastChecked: string;
  quality?: SignalQuality;
  errorDetail?: string;
}

export interface ProviderAdminDTO {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  specialty?: string;
  licenseNumber?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'DELETED';
  onboardingStatus: string;
  onboardingComplete: boolean;
  createdAt: string;
}

export const adminService = {
  getFinanceMetrics: async (): Promise<FinanceMetricsDTO> => {
    const response = await axiosInstance.get<FinanceMetricsDTO>('/api/payments/admin/metrics');
    return response.data;
  },

  getUnitEconomics: async (period: string = '30d'): Promise<UnitEconomicsDTO> => {
    const response = await axiosInstance.get<UnitEconomicsDTO>(`/api/payments/admin/economics?period=${period}`);
    return response.data;
  },

  getDashboardMetrics: async (): Promise<AdminDashboardDTO> => {
    const response = await axiosInstance.get<AdminDashboardDTO>('/api/appointments/admin/metrics/dashboard');
    return response.data;
  },

  getTransactionsReport: async (limitDays: number = 30): Promise<TransactionReportDTO[]> => {
    const response = await axiosInstance.get<TransactionReportDTO[]>(
      `/api/payments/admin/transactions/report?limitDays=${limitDays}`
    );
    return response.data;
  },

  getProviderSubscriptionsAudit: async (): Promise<ProviderSubscriptionAuditDTO[]> => {
    const response = await axiosInstance.get<ProviderSubscriptionAuditDTO[]>(
      '/api/payments/admin/providers/subscriptions-audit'
    );
    return response.data;
  },

  getClinicalAppointmentsLedger: async (limit: number = 200): Promise<ClinicalAppointmentLedgerDTO[]> => {
    const response = await axiosInstance.get<ClinicalAppointmentLedgerDTO[]>(
      `/api/payments/admin/appointments/ledger?limit=${limit}`
    );
    return response.data;
  },

  getProductMetrics: async (days: number = 30): Promise<ProductMetricsDTO> => {
    // ADMIN-TRUST-01: Erradicación de fallbacks a cero falso.
    // Si la llamada falla, se propaga para que la UI reporte estado UNAVAILABLE o ERROR.
    const response = await axiosInstance.get<ProductMetricsDTO>(
      `/api/intelligence/admin/product-metrics?days=${days}`
    );
    return response.data;
  },

  getAuditLogs: async (page: number = 0, size: number = 20): Promise<{ content: AuditLogDTO[]; totalElements: number }> => {
    const response = await axiosInstance.get<{ content: AuditLogDTO[]; totalElements: number }>(
      `/api/auth/admin/audit-log?page=${page}&size=${size}`
    );
    return response.data;
  },

  getProviders: async (status?: string): Promise<{ content: ProviderAdminDTO[]; totalElements: number }> => {
    const url = status ? `/api/auth/admin/providers?status=${status}` : '/api/auth/admin/providers';
    const response = await axiosInstance.get<{ content: ProviderAdminDTO[]; totalElements: number }>(url);
    return response.data;
  },

  fixProviderStatus: async (providerId: number, action: 'COMPLETE_ONBOARDING' | 'ACTIVATE' | 'SUSPEND' | 'DELETE'): Promise<any> => {
    const response = await axiosInstance.post(`/api/auth/admin/providers/${providerId}/fix-status`, { action });
    return response.data;
  },

  forceApproveKYC: async (providerId: number): Promise<any> => {
    const response = await axiosInstance.post(`/api/onboarding/admin/${providerId}/force-approve`);
    return response.data;
  },

  getKycPipeline: async (): Promise<AdminKycPipelineRowDTO[]> => {
    const response = await axiosInstance.get<AdminKycPipelineRowDTO[]>('/api/onboarding/admin/kyc-pipeline');
    return response.data;
  },

  getProviderKycDossier: async (providerId: number): Promise<AdminKycDossierDTO> => {
    const response = await axiosInstance.get<AdminKycDossierDTO>(`/api/onboarding/admin/${providerId}/dossier`);
    return response.data;
  },

  rejectProviderKyc: async (
    providerId: number,
    reason: string,
    documentId?: number,
    source?: 'PROVIDER_DOC' | 'SUPPLIER_DOC'
  ): Promise<any> => {
    const response = await axiosInstance.post(`/api/onboarding/admin/${providerId}/reject`, {
      reason,
      documentId,
      source,
    });
    return response.data;
  },

  reviewProviderDocument: async (
    providerId: number,
    documentId: number,
    action: 'APPROVE' | 'REJECT',
    source: 'PROVIDER_DOC' | 'SUPPLIER_DOC',
    reason?: string
  ): Promise<any> => {
    const response = await axiosInstance.post(
      `/api/onboarding/admin/${providerId}/documents/${documentId}/review`,
      { action, source, reason }
    );
    return response.data;
  },

  getSystemHealthList: async (): Promise<MicroserviceHealthDTO[]> => {
    // ADMIN-TRUST-01: Consulta al agregador server-side de salud en lugar de sondeo fraudulento desde el navegador
    const response = await axiosInstance.get<MicroserviceHealthDTO[]>('/api/payments/admin/system-health');
    return response.data;
  },

  // --- SUPERVISIÓN INSTITUCIONAL DE FUNDACIONES ---

  getFoundations: async (
    status: string = 'ALL',
    page: number = 0,
    size: number = 20
  ): Promise<{ content: any[]; totalElements: number }> => {
    const response = await axiosInstance.get<{ content: any[]; totalElements: number }>(
      `/api/onboarding/admin/foundations?status=${status}&page=${page}&size=${size}`
    );
    return response.data;
  },

  getFoundationById: async (id: number): Promise<any> => {
    const response = await axiosInstance.get(`/api/onboarding/admin/foundations/${id}`);
    return response.data;
  },

  updateFoundationVerification: async (
    id: number,
    payload: { verificationStatus: string; rejectionReason?: string; adminNotes?: string }
  ): Promise<any> => {
    const response = await axiosInstance.put(`/api/onboarding/admin/foundations/${id}/verification`, payload);
    return response.data;
  },

  // --- CANALES & CRM INSTITUCIONAL (QUHEALTHY ADMIN) ---

  getAdminSocialConnections: async () => {
    const response = await axiosInstance.get('/api/social/connections');
    return response.data;
  },

  getAdminSocialAuthUrl: async (platform: string): Promise<string> => {
    const response = await axiosInstance.get<{ url: string }>(`/api/social/${platform}/url`);
    return response.data.url;
  },

  disconnectAdminSocial: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/api/social/connections/${id}`);
  },

  getAdminCrmConversations: async (page: number = 0, size: number = 50) => {
    const response = await axiosInstance.get(`/api/social/crm/conversations?page=${page}&size=${size}`);
    return response.data;
  },

  getAdminCrmMessages: async (conversationId: string, page: number = 0, size: number = 50) => {
    const response = await axiosInstance.get(`/api/social/crm/conversations/${conversationId}/messages?page=${page}&size=${size}`);
    return response.data;
  },

  sendAdminCrmMessage: async (conversationId: string, message: { text?: string; content?: string; mediaUrl?: string; type?: string }) => {
    const payload = {
      type: message.type || "TEXT",
      content: message.content || message.text || "",
      mediaUrl: message.mediaUrl || null,
    };
    const response = await axiosInstance.post(`/api/social/crm/conversations/${conversationId}/messages`, payload);
    return response.data;
  },

  sendDirectCrmMessage: async (data: {
    platform: "WHATSAPP" | "INSTAGRAM" | "FACEBOOK" | "EMAIL";
    recipient: string;
    recipientName?: string;
    message: string;
    messageType?: "TEXT" | "IMAGE" | "VIDEO" | "DOCUMENT";
    mediaUrl?: string;
    templateName?: string;
    templateLanguage?: string;
    templateParameters?: string[];
  }): Promise<{
    conversationId: string;
    messageId: string;
    externalMessageId: string;
    platform: string;
    recipient: string;
    recipientName: string;
    status: string;
    renderedMessage: string;
    directLink?: string;
    sentAt: string;
    errorMessage?: string;
  }> => {
    const response = await axiosInstance.post('/api/social/crm/direct-send', data);
    return response.data;
  },

  deleteAdminCrmConversation: async (conversationId: string): Promise<{ message: string; conversationId: string }> => {
    const response = await axiosInstance.delete(`/api/social/crm/conversations/${conversationId}`);
    return response.data;
  },

  archiveAdminCrmConversation: async (conversationId: string): Promise<{ id: string; status: string }> => {
    const response = await axiosInstance.patch(`/api/social/crm/conversations/${conversationId}`, {
      status: 'ARCHIVED',
    });
    return response.data;
  },

  syncAdminCrmMessages: async (): Promise<{ providerId: number; conversationsSynced: number; messagesSynced: number; status: string }> => {
    const response = await axiosInstance.post('/api/social/crm/sync-messages');
    return response.data;
  },

  getAdminFunnelStats: async (): Promise<{
    totalLeads: number;
    newLeads: number;
    contacted: number;
    qualified: number;
    demoScheduled: number;
    proposalSent: number;
    won: number;
    lost: number;
    conversionRate: number;
    leadsByPlan: Record<string, number>;
    leadsBySource: Record<string, number>;
  }> => {
    const response = await axiosInstance.get('/api/social/crm/funnel/stats');
    return response.data;
  },

  updateAdminLeadStage: async (
    conversationId: string,
    data: {
      funnelStage?: string;
      interestedPlan?: string;
      leadScore?: number;
      notes?: string;
      contactEmail?: string;
      contactPhone?: string;
    }
  ) => {
    const response = await axiosInstance.patch(`/api/social/crm/conversations/${conversationId}/stage`, data);
    return response.data;
  },

  toggleAdminAutoResponder: async (conversationId: string, enabled: boolean) => {
    const response = await axiosInstance.post(`/api/social/crm/conversations/${conversationId}/auto-responder`, { enabled });
    return response.data;
  },

  scanAdminLeadProspects: async (): Promise<Array<{
    conversationId?: string;
    platform: string;
    authorName: string;
    authorId: string;
    postUrlOrId: string;
    commentText: string;
    leadScore: number;
    interestedPlan: string;
    intentSummary: string;
    suggestedAction: string;
    suggestedReply: string;
    detectedAt: string;
  }>> => {
    const response = await axiosInstance.post('/api/social/crm/prospecting/scan');
    return response.data;
  },

  getAdminAiSuggestedReply: async (conversationId: string, lastMessage?: string, preferredTone?: string) => {
    const response = await axiosInstance.post('/api/social/crm/ai-suggest', { conversationId, lastMessage, preferredTone });
    return response.data;
  },

  // --- ANALÍTICAS CMO & REDES SOCIALES (FACEBOOK / INSTAGRAM / OFICIALES) ---

  getAdminSocialAnalyticsDashboard: async (
    period: string = '30d',
    platform?: string
  ): Promise<{
    totalLikes: number;
    totalComments: number;
    totalViews: number;
    totalShares: number;
    totalEngagement: number;
    overallEngagementRate: number;
    totalFollowers?: number;
    growthLikes?: number;
    growthComments?: number;
    growthShares?: number;
    growthViews?: number;
    growthEngagement?: number;
    byPlatform?: Record<
      string,
      {
        platform: string;
        accountName?: string;
        isConnected: boolean;
        followersCount?: number;
        postsCount: number;
        likes: number;
        comments: number;
        shares: number;
        views: number;
        totalEngagement: number;
        engagementRate: number;
        inboundMessages?: number;
        outboundMessages?: number;
        activeConversations?: number;
      }
    >;
    chartData: Array<{
      date: string;
      views: number;
      engagement: number;
      likes?: number;
      comments?: number;
      shares?: number;
      facebookEngagement?: number;
      instagramEngagement?: number;
      whatsappEngagement?: number;
      otherEngagement?: number;
      facebookViews?: number;
      instagramViews?: number;
      whatsappViews?: number;
      otherViews?: number;
    }>;
    topPosts?: Array<{
      id: string;
      content: string;
      platform: string;
      mediaUrl?: string;
      mediaType?: string;
      postUrl?: string;
      likesCount: number;
      commentsCount: number;
      sharesCount: number;
      viewsCount: number;
      totalEngagement: number;
      engagementRate: number;
      scheduledAt: string;
      platformPostId?: string;
    }>;
  }> => {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (platform && platform !== 'ALL') params.append('platform', platform);
    const response = await axiosInstance.get(`/api/social/analytics/dashboard?${params.toString()}`);
    return response.data;
  },

  getAdminSocialInsights: async (
    period: string = '30d',
    platform?: string
  ): Promise<{
    engagementByType?: Record<string, number>;
    engagementByDayOfWeek?: Record<string, number>;
    engagementByPlatform?: Record<string, number>;
    topPosts?: Array<{
      id: string;
      content: string;
      platform: string;
      mediaUrl?: string;
      mediaType?: string;
      postUrl?: string;
      likesCount?: number;
      commentsCount?: number;
      sharesCount?: number;
      viewsCount?: number;
      totalEngagement: number;
      views: number;
      engagementRate?: number;
      scheduledAt: string;
      platformPostId?: string;
    }>;
    aiSuggestion?: string;
  }> => {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (platform && platform !== 'ALL') params.append('platform', platform);
    const response = await axiosInstance.get(`/api/social/analytics/insights?${params.toString()}`);
    return response.data;
  },

  getAdminSocialBestTimes: async (): Promise<any> => {
    const response = await axiosInstance.get('/api/social/analytics/best-times');
    return response.data;
  },

  getAdminSocialDemographics: async (
    platform?: string
  ): Promise<{
    consolidated: {
      platform: string;
      totalAudience: number;
      genderDistribution: Record<string, number>;
      ageDistribution: Record<string, number>;
      genderAgeDistribution?: Record<string, number>;
      topCountries: Array<{ name: string; code?: string; percentage: number; count: number }>;
      topCities: Array<{ name: string; code?: string; percentage: number; count: number }>;
      privacyThresholdMet: boolean;
      privacyNotice?: string;
    };
    byPlatform: Record<
      string,
      {
        platform: string;
        totalAudience: number;
        genderDistribution: Record<string, number>;
        ageDistribution: Record<string, number>;
        genderAgeDistribution?: Record<string, number>;
        topCountries: Array<{ name: string; code?: string; percentage: number; count: number }>;
        topCities: Array<{ name: string; code?: string; percentage: number; count: number }>;
        privacyThresholdMet: boolean;
        privacyNotice?: string;
      }
    >;
  }> => {
    const params = new URLSearchParams();
    if (platform && platform !== 'ALL') params.append('platform', platform);
    const response = await axiosInstance.get(`/api/social/analytics/demographics?${params.toString()}`);
    return response.data;
  },

  getAdminMarketIntelligence: async (
    query?: string,
    city?: string,
    state?: string,
    onlyWithoutWebsite?: boolean,
    category?: string,
    pageToken?: string
  ): Promise<{
    targetCity: string;
    targetState: string;
    specialtyFilter: string;
    totalLeadsFound: number;
    withoutWebsiteCount: number;
    withPhoneCount: number;
    averageRating: number;
    nextPageToken?: string;
    leads: Array<{
      id: string;
      name: string;
      specialty: string;
      category?: string;
      phone: string;
      formattedPhone: string;
      whatsappUrl: string;
      address: string;
      city: string;
      state: string;
      hasWebsite: boolean;
      websiteUrl?: string;
      email?: string;
      facebookUrl?: string;
      facebookHandle?: string;
      instagramUrl?: string;
      instagramHandle?: string;
      rating?: number;
      userRatingsTotal?: number;
      opportunityLevel: string;
      opportunityReason: string;
      source: string;
      latitude?: number;
      longitude?: number;
      types?: string[];
    }>;
    keywordTrends: Array<{
      keyword: string;
      monthlySearches: number;
      growthTrend: string;
      competition: string;
      category: string;
      commercialIntent: string;
    }>;
    marketReach: {
      region: string;
      potentialMedicalAudience: number;
      activeDoctorsOnMeta: number;
      activeClinicsOnGoogle: number;
      estimatedDigitalAdoptionRate: number;
      breakdownBySpecialty: Record<string, number>;
    };
  }> => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (city) params.append('city', city);
    if (state) params.append('state', state);
    if (onlyWithoutWebsite !== undefined) params.append('onlyWithoutWebsite', String(onlyWithoutWebsite));
    if (category) params.append('category', category);
    if (pageToken) params.append('pageToken', pageToken);
    const response = await axiosInstance.get(`/api/social/analytics/market-intelligence?${params.toString()}`);
    return response.data;
  },

  syncAdminSocialAnalytics: async (): Promise<any> => {
    const response = await axiosInstance.post('/api/social/analytics/sync');
    return response.data;
  },

  // =========================================================================
  // 📢 OUTBOUND CAMPAIGNS & B2B LEAD HARVESTER (CMO INTEL)
  // =========================================================================

  createOutboundCampaign: async (data: {
    name: string;
    channel: string;
    targetCity?: string;
    targetState?: string;
    targetCategory?: string;
    calendarUrl: string;
    customTemplateBody?: string;
    prospectIds?: string[];
    launchImmediately?: boolean;
  }): Promise<any> => {
    const response = await axiosInstance.post('/api/social/crm/outbound/campaigns', data);
    return response.data;
  },

  getOutboundCampaigns: async (page = 0, size = 20): Promise<any> => {
    const response = await axiosInstance.get(`/api/social/crm/outbound/campaigns?page=${page}&size=${size}`);
    return response.data;
  },

  getOutboundCampaign: async (id: string): Promise<any> => {
    const response = await axiosInstance.get(`/api/social/crm/outbound/campaigns/${id}`);
    return response.data;
  },

  launchOutboundCampaign: async (id: string): Promise<any> => {
    const response = await axiosInstance.post(`/api/social/crm/outbound/campaigns/${id}/launch`);
    return response.data;
  },

  pauseOutboundCampaign: async (id: string): Promise<any> => {
    const response = await axiosInstance.post(`/api/social/crm/outbound/campaigns/${id}/pause`);
    return response.data;
  },

  harvestPlacesBatch: async (data: {
    city: string;
    state: string;
    categories?: string[];
    onlyWithoutWebsite?: boolean;
    maxPagesPerCategory?: number;
  }): Promise<{
    totalFound: number;
    newAdded: number;
    skippedDuplicates: number;
    withoutWebsiteCount: number;
  }> => {
    const response = await axiosInstance.post('/api/social/crm/outbound/prospects/harvest-batch', data);
    return response.data;
  },

  importPlacesLeadsToPool: async (data: {
    leads: any[];
    targetCampaignId?: string;
  }): Promise<any> => {
    const response = await axiosInstance.post('/api/social/crm/outbound/prospects/import-from-places', data);
    return response.data;
  },

  getProspectPool: async (params?: {
    city?: string;
    category?: string;
    status?: string;
    onlyWithoutWeb?: boolean;
    page?: number;
    size?: number;
  }): Promise<any> => {
    const query = new URLSearchParams();
    if (params?.city) query.append('city', params.city);
    if (params?.category) query.append('category', params.category);
    if (params?.status) query.append('status', params.status);
    if (params?.onlyWithoutWeb !== undefined) query.append('onlyWithoutWeb', String(params.onlyWithoutWeb));
    if (params?.page !== undefined) query.append('page', String(params.page));
    if (params?.size !== undefined) query.append('size', String(params.size));
    const response = await axiosInstance.get(`/api/social/crm/outbound/prospects/pool?${query.toString()}`);
    return response.data;
  },

  renderOutboundPreview: async (data: {
    prospectId?: string;
    doctorName?: string;
    specialty?: string;
    city?: string;
    hasWebsite?: boolean;
    calendarUrl: string;
    customTemplate?: string;
  }): Promise<{
    recipientName: string;
    specialty: string;
    detectedPainPoint: string;
    renderedMessage: string;
    directWhatsappLink?: string;
  }> => {
    const response = await axiosInstance.post('/api/social/crm/outbound/templates/render-preview', data);
    return response.data;
  },

  getOutboundMetrics: async (): Promise<any> => {
    const response = await axiosInstance.get('/api/social/crm/outbound/metrics');
    return response.data;
  },

  reEnrichOutboundProspects: async (): Promise<{ providerId: number; reEnrichedCount: number; status: string }> => {
    const response = await axiosInstance.post('/api/social/crm/outbound/leads/re-enrich');
    return response.data;
  },

  getCampaignLogs: async (campaignId: string): Promise<any[]> => {
    const response = await axiosInstance.get(`/api/social/crm/outbound/campaigns/${campaignId}/logs`);
    return response.data;
  },

  deleteOutboundCampaign: async (campaignId: string): Promise<any> => {
    const response = await axiosInstance.delete(`/api/social/crm/outbound/campaigns/${campaignId}`);
    return response.data;
  },

  // =========================================================================
  // 📈 GROWTH, SEO (GOOGLE SEARCH CONSOLE) & GA4 LIVE INTELLIGENCE
  // =========================================================================
  getGrowthOverview: async (
    days: number = 30,
    forceRefresh: boolean = false
  ): Promise<GrowthOverviewDTO> => {
    const response = await axiosInstance.get<GrowthOverviewDTO>(
      `/api/intelligence/admin/growth/overview?days=${days}&forceRefresh=${forceRefresh}`
    );
    return response.data;
  },

  // =========================================================================
  // 📊 REPORTE EJECUTIVO INTEGRAL DE PLATAFORMA (EXPORTACIÓN EXCEL)
  // =========================================================================
  getPlatformExecutiveReport: async (
    days: number = 30
  ): Promise<PlatformExecutiveReportDTO> => {
    const response = await axiosInstance.get<PlatformExecutiveReportDTO>(
      `/api/intelligence/admin/platform-report?days=${days}`
    );
    return response.data;
  },
};

export interface AdminKycPipelineRowDTO {
  id: number;
  fullName: string;
  businessName?: string;
  email: string;
  phone?: string;
  role: string;
  providerType?: string;
  specialty?: string;
  licenseNumber?: string;
  rfc?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'DELETED' | string;
  emailVerified: boolean;
  onboardingStatus: string;
  onboardingComplete: boolean;
  kycStatus: string;
  licenseStatus: string;
  fiscalStatus: string;
  documentsCount: number;
  pendingDocumentsCount: number;
  isSupplierOrg: boolean;
  supplierOrgName?: string;
  supplierOrgStatus?: string;
  supplierDocumentsCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminKycDocumentDTO {
  id: number;
  source: 'PROVIDER_DOC' | 'SUPPLIER_DOC';
  documentType: string;
  verificationStatus: string;
  rejectionReason?: string;
  fileName?: string;
  documentNumber?: string;
  previewUrl?: string;
  extractedData?: Record<string, any>;
  createdAt?: string;
  verifiedAt?: string;
}

export interface AdminKycDossierDTO {
  provider: AdminKycPipelineRowDTO;
  documents: AdminKycDocumentDTO[];
}

export interface PlatformExecutiveReportDTO {
  generatedAt: string;
  periodDays: number;
  summary: {
    totalConsumers: number;
    verifiedConsumers: number;
    totalProviders: number;
    verifiedProviders: number;
    onboardingApprovedProviders: number;
    storesCreated: number;
    storesVisible: number;
    providersWithCatalog: number;
    providersWithSchedules: number;
    providersWithStripeConnect: number;
    activeCatalogItems: number;
    totalSuppliers: number;
    totalFoundations: number;
    totalClinicStaff: number;
    activeSubscriptions: number;
    expiredActiveSubscriptions: number;
    trialingSubscriptions: number;
    paidOrdersCount: number;
    paidOrdersGmv: number;
    pendingOrdersCount: number;
    pendingOrdersAmount: number;
    totalAppointments: number;
    gcpCurrentMonthNetMxn: number;
    gcpBillingConnected: boolean;
  };
  consumers: Array<{
    id: number;
    fullName: string;
    email: string;
    phone?: string;
    status: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    appointmentsCount: number;
    ordersCount: number;
    paidOrdersTotal: number;
    reviewsCount: number;
    createdAt?: string;
    lastLoginAt?: string;
  }>;
  providers: Array<{
    id: number;
    fullName: string;
    businessName?: string;
    email: string;
    phone?: string;
    role: string;
    providerType?: string;
    status: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    onboardingStatus: string;
    onboardingComplete: boolean;
    kycStatus: string;
    licenseStatus: string;
    fiscalStatus: string;
    hasStoreProfile: boolean;
    marketplaceVisible: boolean;
    storeSlug?: string;
    activeCatalogItems: number;
    totalCatalogItems: number;
    locationsCount: number;
    schedulesCount: number;
    docsCount: number;
    hasStripeConnect: boolean;
    stripeChargesEnabled: boolean;
    planName?: string;
    planPrice: number;
    subscriptionStatus?: string;
    subscriptionGateway?: string;
    subscriptionPeriodEnd?: string;
    subscriptionExpired: boolean;
    appointmentsCount: number;
    ordersCount: number;
    paidOrdersGmv: number;
    createdAt?: string;
    lastLoginAt?: string;
  }>;
  suppliers: Array<{
    id: number;
    ownerUserId: number;
    brandName?: string;
    legalName?: string;
    rfc?: string;
    supplierType?: string;
    status: string;
    contactEmail?: string;
    contactPhone?: string;
    warehousesCount: number;
    documentsCount: number;
    membersCount: number;
    productsCount: number;
    createdAt?: string;
  }>;
  foundations: Array<{
    id: number;
    userId: number;
    brandName?: string;
    legalName?: string;
    rfc?: string;
    verificationStatus: string;
    currentStep: number;
    completed: boolean;
    createdAt?: string;
  }>;
  clinicStaff: Array<{
    id: number;
    providerId: number;
    fullName: string;
    email: string;
    staffRole: string;
    status: string;
    emailVerified: boolean;
    permissions?: string;
    createdAt?: string;
  }>;
  financials: {
    gcpBillingConnected: boolean;
    gcpBillingError?: string;
    subscriptions: Array<{
      id: string;
      providerId: number;
      providerEmail?: string;
      businessName?: string;
      planName?: string;
      planPrice: number;
      status: string;
      gateway?: string;
      currentPeriodStart?: string;
      currentPeriodEnd?: string;
      expired: boolean;
      createdAt?: string;
    }>;
    orders: Array<{
      id: number;
      providerId: number;
      providerName?: string;
      consumerName?: string;
      consumerEmail?: string;
      totalAmount: number;
      currency: string;
      orderStatus: string;
      paymentStatus: string;
      trackingNumber?: string;
      createdAt?: string;
    }>;
    gcpBillingByMonth: Array<{
      invoiceMonth: string;
      currency: string;
      grossCost: number;
      credits: number;
      netCost: number;
    }>;
    gcpBillingByService30d: Array<{
      serviceName: string;
      currency: string;
      grossCost: number;
      credits: number;
      netCost: number;
    }>;
  };
  socialAndContent: {
    blogPostsTotal: number;
    latestBlogPost?: string;
    reviewsTotal: number;
    avgRating: number;
    storeVisitsTotal: number;
    notificationsSent30d: number;
    connections: Array<{
      platform: string;
      providerId: number;
      accountName?: string;
      active: boolean;
      followersCount?: number;
    }>;
    crmByStage: Array<{
      platform: string;
      status: string;
      funnelStage: string;
      conversationsCount: number;
    }>;
  };
  growth?: GrowthOverviewDTO;
  funnels?: {
    medicalProvidersFunnel: Array<{
      stage: string;
      count: number;
      pctOfTotal: number;
      stepConversionPct: number;
      dropoffFromPrev: number;
    }>;
    suppliersFunnel: Array<{
      stage: string;
      count: number;
      pctOfTotal: number;
      stepConversionPct: number;
      dropoffFromPrev: number;
    }>;
    consumerSalesFunnel: Array<{
      stage: string;
      count: number;
      pctOfTotal: number;
      stepConversionPct: number;
      dropoffFromPrev: number;
    }>;
    topStuckAccounts: Array<{
      segment: string;
      name: string;
      email?: string;
      phone?: string;
      stuckStage: string;
      detail?: string;
      createdAt?: string;
    }>;
  };
}
