// API 服务层 - 封装后端调用
import { supabase, isMockMode } from '../lib/supabase';

// Supabase Functions URL
const FUNCTIONS_URL = import.meta.env.VITE_SUPABASE_URL
    ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`
    : '';

// 获取系统配置
export const getSystemSettings = async () => {
    if (isMockMode) {
        return {
            maxLtvRatio: 85,
            aiThinkingBudget: 4096,
            riskThreshold: 60,
            systemNotice: '当前深圳区域政策向好。',
            dataMaskingEnabled: true,
            ratingAThreshold: 85,
            ratingBThreshold: 65,
            sessionTimeout: 30,
            ipCheckEnabled: true
        };
    }

    const { data, error } = await supabase
        .from('system_settings')
        .select('key, value');

    if (error) throw error;

    const settings: Record<string, any> = {};
    if (data) {
        for (const item of data) {
            settings[item.key as string] = typeof item.value === 'string'
                ? JSON.parse(item.value as string)
                : item.value;
        }
    }
    return settings;
};

// ========================================
// 资产相关 API
// ========================================

interface AssetData {
    id: string;
    title: string;
    location: string;
    district: string;
    type: string;
    area: number;
    starting_price: number;
    appraisal_price: number;
    net_financing_space: number;
    estimated_period: string;
    url: string | null;
    advantage: string | null;
    risk_tip: string | null;
    description: string | null;
    risk_level: string;
    is_published: boolean;
}

const transformAsset = (a: AssetData) => ({
    id: a.id,
    title: a.title,
    location: a.location,
    district: a.district,
    type: a.type as '住宅' | '商业' | '工业',
    area: a.area,
    startingPrice: a.starting_price,
    appraisalPrice: a.appraisal_price,
    netFinancingSpace: a.net_financing_space,
    estimatedPeriod: a.estimated_period,
    url: a.url || '#',
    advantage: a.advantage || '',
    riskTip: a.risk_tip || '',
    description: a.description || '',
    riskLevel: a.risk_level as '低' | '中' | '高',
    isPublished: a.is_published
});

export const getAssets = async (filters?: { district?: string; type?: string }) => {
    if (isMockMode) {
        const { MOCK_ASSETS } = await import('../constants');
        let assets = [...MOCK_ASSETS];
        if (filters?.district && filters.district !== '全部') {
            assets = assets.filter(a => a.district === filters.district);
        }
        if (filters?.type && filters.type !== '全部') {
            assets = assets.filter(a => a.type === filters.type);
        }
        return assets;
    }

    let query = supabase
        .from('assets')
        .select('*')
        .eq('is_published', true);

    if (filters?.district && filters.district !== '全部') {
        query = query.eq('district', filters.district);
    }
    if (filters?.type && filters.type !== '全部') {
        query = query.eq('type', filters.type);
    }

    const { data, error } = await query;
    if (error) throw error;

    return (data as AssetData[] || []).map(transformAsset);
};

export const getAssetById = async (id: string) => {
    if (isMockMode) {
        const { MOCK_ASSETS } = await import('../constants');
        return MOCK_ASSETS.find(a => a.id === id) || null;
    }

    const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;

    if (!data) return null;

    return transformAsset(data as AssetData);
};

// ========================================
// AI 服务 API (通过 Edge Functions)
// ========================================

export const callAIAudit = async (companyInfo?: { name: string; creditCode?: string; revenue?: number }) => {
    if (isMockMode || !FUNCTIONS_URL) {
        // 使用原有的直接调用方式作为fallback
        const { performSmartAudit } = await import('./gemini');
        return performSmartAudit([]);
    }

    const settings = await getSystemSettings();

    const response = await fetch(`${FUNCTIONS_URL}/ai-audit`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token || ''}`
        },
        body: JSON.stringify({
            companyInfo,
            maxLtvRatio: settings.maxLtvRatio,
            riskThreshold: settings.riskThreshold,
            aiThinkingBudget: settings.aiThinkingBudget
        })
    });

    if (!response.ok) {
        throw new Error('AI Audit failed');
    }

    return response.json();
};

export const callAIReport = async (
    company: any,
    audit: any,
    asset: any
) => {
    if (isMockMode || !FUNCTIONS_URL) {
        const { generateDecisionReport } = await import('./gemini');
        return generateDecisionReport(company, audit, asset);
    }

    const settings = await getSystemSettings();

    const response = await fetch(`${FUNCTIONS_URL}/ai-report`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token || ''}`
        },
        body: JSON.stringify({
            company,
            audit,
            asset: {
                id: asset.id,
                title: asset.title,
                appraisalPrice: asset.appraisalPrice,
                startingPrice: asset.startingPrice,
                type: asset.type,
                location: asset.location
            },
            maxLtvRatio: settings.maxLtvRatio,
            aiThinkingBudget: settings.aiThinkingBudget
        })
    });

    if (!response.ok) {
        throw new Error('AI Report generation failed');
    }

    return response.json();
};

export const callAIChat = async (
    message: string,
    history: Array<{ role: 'user' | 'model'; content: string }>
) => {
    if (isMockMode || !FUNCTIONS_URL) {
        const { getAIAssistantResponse } = await import('./gemini');
        return getAIAssistantResponse(history, message);
    }

    const settings = await getSystemSettings();

    const response = await fetch(`${FUNCTIONS_URL}/ai-chat`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token || ''}`
        },
        body: JSON.stringify({
            message,
            history: history.slice(-10),
            systemNotice: settings.systemNotice
        })
    });

    if (!response.ok) {
        throw new Error('AI Chat failed');
    }

    const data = await response.json();
    return data.response;
};

export const callAIInsights = async (district?: string, assetType?: string) => {
    if (isMockMode || !FUNCTIONS_URL) {
        const { getMarketInsights } = await import('./gemini');
        return getMarketInsights();
    }

    const response = await fetch(`${FUNCTIONS_URL}/ai-insights`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token || ''}`
        },
        body: JSON.stringify({ district, assetType })
    });

    if (!response.ok) {
        throw new Error('AI Insights failed');
    }

    const data = await response.json();
    return data.insight;
};

// ========================================
// 用户数据 API
// ========================================

export const saveAuditResult = async (result: any) => {
    if (isMockMode) {
        localStorage.setItem('zhice_last_audit', JSON.stringify(result));
        return result;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
        .from('audit_results')
        .insert({
            user_id: user.id,
            rating: result.rating,
            min_loan_amount: result.maxLoanAmount[0],
            max_loan_amount: result.maxLoanAmount[1],
            risk_tips: result.riskTips,
            raw_ai_response: result
        })
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const saveDecisionReport = async (assetId: string, reportData: any) => {
    if (isMockMode) {
        const reports = JSON.parse(localStorage.getItem('zhice_reports') || '[]');
        reports.push({ assetId, reportData, createdAt: new Date().toISOString() });
        localStorage.setItem('zhice_reports', JSON.stringify(reports));
        return reportData;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
        .from('decision_reports')
        .insert({
            user_id: user.id,
            asset_id: assetId,
            report_data: reportData
        })
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const getUserDashboardData = async () => {
    if (isMockMode) {
        return {
            auditResults: [],
            reports: [],
            subscriptions: []
        };
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const [auditResults, reports, subscriptions] = await Promise.all([
        supabase.from('audit_results').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('decision_reports').select('*, assets(title)').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('subscriptions').select('*').eq('user_id', user.id).eq('is_active', true)
    ]);

    return {
        auditResults: auditResults.data || [],
        reports: reports.data || [],
        subscriptions: subscriptions.data || []
    };
};
