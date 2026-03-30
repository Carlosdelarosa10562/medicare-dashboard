import { DailyEntry, DayScores, ScoreItem } from '@/types';
import { APP_CONFIG } from '@/config/app.config';

// ─────────────────────────────────────────────────────────────────────────────
// Coaching Insight — Structured feedback: insight, improvement, action, quote
// ─────────────────────────────────────────────────────────────────────────────

export interface CoachingInsight {
  dailyInsight: string;
  mainImprovement: string;
  nextDayAction: string;
  motivationalQuote: string;
}

export function generateCoachingInsight(
  entry: DailyEntry,
  scores: DayScores,
): CoachingInsight {
  const {
    call_time_minutes,
    ready_time_minutes,
    calls_taken,
    callbacks_made,
    medicare_presentations,
    ancillary_presentations,
    medicare_sales,
    ancillary_sales,
    stayed_focused,
    handled_objections,
  } = entry;

  const { effort, performance, combined } = scores;
  const totalWorkMinutes = call_time_minutes + ready_time_minutes;
  const totalPresentations = medicare_presentations + ancillary_presentations;
  const totalSales = medicare_sales + ancillary_sales;
  const effortScore = effort.total;
  const perfScore = performance.total;
  const callbackRate = calls_taken > 0 ? callbacks_made / calls_taken : 0;
  const presentationRate = calls_taken > 0 ? totalPresentations / calls_taken : 0;
  const closeRate = totalPresentations > 0 ? totalSales / totalPresentations : 0;

  // Generate daily insight (1-2 sentences summarizing the day)
  const dailyInsight = generateDailyInsight(
    effortScore,
    perfScore,
    totalWorkMinutes,
    calls_taken,
    totalPresentations,
    callbackRate,
    stayed_focused,
  );

  // Identify main improvement area (1 focused recommendation)
  const mainImprovement = identifyMainImprovement(
    effortScore,
    perfScore,
    calls_taken,
    callbackRate,
    medicare_presentations,
    ancillary_presentations,
    totalSales,
    stayed_focused,
    handled_objections,
  );

  // Generate actionable next-day focus
  const nextDayAction = generateNextDayAction(mainImprovement, callbackRate, totalSales);

  // Pick motivational quote based on performance
  const motivationalQuote = selectMotivationalQuote(combined, effortScore, perfScore);

  return {
    dailyInsight,
    mainImprovement,
    nextDayAction,
    motivationalQuote,
  };
}

function generateDailyInsight(
  effortScore: number,
  perfScore: number,
  totalWorkMinutes: number,
  callsTaken: number,
  totalPresentations: number,
  callbackRate: number,
  stayedFocused: number,
): string {
  const effortStrong = effortScore >= 75;
  const perfStrong = perfScore >= 75;
  const focusStrong = stayedFocused >= 7;

  // Both strong
  if (effortStrong && perfStrong) {
    if (callbackRate < 0.4) {
      return 'Strong effort and conversions today. Build on this momentum by managing follow-ups better.';
    }
    return 'Balanced strong day with solid effort and performance.';
  }

  // High effort, lower performance (conversion issue)
  if (effortStrong && !perfStrong) {
    if (callbackRate < 0.3) {
      return 'Strong effort, but low follow-up rate limiting your presentation volume.';
    }
    if (totalPresentations === 0 && callsTaken > 0) {
      return 'Great work time logged but zero presentations. Need to convert calls into opportunities.';
    }
    return 'Strong effort, but conversions could improve. Focus on quality over quantity.';
  }

  // High performance, lower effort (efficiency issue)
  if (!effortStrong && perfStrong) {
    if (totalWorkMinutes < 300) {
      return 'High performance on limited activity. Imagine results with more volume.';
    }
    return 'Good close rate, but more work time could mean more opportunities.';
  }

  // Both low
  if (effortScore < 50 && perfScore < 50) {
    return 'Low activity and inconsistent performance. Today is a reset — tomorrow, focus on volume.';
  }

  // Medium effort
  if (!focusStrong) {
    return 'Solid day overall, but focus was off. Mental clarity will unlock more wins.';
  }

  return 'Decent day. Small improvements in focus or follow-ups could shift the needle.';
}

