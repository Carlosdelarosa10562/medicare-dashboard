import { DailyEntry, UserSettings } from '@/types';
import { calculateDayScores } from './scoring';
import { calculateDailyEarningsBreakdown } from './earnings';

export interface TrendMetric {
  label: string;
  current7DayAvg: number;
  current30DayAvg: number;
  previous7DayAvg: number;
  previous30DayAvg: number;
  direction: 'up' | 'down' | 'flat';
}

export interface TrendInsight {
  metric: string;
  observation: string;
}

/**
 * Calculate trend metrics for all key performance indicators
 */
export function calculateTrendMetrics(entries: DailyEntry[], settings: UserSettings | null): {
  combinedScore: TrendMetric;
  dailyEarned: TrendMetric;
  medicareSales: TrendMetric;
  followUps: TrendMetric;
  workTime: TrendMetric;
} {
  // Sort entries by date descending (newest first)
  const sorted = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Get last and previous 7, 30 days
  const last7 = sorted.filter(e => {
    const d = new Date(e.date);
    const daysAgo = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
    return daysAgo <= 7;
  });

  const last30 = sorted.filter(e => {
    const d = new Date(e.date);
    const daysAgo = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
    return daysAgo <= 30;
  });

  const previous7 = sorted.filter(e => {
    const d = new Date(e.date);
    const daysAgo = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
    return daysAgo > 7 && daysAgo <= 14;
  });

  const previous30 = sorted.filter(e => {
    const d = new Date(e.date);
    const daysAgo = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
    return daysAgo > 30 && daysAgo <= 60;
  });

  // Calculate averages for each metric
  const combinedScore = calculateMetricAverage('combined', last7, previous7, last30, previous30, settings);
  const dailyEarned = calculateMetricAverage('earned', last7, previous7, last30, previous30, settings);
  const medicareSales = calculateMetricAverage('sales', last7, previous7, last30, previous30, settings);
  const followUps = calculateMetricAverage('followups', last7, previous7, last30, previous30, settings);
  const workTime = calculateMetricAverage('worktime', last7, previous7, last30, previous30, settings);

  return { combinedScore, dailyEarned, medicareSales, followUps, workTime };
}

function calculateMetricAverage(
  metric: 'combined' | 'earned' | 'sales' | 'followups' | 'worktime',
  last7: DailyEntry[],
  previous7: DailyEntry[],
  last30: DailyEntry[],
  previous30: DailyEntry[],
  settings: UserSettings | null,
): TrendMetric {
  // Extract values for the metric
  const getValue = (entry: DailyEntry): number => {
    if (metric === 'combined') {
      const scores = calculateDayScores(entry);
      return scores.combined;
    }
    if (metric === 'earned') {
      if (!settings) return 0;
      const earnings = calculateDailyEarningsBreakdown(entry, settings);
      return earnings.total;
    }
    if (metric === 'sales') {
      return entry.medicare_sales;
    }
    if (metric === 'followups') {
      return entry.callbacks_made;
    }
    if (metric === 'worktime') {
      return entry.call_time_minutes + entry.ready_time_minutes;
    }
    return 0;
  };

  const getAverage = (entries: DailyEntry[]): number => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, e) => acc + getValue(e), 0);
    return sum / entries.length;
  };

  const current7DayAvg = getAverage(last7);
  const current30DayAvg = getAverage(last30);
  const previous7DayAvg = getAverage(previous7);
  const previous30DayAvg = getAverage(previous30);

  // Determine trend direction (last 7 vs previous 7)
  let direction: 'up' | 'down' | 'flat' = 'flat';
  if (current7DayAvg > previous7DayAvg * 1.05) {
    direction = 'up';
  } else if (current7DayAvg < previous7DayAvg * 0.95) {
    direction = 'down';
  }

  return {
    label: getMetricLabel(metric),
    current7DayAvg,
    current30DayAvg,
    previous7DayAvg,
    previous30DayAvg,
    direction,
  };
}

