import {Observable} from 'rxjs';
import {FieldsAccessService} from '../services/fields-access.service';

export type ActionId =
  | 'moveUp'
  | 'moveDown'
  | 'moveRight'
  | 'moveLeft'
  | 'attack'
  | 'pickUp'
  | 'search'
  | 'disarm'
  | 'upStairs'
  | 'downStairs'
  | 'wait';

export interface ActionDefinition {
  baseInterval: number;
  staminaCost: number;
  execute: (playerId: string) => Observable<unknown>;
}

export function createDungeonActions(access: FieldsAccessService): Record<ActionId, ActionDefinition> {
  return {
    moveUp: {baseInterval: 0.5, staminaCost: 1, execute: id => access.top(id)},
    moveDown: {baseInterval: 0.5, staminaCost: 1, execute: id => access.down(id)},
    moveRight: {baseInterval: 0.5, staminaCost: 1, execute: id => access.right(id)},
    moveLeft: {baseInterval: 0.5, staminaCost: 1, execute: id => access.left(id)},
    attack: {baseInterval: 1.0, staminaCost: 2, execute: id => access.attack(id)},
    pickUp: {baseInterval: 0.5, staminaCost: 0, execute: id => access.pickUp(id)},
    search: {baseInterval: 1.2, staminaCost: 1, execute: id => access.search(id)},
    disarm: {baseInterval: 1.2, staminaCost: 1, execute: id => access.disarm(id)},
    upStairs: {baseInterval: 1.0, staminaCost: 0, execute: id => access.upStairs(id)},
    downStairs: {baseInterval: 1.0, staminaCost: 0, execute: id => access.downStairs(id)},
    wait: {baseInterval: 0.5, staminaCost: 0, execute: id => access.wait(id)}
  };
}