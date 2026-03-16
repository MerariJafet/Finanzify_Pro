import React, { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { predictCashFlow, linearRegression, getTrendLabel, DataPoint } from '../../utils/aiPrediction';
import { formatCurrency, CurrencyCode } from '../../utils/currency';

interface CashFlowPredictionProps {
  historicalData: DataPoint[];
  currency: CurrencyCode;
}

const CustomTooltip = ({ active, payload, label, currency }: any) => {
  if (!active || !payload?.length) return null;

  const predicted = payload.find((p: any) => p.dataKey === 'predicted');
  const isActual = payload[0]?.payload?.isActual;

  return (
    <div
      className="p-3 rounded-xl text-sm"
      style={{
        background: 'rgba(15,15,35,0.95)',
        border: '1px solid rgba(139,92,246,0.3)',
        backdropFilter: 'blur(20px)',
        minWidth: 160,
      }}
    >
      <p className="font-semibold text-white mb-1.5">{label}</p>
      <div className="flex items-center gap-2 mb-0.5">
        <div className="w-2 h-2 rounded-full" style={{ background: isActual ? '#6366f1' : '#8b5cf6' }} />
        <span style={{ color: 'rgba(255,255,255,0.6)' }}>{isActual ? 'Actual' : 'Predicted'}:</span>
        <span className="font-semibold text-white ml-auto">
          {formatCurrency(predicted?.value || 0, currency)}
        </span>
      </div>
      {!isActual && payload.find((p: any) => p.dataKey === 'upper') && (
        <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Range: {formatCurrency(payload.find((p: any) => p.dataKey === 'lower')?.value || 0, currency)} – {formatCurrency(payload.find((p: any) => p.dataKey === 'upper')?.value || 0, currency)}
        </p>
      )}
    </div>
  );
};

export default function CashFlowPrediction({ historicalData, currency }: CashFlowPredictionProps) {
  const predictions = useMemo(() => {
    if (historicalData.length === 0) return [];
    return predictCashFlow(historicalData, 30);
  }, [historicalData]);

  const trendInfo = useMemo(() => {
    if (historicalData.length < 2) return { label: 'Insufficient Data', color: '#6366f1' };
    const amounts = historicalData.map((d) => d.amount);
    const { slope } = linearRegression(amounts);
    return getTrendLabel(slope);
  }, [historicalData]);

  const chartData = predictions.map((p) => ({
    date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    predicted: p.predicted,
    lower: p.lower,
    upper: p.upper,
    isActual: p.isActual,
    actual: p.actual,
  }));

  // Only show every 3rd label for readability
  const tickFormatter = (value: string, index: number) => {
    return index % 5 === 0 ? value : '';
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white">AI Cash Flow</h3>
            <div
              className="px-2 py-0.5 rounded-full text-xs font-semibold"
              style={{
                background: 'rgba(139,92,246,0.2)',
                color: '#a78bfa',
                border: '1px solid rgba(139,92,246,0.3)',
              }}
            >
              AI
            </div>
          </div>
          <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
            30-day prediction — Weighted Moving Average
          </p>
        </div>
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
          style={{
            background: `${trendInfo.color}20`,
            color: trendInfo.color,
            border: `1px solid ${trendInfo.color}40`,
          }}
        >
          <span>◆</span>
          {trendInfo.label}
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="date"
              tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
              tickLine={false}
              tickFormatter={tickFormatter}
            />
            <YAxis
              tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatCurrency(v, currency).replace(/\.00$/, '')}
              width={65}
            />
            <Tooltip content={<CustomTooltip currency={currency} />} />
            {/* Confidence interval */}
            <Area
              dataKey="upper"
              stroke="none"
              fill="url(#confGrad)"
              opacity={0.4}
            />
            <Area
              dataKey="lower"
              stroke="none"
              fill="white"
              opacity={0}
            />
            {/* Actual data */}
            <Line
              dataKey="actual"
              stroke="#6366f1"
              strokeWidth={2.5}
              dot={(props: any) => {
                if (!props.payload?.isActual) return <g key={props.key} />;
                return <circle key={props.key} cx={props.cx} cy={props.cy} r={3} fill="#6366f1" />;
              }}
              activeDot={{ r: 5, fill: '#6366f1' }}
              name="Actual"
              connectNulls
            />
            {/* Predicted line */}
            <Line
              dataKey="predicted"
              stroke="#8b5cf6"
              strokeWidth={2}
              strokeDasharray="5 3"
              dot={false}
              activeDot={{ r: 4, fill: '#8b5cf6' }}
              name="Predicted"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-2">
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>
          <div className="w-3 h-0.5 rounded" style={{ background: '#6366f1' }} />
          Actual
        </div>
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>
          <div className="w-3 h-px rounded border-t-2 border-dashed border-purple-400" />
          Predicted
        </div>
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>
          <div className="w-3 h-2.5 rounded opacity-40" style={{ background: '#6366f1' }} />
          Confidence Band
        </div>
      </div>
    </div>
  );
}