function getMetricLabel(metric: string): string {
  const labels: Record<string, string> = {
    combined: 'Combined Score',
    earned: 'Daily Earned',
    sales: 'Medicare Sales',
    followups: 'Follow-ups',
    worktime: 'Work Time',
  };
  return labels[metric] || metric;
}

/**
 * Generate insights based on trend data
 */
export function generateTrendInsights(metrics: ReturnType<typeof calculateTrendMetrics>): TrendInsight[] {
  const insights: TrendInsight[] = [];

  // Score trend
  if (metrics.combinedScore.direction === 'up') {
    insights.push({
      metric: 'Combined Score',
      observation: 'Your score is trending up over the last 7 days. Keep this momentum.',
    });
  } else if (metrics.combinedScore.direction === 'down') {
    insights.push({
      metric: 'Combined Score',
      observation: 'Your score is trending down. Time to refocus on the fundamentals.',
    });
  }

  // Follow-ups vs Sales
  if (metrics.followUps.direction === 'down' && metrics.medicareSales.direction !== 'up') {
    insights.push({
      metric: 'Follow-ups',
      observation: 'Follow-ups are falling off. More follow-ups = more opportunities.',
    });
  }

  // Earnings vs Work Time
  if (metrics.workTime.direction === 'up' && metrics.dailyEarned.direction === 'flat') {
    insights.push({
      metric: 'Efficiency',
      observation: 'Work time is rising but earnings are flat. Focus on quality over quantity.',
    });
  }

  // Sales trend
  if (metrics.medicareSales.direction === 'up') {
    insights.push({
      metric: 'Medicare Sales',
      observation: 'Medicare sales are improving. Great execution.',
    });
  } else if (metrics.medicareSales.direction === 'down') {
    insights.push({
      metric: 'Medicare Sales',
      observation: 'Medicare sales are dipping. Check your presentation rate and close technique.',
    });
  }

  // If no insights, give a general one
  if (insights.length === 0) {
    insights.push({
      metric: 'Overall',
      observation: 'Performance is holding steady. Small improvements compound over time.',
    });
  }

  return insights;
}

// ─────────────────────────────────────────────────────────────────────────────
// DETAILED INSIGHTS & COACHING
// ─────────────────────────────────────────────────────────────────────────────

export interface DetailedInsight {
  type: 'strongest' | 'weakest' | 'priority';
  metric: string;
  trend: 'up' | 'down' | 'flat';
  whatHappening: string;
  whyMatters: string;
  whatNext: string;
}

/**
 * Generate highly detailed, coaching-oriented insights with plain English
 */
