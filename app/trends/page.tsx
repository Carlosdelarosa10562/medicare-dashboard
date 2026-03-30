'use client';

import { useMonthEntries } from '@/hooks/useMonthEntries';
import { useSettings } from '@/hooks/useSettings';
import { calculateTrendMetrics, generateTrendInsights, generateDetailedInsights, calculateEarningsStatus, calculateScoreStatus } from '@/lib/trends';
import { calculateDayScores } from '@/lib/scoring';
import { calculateDailyEarningsBreakdown } from '@/lib/earnings';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar, ReferenceLine, Tooltip } from 'recharts';

interface DetailedScoreDataPoint {
  date: string;
  label: string;
  score: number;
  effort: number;
  performance: number;
}

interface DetailedEarningsDataPoint {
  date: string;
  label: string;
  earned: number;
  salary: number;
  spiff: number;
  ancillary: number;
}

interface CumulativeEarningsDataPoint {
  date: string;
  label: string;
  cumulative: number;
  daily: number;
  cumulativeSalary: number;
  cumulativeSpiff: number;
  cumulativeAncillary: number;
}

// Custom tooltip components
function ScoreTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload as DetailedScoreDataPoint;
    return (
      <div className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3 shadow-lg">
        <p className="text-xs font-semibold text-white">{data.label}</p>
        <p className="text-sm text-blue-400 font-bold mt-1">Combined Score: {data.score}</p>
        <p className="text-xs text-gray-400 mt-1">Effort: {data.effort}</p>
        <p className="text-xs text-gray-400">Performance: {data.performance}</p>
      </div>
    );
  }
  return null;
}

function EarningsTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload as DetailedEarningsDataPoint;
    return (
      <div className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3 shadow-lg">
        <p className="text-xs font-semibold text-white">{data.label}</p>
        <p className="text-sm text-green-400 font-bold mt-1">Total Daily Earned: ${Math.round(data.earned)}</p>
        <p className="text-xs text-gray-400 mt-1">Salary: ${Math.round(data.salary)}</p>
        <p className="text-xs text-gray-400">SPIFF: ${Math.round(data.spiff)}</p>
        <p className="text-xs text-gray-400">Ancillary Premium: ${Math.round(data.ancillary)}</p>
      </div>
    );
  }
  return null;
}

function CumulativeTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload as CumulativeEarningsDataPoint;
    return (
      <div className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] p-3 shadow-lg">
        <p className="text-xs font-semibold text-white">{data.label}</p>
        <p className="text-sm text-amber-400 font-bold mt-1">Cumulative Earned: ${Math.round(data.cumulative)}</p>
        <p className="text-xs text-gray-400 mt-1">Earned That Day: ${Math.round(data.daily)}</p>
        <p className="text-xs text-gray-500 mt-2 border-t border-[#2a2a2a] pt-2">Cumulative Breakdown:</p>
        <p className="text-xs text-gray-400 mt-1">Salary: ${Math.round(data.cumulativeSalary)}</p>
        <p className="text-xs text-gray-400">SPIFF: ${Math.round(data.cumulativeSpiff)}</p>
        <p className="text-xs text-gray-400">Ancillary Premium: ${Math.round(data.cumulativeAncillary)}</p>
      </div>
    );
  }
  return null;
}