function identifyMainImprovement(
  effortScore: number,
  perfScore: number,
  callsTaken: number,
  callbackRate: number,
  medicarePresent: number,
  ancillaryPresent: number,
  totalSales: number,
  stayedFocused: number,
  handledObjections: number,
): string {
  const totalPresent = medicarePresent + ancillaryPresent;
  const presentationRate = callsTaken > 0 ? totalPresent / callsTaken : 0;
  const closeRate = totalPresent > 0 ? totalSales / totalPresent : 0;

  // Focus issues
  if (stayedFocused <= 5) {
    return 'Stay mentally focused during calls.';
  }

  // Low follow-up rate prevents volume
  if (callbackRate < 0.3 && callsTaken > 5) {
    return 'Increase follow-up rate — more follow-ups = more Medicare presentations.';
  }

  // Low presentation rate given the calls
  if (presentationRate < 0.5 && callsTaken > 5) {
    return 'Turn more calls into Medicare presentations.';
  }

  // Low close rate but good presentation volume
  if (closeRate < 0.4 && totalPresent > 3) {
    return 'Improve objection handling to close more presentations.';
  }

  // Objection handling weak
  if (handledObjections <= 5 && callsTaken > 3) {
    return 'Strengthen objection handling skills.';
  }

  // Low activity overall
  if (callsTaken <= 10) {
    return 'Increase call volume to create more opportunities.';
  }

  // Low Medicare focus
  if (medicarePresent === 0 && callsTaken > 0) {
    return 'Prioritize Medicare presentations in your conversations.';
  }

  // Effort/performance balance
  if (effortScore < 60) {
    return 'Bring more energy and effort to your day.';
  }

  if (perfScore < 60) {
    return 'Focus on quality over activity — refine your approach.';
  }

  return 'Consistency is the next edge — build on today.';
}

function generateNextDayAction(
  mainImprovement: string,
  callbackRate: number,
  totalSales: number,
): string {
  if (mainImprovement.includes('follow-up')) {
    const target = Math.ceil(10 * callbackRate) + 2;
    return `Tomorrow, aim for ${target}+ follow-ups to increase your pipeline.`;
  }

  if (mainImprovement.includes('Medicare presentation')) {
    return 'Tomorrow, set a goal: turn 50% of your calls into Medicare discussions.';
  }

  if (mainImprovement.includes('objection')) {
    return 'Tomorrow, practice handling common objections before your first call.';
  }

  if (mainImprovement.includes('focused')) {
    return 'Tomorrow, take a 5-min reset between each call section.';
  }

  if (mainImprovement.includes('call volume')) {
    return 'Tomorrow, challenge yourself to 15+ calls by noon.';
  }

  if (mainImprovement.includes('energy')) {
    return 'Tomorrow, start with 10 minutes of movement or focus work.';
  }

  return 'Tomorrow, apply one small tweak to today and measure the difference.';
}

function selectMotivationalQuote(
  combinedScore: number,
  effortScore: number,
  perfScore: number,
): string {
  const quotes = [
    'Discipline beats mood.',
    'Win the day, then repeat.',
    'Consistency creates killers.',
    'Pressure builds closers.',
    'Small actions, big results.',
    'Day by day, better and better.',
    'Excellence is the habit.',
    'Trust the process.',
    'Growth is the goal.',
  ];

  // Pick based on performance
  if (combinedScore >= 85) {
    return 'Consistency creates killers.';
  }

  if (effortScore >= 80 && perfScore < 70) {
    return 'Sharpen your aim — effort is there.';
  }

  if (effortScore < 70 && perfScore >= 75) {
    return 'Small actions, big results.';
  }

  if (combinedScore >= 70) {
    return 'Day by day, better and better.';
  }

  if (combinedScore >= 55) {
    return 'Trust the process.';
  }

  // Lower performance
  const lowerQuotes = [
    'Discipline beats mood.',
    'Win the day, then repeat.',
    'Growth is the goal.',
    'Tomorrow is a fresh start.',
  ];

  return lowerQuotes[Math.floor(Math.random() * lowerQuotes.length)];
}

