import { SERVICES } from './data.js';

export function matchServices({ need, budget, when }) {
  return SERVICES.map((s) => {
    let score = 0;
    const why = [];
    if (s.zone === need) { score += 50; why.push('match.whyZone'); }
    if (s.price <= budget) { score += 30; why.push('match.whyBudget'); }
    else score -= Math.min(20, Math.round(((s.price - budget) / budget) * 20));
    if (s.when === when || s.when === 'anytime') { score += 20; why.push('match.whyTime'); }
    return { ...s, score, why };
  })
    .filter((s) => s.score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
