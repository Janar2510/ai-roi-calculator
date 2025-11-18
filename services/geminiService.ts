
import { GoogleGenAI } from '@google/genai';
import type { CalculationInputs, CalculationResults, IndustryBenchmark } from '../types';

const formatCurrency = (value: number, language: 'en' | 'et') => {
    const locale = language === 'et' ? 'et-EE' : 'en-US';
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
};

export async function getAnalysis(inputs: CalculationInputs, results: CalculationResults, benchmark: IndustryBenchmark | null, t: any, language: 'en' | 'et'): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const { initialCost, annualCost, numEmployees, hoursPerWeek, hourlyWage, timeSavings, annualRevenue, revenueIncrease, industry, customIndustry } = inputs;
  const { roi, totalAnnualGain, netFirstYearGain } = results;

  const industryName = industry === 'custom' ? customIndustry : t[industry];

  let prompt = `
${t.promptPreamble}

**${t.promptFinancialInputs}**
- ${t.promptInitialCost}: ${formatCurrency(initialCost, language)}
- ${t.promptAnnualCost}: ${formatCurrency(annualCost, language)}
- ${t.promptEmployeesImpacted}: ${numEmployees}
- ${t.promptHoursSaved}: ${(hoursPerWeek * (timeSavings / 100)).toFixed(1)}
- ${t.promptHourlyWage}: ${formatCurrency(hourlyWage, language)}
- ${t.promptCurrentRevenue}: ${formatCurrency(annualRevenue, language)}
- ${t.promptRevenueIncrease}: ${revenueIncrease}%

**${t.promptCalculatedResults}**
- ${t.promptTotalAnnualGain}: ${formatCurrency(totalAnnualGain, language)}
- ${t.promptFirstYearNetGain}: ${formatCurrency(netFirstYearGain, language)}
- ${t.promptFirstYearROI}: ${isFinite(roi) ? `${roi.toFixed(0)}%` : 'Infinite'}
`;

  if (benchmark) {
    prompt += `
**${t.promptIndustryBenchmarks}**
- ${t.promptIndustry}: ${industryName}
- ${t.promptAvgROI}: ${benchmark.avgROI}%
- ${t.promptAvgTimeSavings}: ${benchmark.avgTimeSavings}%
- ${t.promptAvgRevenueIncrease}: ${benchmark.avgRevenueIncrease}%
`;
  } else {
    prompt += `
**${t.promptIndustryInformation}**
- ${t.promptIndustry}: ${industryName}
`;
  }
  
  prompt += `
**${t.promptTask}**
${benchmark ? t.promptInstructions : t.promptInstructionsNoBenchmark}
`;

  prompt += `
### ${t.promptExecutiveSummary}

### ${t.promptKeyStrengths}

### ${t.promptPotentialRisks}
`;

  if (benchmark) {
    prompt += `
### ${t.promptBenchmarkAnalysis}`;
  }
  
  prompt += `
### ${t.promptImplementationSuggestions}

### ${t.promptNextSteps}
`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get analysis from Gemini. Please check your API key and connection.");
  }
}
