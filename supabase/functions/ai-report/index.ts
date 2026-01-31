// Edge Function: AI 决策报告生成服务
// 部署: supabase functions deploy ai-report

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenAI, Type } from "npm:@google/genai@1.38.0";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ReportRequest {
    company: {
        name: string;
        creditCode: string;
        revenue: number;
        taxAmount: number;
        location: string;
        debtRatio: number;
        netProfit: number;
        employeeCount: number;
        assetTurnover: number;
    };
    audit: {
        rating: string;
        maxLoanAmount: [number, number];
    };
    asset: {
        id: string;
        title: string;
        appraisalPrice: number;
        startingPrice: number;
        type: string;
        location: string;
    };
    maxLtvRatio: number;
    aiThinkingBudget: number;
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

        const { company, audit, asset, maxLtvRatio = 85, aiThinkingBudget = 4096 }: ReportRequest = await req.json();

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Generate a comprehensive financing decision report for a Chinese SME.
        
        Company Info:
        - Name: ${company.name}
        - Revenue: ${company.revenue}M RMB
        - Debt Ratio: ${company.debtRatio}%
        - Net Profit: ${company.netProfit}M RMB
        - Employees: ${company.employeeCount}
        - Credit Rating: ${audit.rating}
        
        Asset Info:
        - Title: ${asset.title}
        - Appraisal Price: ${asset.appraisalPrice}万 RMB
        - Starting Price: ${asset.startingPrice}万 RMB
        - Type: ${asset.type}
        - Location: ${asset.location}
        
        Apply LTV ratio of ${maxLtvRatio}%.
        Calculate realistic financing structure.`,
            config: {
                systemInstruction: `You are a senior financial director at a Chinese bank. 
          Generate a professional financing decision report in Chinese.
          All currency values should be in 万 (10,000 RMB).
          Be realistic with values and calculations.`,
                thinkingConfig: { thinkingBudget: aiThinkingBudget },
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        downPayment: { type: Type.NUMBER },
                        loanAmount: { type: Type.NUMBER },
                        monthlyPayment: { type: Type.NUMBER },
                        interestRate: { type: Type.NUMBER },
                        loanTermYears: { type: Type.NUMBER },
                        totalCost: { type: Type.NUMBER },
                        revenuePressure: { type: Type.NUMBER },
                        bankMetrics: {
                            type: Type.OBJECT,
                            properties: {
                                debtServiceCoverageRatio: { type: Type.NUMBER },
                                financialHealthScore: { type: Type.NUMBER },
                                riskAdjustedReturn: { type: Type.NUMBER }
                            }
                        },
                        assetAnalysis: {
                            type: Type.OBJECT,
                            properties: {
                                marketValueEstimate: { type: Type.NUMBER },
                                liquidityScore: { type: Type.NUMBER },
                                appraisalRationality: { type: Type.STRING },
                                physicalStatus: { type: Type.STRING }
                            }
                        },
                        bankSideInfo: {
                            type: Type.OBJECT,
                            properties: {
                                acceptedBanks: { type: Type.ARRAY, items: { type: Type.STRING } },
                                typicalLTV: { type: Type.NUMBER },
                                coreRequirements: { type: Type.ARRAY, items: { type: Type.STRING } }
                            }
                        },
                        enterpriseImpact: {
                            type: Type.OBJECT,
                            properties: {
                                cashFlowEffect: { type: Type.STRING },
                                taxBenefitEstimate: { type: Type.STRING },
                                operationSupport: { type: Type.STRING }
                            }
                        },
                        serviceProviderInsights: {
                            type: Type.OBJECT,
                            properties: {
                                zhiceValueAdd: { type: Type.ARRAY, items: { type: Type.STRING } },
                                suggestedBiddingStrategy: { type: Type.STRING }
                            }
                        },
                        timeline: {
                            type: Type.OBJECT,
                            properties: {
                                bidding: { type: Type.STRING },
                                approval: { type: Type.STRING },
                                payout: { type: Type.STRING }
                            }
                        }
                    }
                }
            }
        });

        const reportData = JSON.parse(response.text || '{}');

        return new Response(
            JSON.stringify(reportData),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        );
    } catch (error) {
        console.error('AI Report Error:', error);
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500,
            }
        );
    }
});
