import {of} from 'rxjs';
import {describe, expect, it, vi} from 'vitest';

import {FieldsAccessService} from '../services/fields-access.service';
import {ActionId, createDungeonActions} from './dungeon-actions';

const actionCases: Array<[ActionId, number, number, string]> = [
  ['moveUp', 0.5, 1, 'top'],
  ['moveDown', 0.5, 1, 'down'],
  ['moveRight', 0.5, 1, 'right'],
  ['moveLeft', 0.5, 1, 'left'],
  ['attack', 1.0, 2, 'attack'],
  ['pickUp', 0.5, 0, 'pickUp'],
  ['search', 1.2, 1, 'search'],
  ['disarm', 1.2, 1, 'disarm'],
  ['upStairs', 1.0, 0, 'upStairs'],
  ['downStairs', 1.0, 0, 'downStairs'],
  ['wait', 0.5, 0, 'wait']
];

describe('createDungeonActions', () => {
  it.each(actionCases)('defines %s with its cost and API call', (actionId, baseInterval, staminaCost, method) => {
    const access = Object.fromEntries(
      actionCases.map(([, , , apiMethod]) => [apiMethod, vi.fn(() => of(null))])
    ) as Record<string, ReturnType<typeof vi.fn>>;
    const actions = createDungeonActions(access as unknown as FieldsAccessService);

    expect(actions[actionId]).toMatchObject({baseInterval, staminaCost});
    actions[actionId].execute('player-1').subscribe();
    expect(access[method]).toHaveBeenCalledWith('player-1');
  });
});