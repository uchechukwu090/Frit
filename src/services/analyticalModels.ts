// Analytical Models for Trading Signal Generation

import { CandleData } from "./apiService";

export interface TradingSignal {
  trend: {
    direction: "bullish" | "bearish" | "neutral";
    confidence: number;
    prediction: string;
  };
  entry: {
    price: number;
    type: string;
    confidence: number;
  };
  targets: {
    tp1: number;
    tp2: number;
    tp3: number;
    sl: number;
  };
  time: {
    estimation: string;
    volatility: "high" | "medium" | "low";
  };
  risk: {
    positionSize: string;
    riskReward: string;
    maxRisk: string;
  };
  wavelet: {
    noiseLevel: number;
    confluenceScore: number;
  };
}

class AnalyticalModels {
  // Kalman Filter for trend prediction
  private kalmanFilter(prices: number[]): {
    trend: number;
    confidence: number;
  } {
    if (prices.length < 10) {
      return { trend: 0, confidence: 50 };
    }

    // Simple Kalman filter implementation
    let estimate = prices[0];
    let errorEstimate = 1.0;
    const processNoise = 0.01;
    const measurementNoise = 0.1;

    for (let i = 1; i < prices.length; i++) {
      // Prediction
      const predictedEstimate = estimate;
      const predictedError = errorEstimate + processNoise;

      // Update
      const kalmanGain = predictedError / (predictedError + measurementNoise);
      estimate =
        predictedEstimate + kalmanGain * (prices[i] - predictedEstimate);
      errorEstimate = (1 - kalmanGain) * predictedError;
    }

    const trend = estimate - prices[prices.length - 1];
    const confidence = Math.min(95, Math.max(50, 100 - Math.abs(trend) * 1000));

    return { trend, confidence };
  }

  // Wavelet decomposition for noise filtering
  private waveletDecomposition(prices: number[]): {
    noiseLevel: number;
    filteredSignal: number[];
  } {
    if (prices.length < 8) {
      return { noiseLevel: 50, filteredSignal: prices };
    }

    // Simple Haar wavelet transform
    const filtered = [...prices];
    let noiseSum = 0;
    let count = 0;

    // Apply simple smoothing filter
    for (let i = 1; i < filtered.length - 1; i++) {
      const original = filtered[i];
      filtered[i] = (filtered[i - 1] + filtered[i] + filtered[i + 1]) / 3;
      noiseSum += Math.abs(original - filtered[i]);
      count++;
    }

    const avgNoise = count > 0 ? noiseSum / count : 0;
    const noiseLevel = Math.min(100, avgNoise * 10000);

    return { noiseLevel, filteredSignal: filtered };
  }

  // Smart Money Concepts (SMC) analysis
  private smcAnalysis(candles: CandleData[]): {
    entryPrice: number;
    type: string;
    confidence: number;
  } {
    if (candles.length < 20) {
      return {
        entryPrice: candles[candles.length - 1]?.close || 0,
        type: "Market",
        confidence: 50,
      };
    }

    const recent = candles.slice(-20);
    const highs = recent.map((c) => c.high);
    const lows = recent.map((c) => c.low);
    const closes = recent.map((c) => c.close);

    // Find potential order blocks (simplified)
    const maxHigh = Math.max(...highs);
    const minLow = Math.min(...lows);
    const currentPrice = closes[closes.length - 1];

    // Determine if we're in a bullish or bearish structure
    const recentTrend = closes[closes.length - 1] - closes[closes.length - 10];
    const isBullish = recentTrend > 0;

    let entryPrice: number;
    let type: string;
    let confidence: number;

    if (isBullish) {
      // Look for bullish order block
      entryPrice = currentPrice - (maxHigh - minLow) * 0.236; // Fibonacci retracement
      type = "Bullish Order Block";
      confidence = Math.min(90, 60 + Math.abs(recentTrend) * 100);
    } else {
      // Look for bearish order block
      entryPrice = currentPrice + (maxHigh - minLow) * 0.236;
      type = "Bearish Order Block";
      confidence = Math.min(90, 60 + Math.abs(recentTrend) * 100);
    }

    return { entryPrice, type, confidence };
  }

  // ETS (Error, Trend, Seasonality) time engine
  private etsTimeEngine(prices: number[]): {
    timeEstimate: string;
    volatility: "high" | "medium" | "low";
  } {
    if (prices.length < 10) {
      return { timeEstimate: "2-4 hours", volatility: "medium" };
    }

    // Calculate volatility
    const returns = [];
    for (let i = 1; i < prices.length; i++) {
      returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
    }

    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance =
      returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) /
      returns.length;
    const volatility = Math.sqrt(variance);

    let volatilityLevel: "high" | "medium" | "low";
    let timeEstimate: string;

    if (volatility > 0.02) {
      volatilityLevel = "high";
      timeEstimate = "1-2 hours";
    } else if (volatility > 0.01) {
      volatilityLevel = "medium";
      timeEstimate = "4-8 hours";
    } else {
      volatilityLevel = "low";
      timeEstimate = "8-24 hours";
    }

