/** Recall on every day, not only day 90, which falls 3 days after a Fibonacci review and 35 after an exponential one. */
const { RetentionModel } = require('./algorithms');
const MEMORIES = 4000, DAYS = 120, SHOWN = [30, 60, 90, 120];

for (const algorithm of ['fibonacci', 'exponential']) {
  const model = new RetentionModel(algorithm), sums = new Array(DAYS + 1).fill(0), reviewDays = new Set();
  for (let i = 0; i < MEMORIES; i++) {
    let memory = { baseStrength: 0.4 + Math.random() * 0.4, reviewCount: 0 };
    for (let day = 1; day <= DAYS; day++) {
      if ((memory.nextReviewDay || 1) <= day) {
        memory = model.review(memory, model.attemptRecall(memory, day).recalled, day);
        reviewDays.add(day);
      }
      sums[day] += model.calculateRetention(day - (memory.lastReviewDay || 0), memory.reviewCount, memory.baseStrength);
    }
  }
  const percent = total => `${(total / MEMORIES * 100).toFixed(0)}%`;
  const average = sums.slice(1, 91).reduce((a, b) => a + b) / 90;
  console.log(`${algorithm}: reviews on days ${[...reviewDays].join(', ')}`);
  console.log(`  ${SHOWN.map(day => `day ${day}: ${percent(sums[day])}`).join(', ')}, average of days 1-90: ${percent(average)}`);
}