export function generateDetailedInsights(metrics: ReturnType<typeof calculateTrendMetrics>): DetailedInsight[] {
  const insights: DetailedInsight[] = [];

  // Find strongest performing metric
  const allMetrics = [
    { name: 'Combined Score', metric: metrics.combinedScore },
    { name: 'Daily Earnings', metric: metrics.dailyEarned },
    { name: 'Medicare Sales', metric: metrics.medicareSales },
    { name: 'Follow-ups', metric: metrics.followUps },
    { name: 'Work Time', metric: metrics.workTime },
  ];

  const strongestMetric = allMetrics.reduce((best, current) =>
    current.metric.direction === 'up' && current.metric.current7DayAvg > best.metric.current7DayAvg ? current : best
  );

  const weakestMetric = allMetrics.reduce((worst, current) =>
    current.metric.direction === 'down' ? current : worst
  );

  // Strongest insight
  if (strongestMetric.metric.direction === 'up') {
    insights.push({
      type: 'strongest',
      metric: strongestMetric.name,
      trend: 'up',
      whatHappening: `${strongestMetric.name} is rising week over week`,
      whyMatters: 'Consistent growth shows that your effort is paying off and building momentum',
      whatNext: 'Keep doing what you are doing - maintain the same habits and intensity'
    });
  }

  // Weakest insight
  if (weakestMetric.metric.direction === 'down') {
    let whyMatters = '';
    let whatNext = '';

    if (weakestMetric.name === 'Follow-ups') {
      whyMatters = 'Follow-ups nurture leads and increase your chances of future sales and commissions';
      whatNext = 'Add 2-3 more follow-ups per day. Set a daily follow-up goal and stick to it';
    } else if (weakestMetric.name === 'Daily Earnings') {
      whyMatters = 'Income directly reflects your productivity and conversion quality';
      whatNext = 'Boost Medicare sales consistency. Check your close rate and presentation quality';
    } else if (weakestMetric.name === 'Medicare Sales') {
      whyMatters = 'More sales mean more income today and more follow-up opportunities tomorrow';
      whatNext = 'Review your close technique. Are you qualifying leads and asking for the sale?';
    } else if (weakestMetric.name === 'Combined Score') {
      whyMatters = 'Your score reflects execution quality. Slipping scores signal burned-out or careless days';
      whatNext = 'Get back to basics: effort, focus, and quality in every call';
    } else {
      whyMatters = 'This metric drives your performance and results';
      whatNext = 'Investigate what changed and adjust your approach';
    }

    insights.push({
      type: 'weakest',
      metric: weakestMetric.name,
      trend: 'down',
      whatHappening: `${weakestMetric.name} is dropping`,
      whyMatters,
      whatNext
    });
  }

  // Priority insight based on correlation
  if (metrics.workTime.direction === 'up' && metrics.combinedScore.direction === 'flat') {
    insights.push({
      type: 'priority',
      metric: 'Efficiency',
      trend: 'flat',
      whatHappening: 'You are working more but your score is not going up',
      whyMatters: 'More work hours should lead to higher scores. If not, there is a quality issue',
      whatNext: 'Work smarter, not just harder. Focus on conversion quality and call efficiency'
    });
  } else if (metrics.dailyEarned.direction === 'down' && metrics.medicareSales.direction === 'flat') {
    insights.push({
      type: 'priority',
      metric: 'Earnings',
      trend: 'down',
      whatHappening: 'Your earnings are falling even though sales are steady',
      whyMatters: 'This means SPIFF or ancillary premiums are dropping—you need consistent effort',
      whatNext: 'Work more hours, close more deals, or sell ancillary products to boost daily earnings'
    });
  } else if (metrics.followUps.direction === 'down') {
    insights.push({
      type: 'priority',
      metric: 'Follow-ups',
      trend: 'down',
      whatHappening: 'You are doing fewer follow-ups',
      whyMatters: 'Follow-ups turn interested leads into sales. Skipping them hurts future income',
      whatNext: 'Schedule 2-3 follow-up calls every morning. Make it non-negotiable'
    });
  } else if (metrics.combinedScore.direction === 'down') {
    insights.push({
      type: 'priority',
      metric: 'Performance',
      trend: 'down',
      whatHappening: 'Your overall score is sliding',
      whyMatters: 'Score drops signal fatigue, lost focus, or change in approach',
      whatNext: 'Reset: Get on calls, stay on script, maintain energy, and focus on quality'
    });
  } else {
    insights.push({
      type: 'priority',
      metric: 'Momentum',
      trend: 'up',
      whatHappening: 'You are maintaining solid performance across the board',
      whyMatters: 'Consistency compounds - small daily improvements build big results',
      whatNext: 'Keep the same routine, habits, and intensity. Don\'t change what\'s working'
    });
  }

  return insights;
}

// ─────────────────────────────────────────────────────────────────────────────
// PACE CALCULATIONS
// ─────────────────────────────────────────────────────────────────────────────

export interface PaceStatus {
  status: 'improving' | 'holding' | 'declining';
  summary: string;
  reason: string;
  action: string;
}

/**
 * Calculate cumulative earnings status for the current month
 * Returns plain English status, not percentages or vague terms
 */