// ─────────────────────────────────────────────────────────────────────────────
// Coaching Summary — 1–2 sentences based on score patterns
// ─────────────────────────────────────────────────────────────────────────────

export function generateCoachingSummary(entry: DailyEntry, scores: DayScores): string {
  const { effort, performance, combined } = scores;

  // Find lowest-scoring item in each category
  const worstEffort = [...effort.items].sort((a, b) => a.pct - b.pct)[0];
  const worstPerf = [...performance.items].sort((a, b) => a.pct - b.pct)[0];
  const bestPerf = [...performance.items].sort((a, b) => b.pct - a.pct)[0];

  const label = getLabel(combined);
  const effortGap = effort.total < 70;
  const perfGap = performance.total < 70;

  // Elite day
  if (combined >= 90) {
    const strength = bestPerf.label.toLowerCase();
    return `Elite day. ${capitalize(strength)} and ${worstEffort.pct > 0.85 ? 'work time' : 'effort'} both excellent. Keep this standard.`;
  }

  // Strong but specific weakness
  if (combined >= 80) {
    return `${label} day. Main gap: ${worstItem(worstEffort, worstPerf)}.`;
  }

  // Solid — identify the bigger drag
  if (combined >= 70) {
    if (effortGap && !perfGap) return `Solid performance. Effort held you back — focus on ${worstEffort.label.toLowerCase()}.`;
    if (!effortGap && perfGap) return `Solid effort. Weak execution — push ${worstPerf.label.toLowerCase()}.`;
    return `Solid but uneven. Biggest gap: ${worstItem(worstEffort, worstPerf)}.`;
  }

  // Weak
  if (combined >= 60) {
    if (effortGap && perfGap) return `Weak across the board. Start by fixing ${worstEffort.label.toLowerCase()}, then ${worstPerf.label.toLowerCase()}.`;
    if (effortGap) return `Effort dragged the score. ${worstEffort.label} needs work — target ${effortTarget(worstEffort, entry)}.`;
    return `Effort was there. Execution fell short — ${worstPerf.label.toLowerCase()} was the biggest miss.`;
  }

  // Off Track
  return `Off track today. Reset tomorrow: hit at least ${APP_CONFIG.scoring.effort.callsTaken.target} calls and ${APP_CONFIG.scoring.performance.medicareSales.target} Medicare sales.`;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function worstItem(effortItem: ScoreItem, perfItem: ScoreItem): string {
  // whichever has a lower pct is the bigger miss
  if (effortItem.pct <= perfItem.pct) return `${effortItem.label.toLowerCase()} (effort)`;
  return `${perfItem.label.toLowerCase()} (performance)`;
}

function effortTarget(item: ScoreItem, _entry: DailyEntry): string {
  const cfg = APP_CONFIG.scoring.effort;
  switch (item.label) {
    case 'Work Time':   return `${cfg.workTime.targetHours}h of work time`;
    case 'Calls Taken': return `${cfg.callsTaken.target} calls`;
    case 'Callbacks':   return `${cfg.callbacks.target} callbacks`;
    case 'Quality':     return 'higher quality ratings';
    default:            return item.label.toLowerCase();
  }
}

function getLabel(score: number): string {
  for (const tier of APP_CONFIG.labels) {
    if (score >= tier.min) return tier.label;
  }
  return 'Off Track';
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
