// Supabase 数据库类型定义

export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export interface Database {
    public: {
        Tables: {
            users: {
                Row: {
                    id: string;
                    email: string;
                    phone: string | null;
                    company_name: string;
                    credit_code: string | null;
                    role: 'USER' | 'ADMIN' | 'BANK';
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    email: string;
                    phone?: string | null;
                    company_name: string;
                    credit_code?: string | null;
                    role?: 'USER' | 'ADMIN' | 'BANK';
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    email?: string;
                    phone?: string | null;
                    company_name?: string;
                    credit_code?: string | null;
                    role?: 'USER' | 'ADMIN' | 'BANK';
                    updated_at?: string;
                };
            };
            admin_users: {
                Row: {
                    id: string;
                    user_id: string;
                    name: string;
                    admin_role: 'SUPER_ADMIN' | 'OPERATOR' | 'DATA_ANALYST' | 'CUSTOMER_SERVICE' | 'LEGAL';
                    status: 'ONLINE' | 'OFFLINE' | 'SUSPENDED';
                    last_login: string | null;
                    ip_whitelist: string[];
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    name: string;
                    admin_role: 'SUPER_ADMIN' | 'OPERATOR' | 'DATA_ANALYST' | 'CUSTOMER_SERVICE' | 'LEGAL';
                    status?: 'ONLINE' | 'OFFLINE' | 'SUSPENDED';
                    last_login?: string | null;
                    ip_whitelist?: string[];
                    created_at?: string;
                };
                Update: {
                    name?: string;
                    admin_role?: 'SUPER_ADMIN' | 'OPERATOR' | 'DATA_ANALYST' | 'CUSTOMER_SERVICE' | 'LEGAL';
                    status?: 'ONLINE' | 'OFFLINE' | 'SUSPENDED';
                    last_login?: string | null;
                    ip_whitelist?: string[];
                };
            };
            assets: {
                Row: {
                    id: string;
                    title: string;
                    location: string;
                    district: string;
                    type: '住宅' | '商业' | '工业';
                    area: number;
                    starting_price: number;
                    appraisal_price: number;
                    net_financing_space: number;
                    estimated_period: string;
                    url: string | null;
                    advantage: string | null;
                    risk_tip: string | null;
                    description: string | null;
                    risk_level: '低' | '中' | '高';
                    is_published: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    title: string;
                    location: string;
                    district: string;
                    type: '住宅' | '商业' | '工业';
                    area: number;
                    starting_price: number;
                    appraisal_price: number;
                    net_financing_space: number;
                    estimated_period: string;
                    url?: string | null;
                    advantage?: string | null;
                    risk_tip?: string | null;
                    description?: string | null;
                    risk_level?: '低' | '中' | '高';
                    is_published?: boolean;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    title?: string;
                    location?: string;
                    district?: string;
                    type?: '住宅' | '商业' | '工业';
                    area?: number;
                    starting_price?: number;
                    appraisal_price?: number;
                    net_financing_space?: number;
                    estimated_period?: string;
                    url?: string | null;
                    advantage?: string | null;
                    risk_tip?: string | null;
                    description?: string | null;
                    risk_level?: '低' | '中' | '高';
                    is_published?: boolean;
                    updated_at?: string;
                };
            };
            audit_results: {
                Row: {
                    id: string;
                    user_id: string;
                    rating: 'A' | 'B' | 'C';
                    min_loan_amount: number;
                    max_loan_amount: number;
                    risk_tips: string[];
                    audit_date: string;
                    raw_ai_response: Json | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    rating: 'A' | 'B' | 'C';
                    min_loan_amount: number;
                    max_loan_amount: number;
                    risk_tips?: string[];
                    audit_date?: string;
                    raw_ai_response?: Json | null;
                    created_at?: string;
                };
                Update: {
                    rating?: 'A' | 'B' | 'C';
                    min_loan_amount?: number;
                    max_loan_amount?: number;
                    risk_tips?: string[];
                    raw_ai_response?: Json | null;
                };
            };
            decision_reports: {
                Row: {
                    id: string;
                    user_id: string;
                    asset_id: string;
                    report_data: Json;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    asset_id: string;
                    report_data: Json;
                    created_at?: string;
                };
                Update: {
                    report_data?: Json;
                };
            };
            system_settings: {
                Row: {
                    id: string;
                    key: string;
                    value: Json;
                    updated_at: string;
                    updated_by: string | null;
                };
                Insert: {
                    id?: string;
                    key: string;
                    value: Json;
                    updated_at?: string;
                    updated_by?: string | null;
                };
                Update: {
                    value?: Json;
                    updated_at?: string;
                    updated_by?: string | null;
                };
            };
            audit_logs: {
                Row: {
                    id: string;
                    admin_id: string;
                    action: string;
                    module: string;
                    ip: string | null;
                    details: string | null;
                    risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    admin_id: string;
                    action: string;
                    module: string;
                    ip?: string | null;
                    details?: string | null;
                    risk_level?: 'LOW' | 'MEDIUM' | 'HIGH';
                    created_at?: string;
                };
                Update: never;
            };
            subscriptions: {
                Row: {
                    id: string;
                    user_id: string;
                    subscription_type: string;
                    keywords: string[];
                    is_active: boolean;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    subscription_type: string;
                    keywords?: string[];
                    is_active?: boolean;
                    created_at?: string;
                };
                Update: {
                    subscription_type?: string;
                    keywords?: string[];
                    is_active?: boolean;
                };
            };
        };
        Views: {};
        Functions: {};
        Enums: {};
    };
}

// 便捷类型导出
export type User = Database['public']['Tables']['users']['Row'];
export type AdminUser = Database['public']['Tables']['admin_users']['Row'];
export type Asset = Database['public']['Tables']['assets']['Row'];
export type AuditResult = Database['public']['Tables']['audit_results']['Row'];
export type DecisionReport = Database['public']['Tables']['decision_reports']['Row'];
export type SystemSetting = Database['public']['Tables']['system_settings']['Row'];
export type AuditLog = Database['public']['Tables']['audit_logs']['Row'];
export type Subscription = Database['public']['Tables']['subscriptions']['Row'];
