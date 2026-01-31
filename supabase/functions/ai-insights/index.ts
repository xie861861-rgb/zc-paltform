// Edge Function: AI 市场洞察服务
// 部署: supabase functions deploy ai-insights

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenAI } from "npm:@google/genai@1.38.0";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface InsightsRequest {
    district?: string;
    assetType?: string;
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const apiKey = Deno.env.get('GEMINI_API_KEY');
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY not configured');
        }

        const { district = '南山区', assetType = '工业' }: InsightsRequest = await req.json().catch(() => ({}));

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `分析当前深圳市${district}${assetType}资产的融资趋势。
        请提供简洁的市场洞察，包括：
        1. 当前市场整体情况
        2. 融资优势
        3. 风险提示
        4. 建议策略`,
            config: {
                systemInstruction: '你是一位资深资产评估专家，专注于深圳区域的司法资产与融资市场分析。请用简洁专业的中文回复。'
            }
        });

        return new Response(
            JSON.stringify({
                insight: response.text || '暂无市场洞察。',
                district,
                assetType,
                generatedAt: new Date().toISOString()
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        );
    } catch (error) {
        console.error('AI Insights Error:', error);
        return new Response(
            JSON.stringify({
                insight: '暂无市场洞察。',
                error: error.message
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500,
            }
        );
    }
});