export function calculateEarningsStatus(
  entries: DailyEntry[],
  settings: UserSettings | null,
): PaceStatus {
  if (!settings) return { 
    status: 'holding', 
    summary: 'Your earnings are holding steady',
    reason: 'Settings not available yet',
    action: 'Check your settings'
  };

  const now = new Date();
  const currentMonthEntries = entries.filter(e => {
    const d = new Date(e.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  if (currentMonthEntries.length < 2) {
    return {
      status: 'holding',
      summary: 'Your earnings are building',
      reason: 'Not enough data yet to see a trend',
      action: 'Keep logging entries to track progress'
    };
  }

  // Get first half vs second half of month
  const midpoint = Math.floor(currentMonthEntries.length / 2);
  const firstHalf = currentMonthEntries.slice(0, midpoint);
  const secondHalf = currentMonthEntries.slice(midpoint);

  const getAvgEarnings = (batch: DailyEntry[]) => {
    if (batch.length === 0) return 0;
    return batch.reduce((sum, entry) => {
      const breakdown = calculateDailyEarningsBreakdown(entry, settings);
      return sum + breakdown.total;
    }, 0) / batch.length;
  };

  const avgFirstHalf = getAvgEarnings(firstHalf);
  const avgSecondHalf = getAvgEarnings(secondHalf);

  let status: 'improving' | 'holding' | 'declining' = 'holding';
  let summary = 'Your earnings are holding steady';
  let reason = 'Your daily earnings are consistent';
  let action = 'Keep the pace consistent through month-end';

  if (avgSecondHalf > avgFirstHalf * 1.1) {
    status = 'improving';
    summary = 'Your earnings are growing';
    reason = 'You are earning more per day as the month progresses';
    action = 'Great momentum - keep multiplying Medicare sales and SPIFF consistency';
  } else if (avgSecondHalf < avgFirstHalf * 0.9) {
    status = 'declining';
    summary = 'Your earnings are falling';
    reason = 'Your daily earnings are dropping';
    action = 'Boost Medicare sales and work consistency to reverse this';
  }

  return { status, summary, reason, action };
}

/**
 * Calculate score status for the current month
 * Returns plain English status
 */
export function calculateScoreStatus(entries: DailyEntry[]): PaceStatus {
  const now = new Date();
  const currentMonthEntries = entries.filter(e => {
    const d = new Date(e.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  if (currentMonthEntries.length < 2) {
    return {
      status: 'holding',
      summary: 'Your score is building',
      reason: 'Not enough data yet to see a trend',
      action: 'Keep executing daily—scores improve with consistency'
    };
  }

  // Get first half vs second half of month
  const midpoint = Math.floor(currentMonthEntries.length / 2);
  const firstHalf = currentMonthEntries.slice(0, midpoint);
  const secondHalf = currentMonthEntries.slice(midpoint);

  const getAvgScore = (batch: DailyEntry[]) => {
    if (batch.length === 0) return 0;
    return batch.reduce((sum, entry) => {
      const scores = calculateDayScores(entry);
      return sum + scores.combined;
    }, 0) / batch.length;
  };

  const avgFirstHalf = getAvgScore(firstHalf);
  const avgSecondHalf = getAvgScore(secondHalf);

  let status: 'improving' | 'holding' | 'declining' = 'holding';
  let summary = 'Your score is holding steady';
  let reason = 'Your performance is consistent day-to-day';
  let action = 'Focus on small daily wins to push higher';

  if (avgSecondHalf > avgFirstHalf * 1.05) {
    status = 'improving';
    summary = 'Your score is improving';
    reason = 'You are executing better as the month goes on';
    action = 'Keep the same habits that are working - consistency is key';
  } else if (avgSecondHalf < avgFirstHalf * 0.95) {
    status = 'declining';
    summary = 'Your score is slipping';
    reason = 'You are not maintaining the early-month execution';
    action = 'Reset on effort, quality, and call handling fundamentals';
  }

  return { status, summary, reason, action };
}
