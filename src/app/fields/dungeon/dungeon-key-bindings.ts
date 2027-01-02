import {ActionId} from './dungeon-actions';

export type KeyBindings = Readonly<Partial<Record<string, ActionId>>>;

export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  k: 'moveUp',
  '8': 'moveUp',
  ArrowUp: 'moveUp',
  j: 'moveDown',
  '2': 'moveDown',
  ArrowDown: 'moveDown',
  l: 'moveRight',
  '6': 'moveRight',
  ArrowRight: 'moveRight',
  h: 'moveLeft',
  '4': 'moveLeft',
  ArrowLeft: 'moveLeft',
  a: 'attack',
  g: 'pickUp',
  s: 'search',
  d: 'disarm',
  '<': 'upStairs',
  '>': 'downStairs',
  '.': 'wait'
};

export function resolveActionId(key: string, keyBindings: KeyBindings): ActionId | undefined {
  return keyBindings[key];
}