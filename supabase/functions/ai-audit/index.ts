// Edge Function: AI 资质预审服务
// 部署: supabase functions deploy ai-audit

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenAI, Type } from "npm:@google/genai@1.38.0";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AuditRequest {
    companyInfo?: {
        name: string;
        creditCode?: string;
        revenue?: number;
    };
    maxLtvRatio: number;
    riskThreshold: number;
    aiThinkingBudget: number;
}

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const apiKey = Deno.env.get('GEMINI_API_KEY');
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY not configured');
        }

        const requestData: AuditRequest = await req.json();
        const { maxLtvRatio = 85, riskThreshold = 60, aiThinkingBudget = 4096, companyInfo } = requestData;

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Perform a credit audit for an SME. 
        Company: ${companyInfo?.name || 'Unknown'}
        Apply max LTV of ${maxLtvRatio}%.
        Generate a realistic credit rating (A, B, or C) and loan amount range.`,
            config: {
                systemInstruction: `You are a professional credit agent for Chinese SME financing. 
          The current system risk threshold is ${riskThreshold}. 
          If risk score > this threshold, provide stricter tips. 
          Rate A (excellent), B (good), or C (needs improvement).
          Always respond in Chinese.`,
                thinkingConfig: { thinkingBudget: aiThinkingBudget },
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        rating: { type: Type.STRING, description: 'Credit rating: A, B, or C' },
                        minLoan: { type: Type.NUMBER, description: 'Minimum loan amount in 万 (10,000 RMB)' },
                        maxLoan: { type: Type.NUMBER, description: 'Maximum loan amount in 万 (10,000 RMB)' },
                        riskTips: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: 'Risk assessment tips in Chinese'
                        }
                    },
                    required: ['rating', 'minLoan', 'maxLoan', 'riskTips']
                }
            }
        });

        const data = JSON.parse(response.text || '{}');

        return new Response(
            JSON.stringify({
                rating: data.rating,
                maxLoanAmount: [data.minLoan, data.maxLoan],
                riskTips: data.riskTips,
                lastAuditDate: new Date().toLocaleDateString('zh-CN')
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        );
    } catch (error) {
        console.error('AI Audit Error:', error);
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500,
            }
        );
    }
});
