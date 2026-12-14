import { aggregateShoppingItems, getWeekDates, getWeekStart } from './planner-utils';

describe('planner utilities', () => {
  it('starts the week on Monday for dates throughout the week', () => {
    expect(getWeekStart(new Date(2026, 11, 14))).toBe('2026-12-14');
    expect(getWeekStart(new Date(2026, 11, 20))).toBe('2026-12-14');
    expect(getWeekDates('2026-12-14')).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20'
    ]);
  });

  it('combines matching ingredients but keeps different units separate', () => {
    const items = aggregateShoppingItems([
      { name: 'Tomato', quantity: 2, unit: 'pcs', category: 'Produce' },
      { name: 'tomato', quantity: 3, unit: 'pcs', category: 'produce' },
      { name: 'Tomato', quantity: 1, unit: 'kg', category: 'Produce' }
    ]);

    expect(items).toEqual([
      {
        key: '["tomato","kg","produce"]',
        name: 'Tomato',
        quantity: 1,
        unit: 'kg',
        category: 'Produce'
      },
      {
        key: '["tomato","pcs","produce"]',
        name: 'Tomato',
        quantity: 5,
        unit: 'pcs',
        category: 'Produce'
      }
    ]);
  });
});