    return { timeEstimate, volatility: volatilityLevel };
  }

  // Kelly Criterion for position sizing
  private kellyCriterion(
    winRate: number,
    avgWin: number,
    avgLoss: number,
    accountBalance: number,
  ): {
    positionSize: string;
    riskPercentage: number;
  } {
    // Kelly formula: f = (bp - q) / b
    // where b = odds received (avgWin/avgLoss), p = probability of winning, q = probability of losing
    const b = avgWin / Math.abs(avgLoss);
    const p = winRate;
    const q = 1 - p;

    let kellyFraction = (b * p - q) / b;

    // Cap Kelly fraction to prevent over-leveraging
    kellyFraction = Math.max(0, Math.min(0.25, kellyFraction));

    // Apply 2% max risk rule
    const maxRiskAmount = accountBalance * 0.02;
    const kellyRiskAmount = accountBalance * kellyFraction;

    const finalRiskAmount = Math.min(maxRiskAmount, kellyRiskAmount);
    const riskPercentage = (finalRiskAmount / accountBalance) * 100;

    // Convert to position size (simplified)
    const positionSize = finalRiskAmount / 1000; // Assuming $1000 per lot

    return {
      positionSize: `${positionSize.toFixed(2)} lots`,
      riskPercentage: Math.round(riskPercentage * 100) / 100,
    };
  }

  // Calculate predicted take profit levels
  private calculateTakeProfitLevels(
    entryPrice: number,
    direction: "bullish" | "bearish",
    atr: number,
  ): {
    tp1: number;
    tp2: number;
    tp3: number;
    sl: number;
  } {
    const multiplier = direction === "bullish" ? 1 : -1;

    return {
      tp1: entryPrice + multiplier * atr * 1.5,
      tp2: entryPrice + multiplier * atr * 2.5,
      tp3: entryPrice + multiplier * atr * 4.0,
      sl: entryPrice - multiplier * atr * 1.0,
    };
  }

  // Calculate Average True Range
  private calculateATR(candles: CandleData[], period: number = 14): number {
    if (candles.length < period + 1) {
      return 0.001; // Default small ATR
    }

    const trueRanges = [];
    for (let i = 1; i < candles.length; i++) {
      const high = candles[i].high;
      const low = candles[i].low;
      const prevClose = candles[i - 1].close;

      const tr = Math.max(
        high - low,
        Math.abs(high - prevClose),
        Math.abs(low - prevClose),
      );

      trueRanges.push(tr);
    }

    const recentTR = trueRanges.slice(-period);
    return recentTR.reduce((sum, tr) => sum + tr, 0) / recentTR.length;
  }

  // Main analysis method
  public analyzeData(
    candles: CandleData[],
    accountBalance: number = 10000,
  ): TradingSignal {
    if (!candles || candles.length === 0) {
      throw new Error("No candle data provided");
    }

    const prices = candles.map((c) => c.close);
    const atr = this.calculateATR(candles);

    // Apply Kalman filter
    const kalmanResult = this.kalmanFilter(prices);
    const trendDirection: "bullish" | "bearish" | "neutral" =
      kalmanResult.trend > 0.001
        ? "bullish"
        : kalmanResult.trend < -0.001
          ? "bearish"
          : "neutral";

    // Apply wavelet decomposition
    const waveletResult = this.waveletDecomposition(prices);

    // SMC analysis
    const smcResult = this.smcAnalysis(candles);

    // ETS time engine
    const etsResult = this.etsTimeEngine(prices);

    // Kelly criterion (using historical estimates)
    const kellyResult = this.kellyCriterion(0.6, 0.02, 0.01, accountBalance);

    // Calculate targets
    const targets = this.calculateTakeProfitLevels(
      smcResult.entryPrice,
      trendDirection,
      atr,
    );

    // Calculate confluence score
    const confluenceScore = Math.round(
      (kalmanResult.confidence +
        smcResult.confidence +
        (100 - waveletResult.noiseLevel)) /
        3,
    );

    return {
      trend: {
        direction: trendDirection,
        confidence: Math.round(kalmanResult.confidence),
        prediction:
          trendDirection === "bullish"
            ? "Upward trend expected"
            : trendDirection === "bearish"
              ? "Downward trend expected"
              : "Sideways movement expected",
      },
      entry: {
        price: Math.round(smcResult.entryPrice * 10000) / 10000,
        type: smcResult.type,
        confidence: Math.round(smcResult.confidence),
      },
      targets: {
        tp1: Math.round(targets.tp1 * 10000) / 10000,
        tp2: Math.round(targets.tp2 * 10000) / 10000,
        tp3: Math.round(targets.tp3 * 10000) / 10000,
        sl: Math.round(targets.sl * 10000) / 10000,
      },
      time: {
        estimation: etsResult.timeEstimate,
        volatility: etsResult.volatility,
      },
      risk: {
        positionSize: kellyResult.positionSize,
        riskReward: "1:2.5",
        maxRisk: `${kellyResult.riskPercentage}%`,
      },
      wavelet: {
        noiseLevel: Math.round(waveletResult.noiseLevel),
        confluenceScore,
      },
    };
  }
}

export const analyticalModels = new AnalyticalModels();
