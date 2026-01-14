
import { GoogleGenAI } from "@google/genai";
import { CalculatedDailyStats, Batch } from "../types";
import { APP_CONFIG } from "../config";

export const getAIInsights = async (batch: Batch, stats: CalculatedDailyStats[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const recentStats = stats.slice(-APP_CONFIG.AI.INSIGHT_DAYS_LOOKBACK);
  
  const prompt = `
    As an expert poultry farm consultant, analyze the following performance data for a specific parental farm batch:
    Batch Name: ${batch.name}
    
    Recent Performance Data:
    ${JSON.stringify(recentStats, null, 2)}

    Provide concise evaluation of health, egg yield efficiency, and actionable recommendations.
  `;

  try {
    const response = await ai.models.generateContent({
      model: APP_CONFIG.AI.MODEL_NAME,
      contents: prompt,
    });
    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("AI Insights Error:", error);
    return "The AI consultant is currently offline.";
  }
};

export const getGlobalAIInsights = async (history: any[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Analyze full historical data provided to capture the "entire farm" context
  const farmHistory = history;
  
  const prompt = `
    As a Lead Poultry Operations Consultant specializing in ASSEL ORIGINAL BREED, perform a comprehensive GLOBAL FARM PERFORMANCE AUDIT for KATHEER PARENT.
    
    Entire Historical Farm Data (Day-by-Day):
    ${JSON.stringify(farmHistory, null, 2)}

    Please provide a detailed performance report specifically for the ASSEL ORIGINAL BREED:
    1. Breed-Specific Health Audit: Analyze population stability and mortality trends for the Assel breed across the entire history.
    2. Production Efficiency: Evaluate Assel Egg Yield percentages compared to breed-specific standard benchmarks.
    3. Nutritional ROI: Analyze aggregate feed conversion and consumption patterns for the Assel profile.
    4. Historical Growth Curve: Identify performance peaks and dips from the day-to-day data provided.
    5. Executive Action Plan: High-impact recommendations to optimize Assel breed quality, health, and farm profitability.
    
    Keep the report professional, data-driven, and authoritative.
  `;

  try {
    const response = await ai.models.generateContent({
      model: APP_CONFIG.AI.MODEL_NAME,
      contents: prompt,
    });
    return response.text || "Global insights for ASSEL ORIGINAL BREED are currently unavailable.";
  } catch (error) {
    console.error("Global AI Audit Error:", error);
    return "The AI audit systems are currently analyzing the Assel breed data. Please check back shortly.";
  }
};
