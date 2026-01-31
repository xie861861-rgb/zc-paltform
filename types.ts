
export enum CreditRating {
  A = 'A',
  B = 'B',
  C = 'C'
}

export enum TaskStatus {
  PENDING = '待处理',
  PROCESSING = 'AI识别中',
  COMPLETED = '已完成',
  REJECTED = '已驳回'
}

export type AdminRole = 'SUPER_ADMIN' | 'OPERATOR' | 'DATA_ANALYST' | 'CUSTOMER_SERVICE' | 'LEGAL';

// 定义原子权限点
export type PermissionPoint = 
  | 'VIEW_DASHBOARD' 
  | 'MANAGE_RBAC' 
  | 'SYNC_DATA' 
  | 'PUBLISH_ASSET' 
  | 'CONFIG_ALGO' 
  | 'VIEW_AUDIT' 
  | 'LEGAL_REVIEW' 
  | 'SYSTEM_ROOT';

export interface AdminUser {
  id: string;
  name: string;
  role: AdminRole;
  email: string;
  status: 'ONLINE' | 'OFFLINE' | 'SUSPENDED';
  lastLogin: string;
  ipWhitelist: string[];
}

export interface AuditLog {
  id: string;
  adminId: string;
  action: string;
  module: string;
  ip: string;
  timestamp: string;
  details: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface DataSource {
  id: string;
  platform: '阿里法拍' | '京东法拍' | '深圳法院' | '其他';
  name: string;
  status: 'active' | 'error' | 'syncing';
  lastSync: string;
  recordCount: number;
}

export interface SystemSettings {
  maxLtvRatio: number;
  aiThinkingBudget: number;
  riskThreshold: number;
  systemNotice: string;
  dataMaskingEnabled: boolean;
  ratingAThreshold: number;
  ratingBThreshold: number;
  sessionTimeout: number; // 新增：金融级会话超时（分钟）
  ipCheckEnabled: boolean; // 新增：IP白名单强制校验
}

// Added missing CompanyInfo interface
export interface CompanyInfo {
  name: string;
  creditCode: string;
  revenue: number;
  taxAmount: number;
  location: string;
  debtRatio: number;
  netProfit: number;
  employeeCount: number;
  assetTurnover: number;
}

// Added missing AuditResult interface
export interface AuditResult {
  rating: CreditRating;
  maxLoanAmount: [number, number];
  riskTips: string[];
  lastAuditDate: string;
}

// Added missing DecisionReport interface
export interface DecisionReport {
  downPayment: number;
  loanAmount: number;
  monthlyPayment: number;
  interestRate: number;
  loanTermYears: number;
  totalCost: number;
  revenuePressure: number;
  bankMetrics: {
    debtServiceCoverageRatio: number;
    financialHealthScore: number;
    riskAdjustedReturn: number;
  };
  assetAnalysis: {
    marketValueEstimate: number;
    liquidityScore: number;
    appraisalRationality: string;
    physicalStatus: string;
  };
  bankSideInfo: {
    acceptedBanks: string[];
    typicalLTV: number;
    coreRequirements: string[];
  };
  enterpriseImpact: {
    cashFlowEffect: string;
    taxBenefitEstimate: string;
    operationSupport: string;
  };
  serviceProviderInsights: {
    zhiceValueAdd: string[];
    suggestedBiddingStrategy: string;
  };
  timeline: {
    bidding: string;
    approval: string;
    payout: string;
  };
}

// Added missing ChatMessage interface
export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface Asset {
  id: string;
  title: string;
  location: string;
  district: string;
  type: '住宅' | '商业' | '工业';
  area: number;
  startingPrice: number;
  appraisalPrice: number;
  netFinancingSpace: number;
  estimatedPeriod: string;
  url: string;
  advantage: string;
  riskTip: string;
  description: string;
  isPublished?: boolean;
  riskLevel: '低' | '中' | '高';
}

export interface User {
  id: string;
  companyName: string;
  phone: string;
  isLoggedIn: boolean;
  role: 'USER' | 'ADMIN' | 'BANK';
  adminRole?: AdminRole;
}
