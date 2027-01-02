import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgZone } from '@angular/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { of, Subject } from 'rxjs';

import { AppModule } from '../../app.module';
import { DungeonComponent } from './dungeon.component';
import { FieldsAccessService } from '../services/fields-access.service';
import { IntervalService } from '../services/interval.service';
import { StorageService } from '../services/storage.service';

class MockEventSource {
  onmessage: ((event: MessageEvent) => void) | null = null;
  close = vi.fn();
  static instance: MockEventSource;

  constructor(readonly url: string) {
    MockEventSource.instance = this;
  }
}

describe('DungeonComponent', () => {
  let component: DungeonComponent;
  let fixture: ComponentFixture<DungeonComponent>;
  let access: any;
  let timer: Subject<number>;
  const playerData = {
    id: 'player-1',
    name: 'Hero',
    gold: 0,
    hp: 50,
    maxHp: 100,
    stamina: 40,
    maxStamina: 100,
    agility: 100,
    satiety: 50,
    maxSatiety: 100,
    statusEffects: []
  } as unknown as Player;

  beforeEach(() => {
    vi.stubGlobal('EventSource', MockEventSource);
  });

  beforeEach(() => {
    timer = new Subject<number>();
    const response = (): any => of({});
    access = {
      getPlayerInfo: vi.fn(() => of(playerData)),
      getDungeonInfo: vi.fn(() => of({ name: 'Cave', level: 2, totalFloors: 5 })),
      get: vi.fn((): any => of([])),
      top: vi.fn(response),
      down: vi.fn(response),
      right: vi.fn(response),
      left: vi.fn(response),
      downStairs: vi.fn(response),
      upStairs: vi.fn(response),
      pickUp: vi.fn((): any => of({ result: false, type: 0, message: '' })),
      attack: vi.fn(response),
      search: vi.fn(response),
      disarm: vi.fn(response),
      wait: vi.fn(response)
    };
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: FieldsAccessService, useValue: access },
        { provide: IntervalService, useValue: { getTimer: () => timer.asObservable() } },
        { provide: StorageService, useValue: { get: () => 'player-1' } }
      ]
    })
    .compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DungeonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates the rendered field when an SSE message arrives', async () => {
    fixture.autoDetectChanges();
    const data: DisplayData = { position: { x: 0, y: 0 }, data: ['@', 'G'] };

    TestBed.inject(NgZone).runOutsideAngular(() => {
      MockEventSource.instance.onmessage?.({ data: JSON.stringify(data) } as MessageEvent);
    });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('@G');
  });

  it('loads the player and dungeon information for the stored player', () => {
    expect(access.getPlayerInfo).toHaveBeenCalledWith('player-1');
    expect(access.getDungeonInfo).toHaveBeenCalledWith('player-1');
    expect(component.player.getName()).toBe('Hero');
    expect(component.level).toBe(2);
    expect(component.dungeon).toBe('Cave');
    expect(fixture.nativeElement.textContent).toContain('Cave 2階');
  });

  it('recovers the player on a timer tick and resets the status change flag', () => {
    vi.useFakeTimers();

    timer.next(1);

    expect(component.player.getHp()).toBe(51);
    expect(component.player.getStamina()).toBe(41);
    expect(component.player.getSatiety()).toBe(49);
    expect(component.statusChangeFlg).toBe(true);

    vi.advanceTimersByTime(100);

    expect(component.statusChangeFlg).toBe(false);
  });

  it.each([
    ['k', 'top'], ['8', 'top'], ['ArrowUp', 'top'],
    ['j', 'down'], ['2', 'down'], ['ArrowDown', 'down'],
    ['l', 'right'], ['6', 'right'], ['ArrowRight', 'right'],
    ['h', 'left'], ['4', 'left'], ['ArrowLeft', 'left'],
    ['a', 'attack'], ['g', 'pickUp'], ['s', 'search'], ['d', 'disarm'],
    ['<', 'upStairs'], ['>', 'downStairs'], ['.', 'wait']
  ])('dispatches the %s key to %s and refreshes the field', (key, method) => {
    const data: DisplayData = { position: { x: 0, y: 0 }, data: ['@'] };
    access.get.mockReturnValue(of([data]));
    vi.spyOn(component.player, 'isAction').mockReturnValue(true);
    vi.spyOn(console, 'log').mockImplementation(() => {});

    component.keyupEvent({ key } as KeyboardEvent);

    expect(access[method]).toHaveBeenCalledWith('player-1');
    expect(component.fieldMap[0]).toEqual(['@']);
    expect(component.statusChangeFlg).toBe(false);
  });

  it.each([
    ['k', 0.5, 1], ['j', 0.5, 1], ['l', 0.5, 1], ['h', 0.5, 1],
    ['a', 1.0, 2], ['g', 0.5, 0], ['s', 1.2, 1], ['d', 1.2, 1],
    ['<', 1.0, 0], ['>', 1.0, 0], ['.', 0.5, 0]
  ])('applies the action timing and stamina cost for %s', (key, baseInterval, staminaCost) => {
    vi.spyOn(component.player, 'isAction').mockReturnValue(true);
    const action = vi.spyOn(component.player, 'action');

    component.keyupEvent({key} as KeyboardEvent);

    expect(action).toHaveBeenCalledWith(baseInterval, staminaCost);
  });

  it('does not execute a command while the player is on cooldown', () => {
    vi.spyOn(component.player, 'isAction').mockReturnValue(false);

    component.keyupEvent({ key: 'ArrowUp' } as KeyboardEvent);

    expect(access.top).not.toHaveBeenCalled();
    expect(component.statusChangeFlg).toBe(false);
  });

  it('ignores keys that do not map to an action', () => {
    component.keyupEvent({ key: 'x' } as KeyboardEvent);

    expect(access.top).not.toHaveBeenCalled();
    expect(access.get).not.toHaveBeenCalled();
  });

  it.each([
    [{ result: true, type: 1, gold: 12, message: '' }, '12G取得しました'],
    [{ result: true, type: 2, itemName: 'Potion', message: '' }, 'Potionを取得しました'],
    [{ result: false, type: 0, message: 'NoObjectOnTheFloor' }, '床に物は落ちていません'],
    [{ result: false, type: 0, message: '' }, ''],
    [{ result: false, type: 0, message: 'Failed' }, '取得に失敗しました']
  ])('shows the appropriate pickup message for the result', (result, message) => {
    vi.spyOn(component.player, 'isAction').mockReturnValue(true);
    access.pickUp.mockReturnValue(of(result));
    vi.spyOn(console, 'log').mockImplementation(() => {});

    component.keyupEvent({ key: 'g' } as KeyboardEvent);

    expect(component.comment).toBe(message);
  });

  it('closes the SSE connection when destroyed', () => {
    const eventSource = MockEventSource.instance;

    fixture.destroy();

    expect(eventSource.close).toHaveBeenCalledOnce();
  });
});
