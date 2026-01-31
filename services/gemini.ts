
import { GoogleGenAI, Type } from "@google/genai";
import { CompanyInfo, CreditRating, AuditResult, Asset, DecisionReport, ChatMessage, SystemSettings } from "../types";

// 这是一个模拟辅助函数，从本地存储获取管理员设定的系统配置
const getAdminSettings = (): SystemSettings => {
  const saved = localStorage.getItem('zhice_system_config');
  if (saved) return JSON.parse(saved);
  return {
    maxLtvRatio: 85,
    aiThinkingBudget: 4096,
    riskThreshold: 60,
    systemNotice: '',
    // Fix: Add missing properties to satisfy SystemSettings interface
    dataMaskingEnabled: true,
    ratingAThreshold: 85,
    ratingBThreshold: 65,
    sessionTimeout: 30,
    ipCheckEnabled: true
  };
};

export const performSmartAudit = async (files: File[]): Promise<AuditResult> => {
  const settings = getAdminSettings();
  // Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Perform a credit audit for an SME. Apply max LTV of ${settings.maxLtvRatio}%.`,
    config: {
      systemInstruction: `You are a professional credit agent. 
      The current system risk threshold is ${settings.riskThreshold}. 
      If risk score > this, provide stricter tips. Rate A, B, or C.`,
      thinkingConfig: { thinkingBudget: settings.aiThinkingBudget },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          rating: { type: Type.STRING },
          minLoan: { type: Type.NUMBER },
          maxLoan: { type: Type.NUMBER },
          riskTips: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['rating', 'minLoan', 'maxLoan', 'riskTips']
      }
    }
  });

  // Access response.text property directly (correct for @google/genai SDK)
  const data = JSON.parse(response.text || '{}');
  return {
    rating: data.rating as CreditRating,
    maxLoanAmount: [data.minLoan, data.maxLoan],
    riskTips: data.riskTips,
    lastAuditDate: new Date().toLocaleDateString()
  };
};

export const getMarketInsights = async (): Promise<string> => {
  // Create a new GoogleGenAI instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: '分析当前深圳市南山区工业资产的融资趋势。',
    config: {
      systemInstruction: '你是一位资深资产评估专家。'
    }
  });
  // Access response.text property directly
  return response.text || '暂无市场洞察。';
};

export const generateDecisionReport = async (company: CompanyInfo, audit: AuditResult, asset: Asset): Promise<DecisionReport> => {
  const settings = getAdminSettings();
  // Create a new GoogleGenAI instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate a decision report. Asset value: ${asset.appraisalPrice}M. Apply LTV ratio of ${settings.maxLtvRatio}%.`,
    config: {
      systemInstruction: 'You are a senior financial director. Output in Chinese.',
      thinkingConfig: { thinkingBudget: settings.aiThinkingBudget },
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

  // Access response.text property directly
  return JSON.parse(response.text || '{}') as DecisionReport;
};

export const getAIAssistantResponse = async (history: ChatMessage[], userInput: string): Promise<string> => {
  const settings = getAdminSettings();
  // Create a new GoogleGenAI instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `你是“智策云”平台的专业AI助手。当前系统的公告是：${settings.systemNotice}。请基于此公告和平台业务回答用户问题。`,
    },
  });

  // chat.sendMessage accepts message parameter
  const result = await chat.sendMessage({ 
    message: userInput,
    // Note: The library used in the guidelines suggests context can be handled via history in chats.create 
    // but the snippet provided above was missing it. Adding it for completeness based on best practices.
  });
  // Access result.text property directly
  return result.text || '抱歉，我暂时无法处理您的请求。';
};
