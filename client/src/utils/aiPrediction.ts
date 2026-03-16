export interface DataPoint {
  date: string;
  amount: number;
}

export interface PredictionPoint {
  date: string;
  predicted: number;
  lower: number;
  upper: number;
  isActual?: boolean;
  actual?: number;
}

export function weightedMovingAverage(data: number[], weights?: number[]): number {
  if (data.length === 0) return 0;
  const w = weights || data.map((_, i) => i + 1);
  const totalWeight = w.reduce((a, b) => a + b, 0);
  const weighted = data.reduce((sum, val, i) => sum + val * w[i], 0);
  return weighted / totalWeight;
}

export function linearRegression(data: number[]): { slope: number; intercept: number; r2: number } {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: data[0] || 0, r2: 0 };

  const x = Array.from({ length: n }, (_, i) => i);
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = data.reduce((a, b) => a + b, 0) / n;

  let ssxx = 0;
  let ssxy = 0;
  let ssyy = 0;

  for (let i = 0; i < n; i++) {
    ssxx += (x[i] - meanX) ** 2;
    ssxy += (x[i] - meanX) * (data[i] - meanY);
    ssyy += (data[i] - meanY) ** 2;
  }

  const slope = ssxy / ssxx;
  const intercept = meanY - slope * meanX;
  const r2 = ssyy === 0 ? 1 : ssxy ** 2 / (ssxx * ssyy);

  return { slope, intercept, r2 };
}

export function calculateStdDev(data: number[]): number {
  if (data.length === 0) return 0;
  const mean = data.reduce((a, b) => a + b, 0) / data.length;
  const variance = data.reduce((sum, val) => sum + (val - mean) ** 2, 0) / data.length;
  return Math.sqrt(variance);
}

export function predictCashFlow(
  historicalData: DataPoint[],
  daysAhead: number = 30
): PredictionPoint[] {
  if (historicalData.length < 3) {
    // Not enough data
    const today = new Date();
    return Array.from({ length: daysAhead }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() + i + 1);
      return {
        date: date.toISOString().split('T')[0],
        predicted: 0,
        lower: 0,
        upper: 0,
      };
    });
  }

  // Group data by week for smoother predictions
  const amounts = historicalData.map((d) => d.amount);
  const regression = linearRegression(amounts);
  const stdDev = calculateStdDev(amounts);

  // Use last N points for WMA
  const lookback = Math.min(7, amounts.length);
  const recentData = amounts.slice(-lookback);
  const wmaBase = weightedMovingAverage(recentData);

  // Build actual data points
  const result: PredictionPoint[] = historicalData.slice(-14).map((d, i) => ({
    date: d.date,
    predicted: d.amount,
    actual: d.amount,
    lower: d.amount,
    upper: d.amount,
    isActual: true,
  }));

  // Generate predictions
  const lastDate = new Date(historicalData[historicalData.length - 1].date);
  const n = amounts.length;

  for (let i = 1; i <= daysAhead; i++) {
    const futureDate = new Date(lastDate);
    futureDate.setDate(futureDate.getDate() + i);

    // Blend WMA with trend
    const trendValue = regression.intercept + regression.slope * (n + i - 1);
    const blendFactor = Math.min(regression.r2, 0.7); // Cap R² influence
    const predicted = wmaBase * (1 - blendFactor) + trendValue * blendFactor;

    // Confidence interval widens with time
    const confidenceFactor = 1 + (i / daysAhead) * 0.5;
    const margin = stdDev * 1.645 * confidenceFactor; // 90% CI

    result.push({
      date: futureDate.toISOString().split('T')[0],
      predicted: Math.max(0, Math.round(predicted * 100) / 100),
      lower: Math.max(0, Math.round((predicted - margin) * 100) / 100),
      upper: Math.max(0, Math.round((predicted + margin) * 100) / 100),
      isActual: false,
    });
  }

  return result;
}

export function aggregateByMonth(transactions: { date: string; amount: number; type: string }[]): DataPoint[] {
  const monthlyMap = new Map<string, number>();

  for (const t of transactions) {
    const month = t.date.substring(0, 7); // YYYY-MM
    const current = monthlyMap.get(month) || 0;
    monthlyMap.set(month, current + (t.type === 'income' ? t.amount : -t.amount));
  }

  return Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date: `${date}-01`, amount }));
}

export function getTrendLabel(slope: number): { label: string; color: string } {
  if (slope > 50) return { label: 'Strong Growth', color: '#10b981' };
  if (slope > 10) return { label: 'Moderate Growth', color: '#34d399' };
  if (slope > -10) return { label: 'Stable', color: '#6366f1' };
  if (slope > -50) return { label: 'Slight Decline', color: '#f59e0b' };
  return { label: 'Declining', color: '#f43f5e' };
}