function transformDetailedScoreData(entries: any[]): DetailedScoreDataPoint[] {
  const byDate: { [key: string]: any[] } = {};

  entries.forEach((entry) => {
    if (!entry.date) return;
    if (!byDate[entry.date]) byDate[entry.date] = [];
    byDate[entry.date].push(entry);
  });

  return Object.entries(byDate)
    .map(([date, dayEntries]) => {
      const dayScores = dayEntries.map(e => calculateDayScores(e));
      const avgCombined = dayScores.reduce((a, b) => a + b.combined, 0) / dayScores.length;
      const avgEffort = dayScores.reduce((a, b) => a + b.effort.total, 0) / dayScores.length;
      const avgPerformance = dayScores.reduce((a, b) => a + b.performance.total, 0) / dayScores.length;

      return {
        date,
        label: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: Math.round(avgCombined),
        effort: Math.round(avgEffort),
        performance: Math.round(avgPerformance),
      };
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

function transformDetailedEarningsData(entries: any[], settings: any): DetailedEarningsDataPoint[] {
  const byDate: { [key: string]: DetailedEarningsDataPoint } = {};

  entries.forEach((entry) => {
    if (!entry.date) return;
    const breakdown = calculateDailyEarningsBreakdown(entry, settings);
    byDate[entry.date] = {
      date: entry.date,
      label: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      earned: breakdown.total,
      salary: breakdown.salary,
      spiff: breakdown.spiff,
      ancillary: breakdown.ancillary,
    };
  });

  return Object.values(byDate).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

function transformCumulativeEarningsData(entries: any[], settings: any): CumulativeEarningsDataPoint[] {
  const byDate: { [key: string]: CumulativeEarningsDataPoint } = {};
  let cumulativeTotal = 0;
  let cumulativeSalary = 0;
  let cumulativeSpiff = 0;
  let cumulativeAncillary = 0;

  const sorted = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  sorted.forEach((entry) => {
    if (!entry.date) return;
    const breakdown = calculateDailyEarningsBreakdown(entry, settings);
    cumulativeTotal += breakdown.total;
    cumulativeSalary += breakdown.salary;
    cumulativeSpiff += breakdown.spiff;
    cumulativeAncillary += breakdown.ancillary;

    byDate[entry.date] = {
      date: entry.date,
      label: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      cumulative: cumulativeTotal,
      daily: breakdown.total,
      cumulativeSalary,
      cumulativeSpiff,
      cumulativeAncillary,
    };
  });

  return Object.values(byDate);
}

export default function TrendsPage() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const { entries: thisMonthEntries } = useMonthEntries(currentYear, currentMonth);
  const { entries: lastMonthEntries } = useMonthEntries(
    currentMonth === 0 ? currentYear - 1 : currentYear,
    currentMonth === 0 ? 11 : currentMonth - 1
  );
  const { entries: twoMonthsAgoEntries } = useMonthEntries(
    currentMonth <= 1 ? currentYear - 1 : currentYear,
    currentMonth <= 1 ? currentMonth + 10 : currentMonth - 2
  );

  const allEntries = [...thisMonthEntries, ...lastMonthEntries, ...twoMonthsAgoEntries];
  const { settings } = useSettings();

  // Calculate trends and insights
  const metrics = calculateTrendMetrics(allEntries, settings);
  const insights = generateTrendInsights(metrics);
  const detailedInsights = generateDetailedInsights(metrics);
  const earningsStatus = calculateEarningsStatus(thisMonthEntries, settings);
  const scoreStatus = calculateScoreStatus(thisMonthEntries);

  // Prepare detailed graph data
  const scoreData = transformDetailedScoreData(allEntries);
  const earningsData = transformDetailedEarningsData(allEntries, settings);
  const cumulativeData = transformCumulativeEarningsData(thisMonthEntries, settings);

  // Calculate summary values
  const combined7DayAvg = Math.round(metrics.combinedScore.current7DayAvg);
  const combined30DayAvg = Math.round(metrics.combinedScore.current30DayAvg);
  const projectedMonthlyComp = metrics.dailyEarned.current30DayAvg * 30;


  return (
    <div className="flex flex-col gap-6 px-4 pb-10 pt-16">
      {/* Header */}
      <div className="pt-2">
        <p className="text-xs text-gray-600 uppercase tracking-widest">Weekly Analysis</p>
        <p className="text-2xl font-bold text-white">Your Performance</p>
        <p className="text-xs text-gray-500 mt-1">See what's working and where to improve</p>
      </div>

      {/* Summary Card with Status */}
      <div className="rounded-xl border border-[#2a2a2a] bg-gradient-to-br from-blue-900/10 to-[#141414] px-4 py-5">
        <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">This Month's Status</p>

        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">7-Day Avg</p>
            <p className="text-2xl font-black text-white tabular-nums">{combined7DayAvg}</p>
            <p className="text-[10px] text-gray-600 mt-0.5">pts</p>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">30-Day Avg</p>
            <p className="text-2xl font-black text-white tabular-nums">{combined30DayAvg}</p>
            <p className="text-[10px] text-gray-600 mt-0.5">pts</p>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">Trend</p>
            <p className={`text-2xl font-bold ${
              metrics.combinedScore.direction === 'up' ? 'text-green-400' : metrics.combinedScore.direction === 'down' ? 'text-red-400' : 'text-gray-400'
            }`}>
              {metrics.combinedScore.direction === 'up' ? '↑' : metrics.combinedScore.direction === 'down' ? '↓' : '→'}
            </p>
            <p className="text-[10px] text-gray-600 mt-0.5 capitalize">{metrics.combinedScore.direction}</p>
          </div>
        </div>

        <div className="border-t border-[#2a2a2a] pt-4 space-y-4">
          <div className="rounded-lg bg-[#1e1e1e] px-3 py-3">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">SCORE</p>
            <p className={`text-sm font-semibold mb-1 ${
              scoreStatus.status === 'improving' ? 'text-green-400' : scoreStatus.status === 'declining' ? 'text-red-400' : 'text-gray-300'
            }`}>
              {scoreStatus.summary}
            </p>
            <p className="text-xs text-gray-500 mb-2">{scoreStatus.reason}</p>
            <p className="text-xs text-gray-400 italic">{scoreStatus.action}</p>
          </div>

          <div className="rounded-lg bg-[#1e1e1e] px-3 py-3">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">EARNINGS</p>
            <p className={`text-sm font-semibold mb-1 ${
              earningsStatus.status === 'improving' ? 'text-green-400' : earningsStatus.status === 'declining' ? 'text-red-400' : 'text-gray-300'
            }`}>
              {earningsStatus.summary}
            </p>
            <p className="text-xs text-gray-500 mb-2">{earningsStatus.reason}</p>
            <p className="text-xs text-gray-400 italic">{earningsStatus.action}</p>
          </div>
        </div>
      </div>

      {/* Graphs with Enhanced Tooltips */}

      {/* Combined Score Graph */}
      {scoreData.length > 0 && (
        <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] px-4 py-5">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">Combined Score Over Time</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={scoreData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="label" stroke="#666" style={{ fontSize: '12px' }} />
              <YAxis domain={[0, 100]} stroke="#666" style={{ fontSize: '12px' }} />
              <Tooltip content={<ScoreTooltip />} cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }} />
              <ReferenceLine y={75} stroke="#666" strokeDasharray="5 5" label={{ value: 'Target: 75', position: 'right', fill: '#999', fontSize: 10 }} />
              <Line type="monotone" dataKey="score" stroke="#3b82f6" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Daily Earnings Graph */}
      {earningsData.length > 0 && (
        <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] px-4 py-5">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">Daily Earnings</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={earningsData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="label" stroke="#666" style={{ fontSize: '12px' }} />
              <YAxis stroke="#666" style={{ fontSize: '12px' }} />
              <Tooltip content={<EarningsTooltip />} cursor={{ fill: 'rgba(16, 185, 129, 0.1)' }} />
              <Bar dataKey="earned" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Cumulative Earnings Graph */}
      {cumulativeData.length > 0 && (
        <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] px-4 py-5">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">Cumulative Earnings (This Month)</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={cumulativeData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="label" stroke="#666" style={{ fontSize: '12px' }} />
              <YAxis stroke="#666" style={{ fontSize: '12px' }} />
              <Tooltip content={<CumulativeTooltip />} cursor={{ fill: 'rgba(245, 158, 11, 0.1)' }} />
              <Line type="monotone" dataKey="cumulative" stroke="#f59e0b" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Detailed Insights Section */}
      <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] px-4 py-5">
        <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">Coaching Insights</p>

        <div className="space-y-4">
          {detailedInsights.map((insight, i) => {
            const bgColor = insight.type === 'strongest' ? 'from-green-900/20 to-[#1e1e1e]' : 
                           insight.type === 'weakest' ? 'from-red-900/20 to-[#1e1e1e]' : 
                           'from-blue-900/20 to-[#1e1e1e]';
            const borderColor = insight.type === 'strongest' ? 'border-green-600' : 
                              insight.type === 'weakest' ? 'border-red-600' : 
                              'border-blue-600';
            const typeLabel = insight.type === 'strongest' ? '↑ STRENGTH' : 
                            insight.type === 'weakest' ? '↓ OPPORTUNITY' : 
                            '⚡ PRIORITY';

            return (
              <div key={i} className={`rounded-lg bg-gradient-to-r ${bgColor} px-4 py-3 border-l-2 ${borderColor}`}>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">{typeLabel}: {insight.metric}</p>
                
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-widest">What's happening</p>
                    <p className="text-gray-100 mt-0.5">{insight.whatHappening}</p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-widest">Why it matters</p>
                    <p className="text-gray-100 mt-0.5">{insight.whyMatters}</p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-widest">What to do next</p>
                    <p className="text-gray-100 mt-0.5">{insight.whatNext}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="space-y-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Your Key Metrics</p>
          <p className="text-xs text-gray-500">These five areas drive your performance and income. Track them daily.</p>
        </div>

        <TrendCard
          metric={metrics.combinedScore}
          unit="pts"
        />
        <TrendCard
          metric={metrics.dailyEarned}
          unit="$"
        />
        <TrendCard
          metric={metrics.medicareSales}
          unit="sales"
        />
        <TrendCard
          metric={metrics.followUps}
          unit="follow-ups"
        />
        <TrendCard
          metric={metrics.workTime}
          unit="min"
        />
      </div>

      {/* Footer Note */}
      <p className="text-xs text-gray-500 text-center pb-4">
        💡 Use these insights to improve daily. Small consistent changes compound into big results.
      </p>
    </div>
  );
}

function TrendCard({ metric, unit }: { metric: any; unit: string }) {
  const isMoney = unit === '$';
  const formatValue = (val: number) => {
    if (isMoney) return `$${Math.round(val)}`;
    if (unit === 'min') return `${Math.round(val)}m`;
    return Math.round(val * 10) / 10;
  };

  // Define "why it matters" for each metric
  const getWhyItMatters = (): string => {
    if (metric.label === 'Combined Score') return 'Your score reflects execution quality. It drives all your results.';
    if (metric.label === 'Daily Earned') return 'This is your direct income from work. Higher earnings come from sales, effort, and consistency.';
    if (metric.label === 'Medicare Sales') return 'More sales mean more income today and more follow-up opportunities tomorrow.';
    if (metric.label === 'Follow-ups') return 'Follow-ups convert interested leads into sales. More follow-ups = more future income.';
    if (metric.label === 'Work Time') return 'More quality work time creates more selling opportunities and higher income potential.';
    return '';
  };

  return (
    <div className="rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-4 py-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-white">{metric.label}</p>
          <p className="text-xs text-gray-400 mt-1">{getWhyItMatters()}</p>
        </div>

        <div className="text-right">
          <p className={`text-2xl font-bold ${
            metric.direction === 'up' ? 'text-green-400' : metric.direction === 'down' ? 'text-red-400' : 'text-gray-400'
          }`}>
            {metric.direction === 'up' ? '↑' : metric.direction === 'down' ? '↓' : '→'}
          </p>
        </div>
      </div>

      <div className="border-t border-[#2a2a2a] pt-2">
        <p className="text-xs text-gray-400">7-day avg: {formatValue(metric.current7DayAvg)} | 30-day avg: {formatValue(metric.current30DayAvg)}</p>
      </div>
    </div>
  );
}
