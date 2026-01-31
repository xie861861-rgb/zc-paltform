// Edge Function: AI 聊天助手服务
// 部署: supabase functions deploy ai-chat

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenAI } from "npm:@google/genai@1.38.0";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChatRequest {
    message: string;
    history?: Array<{ role: 'user' | 'model'; content: string }>;
    systemNotice?: string;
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

        const { message, history = [], systemNotice = '' }: ChatRequest = await req.json();

        const ai = new GoogleGenAI({ apiKey });

        const chat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            config: {
                systemInstruction: `你是"智策云"平台的专业AI助手，专注于为中小微企业提供融资咨询服务。
          
          你的职责包括：
          1. 解答企业融资相关问题
          2. 介绍智策云平台的服务流程
          3. 提供资产配置建议
          4. 解释资质预审流程
          
          ${systemNotice ? `当前系统公告：${systemNotice}` : ''}
          
          请始终保持专业、友好的态度，使用中文回复。`,
            },
            history: history.map(h => ({
                role: h.role,
                parts: [{ text: h.content }]
            }))
        });

        const result = await chat.sendMessage({ message });

        return new Response(
            JSON.stringify({
                response: result.text || '抱歉，我暂时无法处理您的请求。',
                success: true
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        );
    } catch (error) {
        console.error('AI Chat Error:', error);
        return new Response(
            JSON.stringify({
                response: '抱歉，系统繁忙，请稍后再试。',
                success: false,
                error: error.message
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500,
            }
        );
    }
});
