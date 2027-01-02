import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { FieldsAccessService } from './fields-access.service';

describe('FieldsAccessService', () => {
  let service: FieldsAccessService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(FieldsAccessService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('gets the current field data for a player', () => {
    const data = [{ name: 'Goblin', type: 'enemy' }];

    service.get('player-1').subscribe(result => expect(result).toEqual(data));

    const request = httpTestingController.expectOne('/api/fields/player-1/now');
    expect(request.request.method).toBe('GET');
    request.flush(data);
  });

  it('gets dungeon information for a player', () => {
    const data = { name: 'Cave', level: 2 };

    service.getDungeonInfo('player-1').subscribe(result => expect(result).toEqual(data));

    const request = httpTestingController.expectOne('api/fields/player-1/info');
    expect(request.request.method).toBe('GET');
    request.flush(data);
  });

  it.each([
    ['top', (userId: string) => service.top(userId)],
    ['down', (userId: string) => service.down(userId)],
    ['right', (userId: string) => service.right(userId)],
    ['left', (userId: string) => service.left(userId)],
    ['downStairs', (userId: string) => service.downStairs(userId)],
    ['upStairs', (userId: string) => service.upStairs(userId)],
    ['pickup', (userId: string) => service.pickUp(userId)],
    ['attack', (userId: string) => service.attack(userId)],
    ['search', (userId: string) => service.search(userId)],
    ['disarm', (userId: string) => service.disarm(userId)],
    ['wait', (userId: string) => service.wait(userId)]
  ] as [string, (userId: string) => Observable<unknown>][])('sends the %s command', (command, invoke) => {
    invoke('player-1').subscribe();

    const request = httpTestingController.expectOne(`/api/player/player-1/command/${command}`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({});
    request.flush({});
  });

  it('checks whether a user name exists', () => {
    service.exist('hero').subscribe(result => expect(result).toBe(true));

    const request = httpTestingController.expectOne('/api/user/name/hero/exist');
    expect(request.request.method).toBe('GET');
    request.flush(true);
  });

  it('creates a user and returns the text response', () => {
    service.create('hero').subscribe(result => expect(result).toBe('player-1'));

    const request = httpTestingController.expectOne('/api/user/name/hero');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush('player-1');
  });

  it('gets player information', () => {
    const player = { id: 'player-1', name: 'Hero' };

    service.getPlayerInfo('player-1').subscribe(result => expect(result).toEqual(player));

    const request = httpTestingController.expectOne('/api/player/player-1');
    expect(request.request.method).toBe('GET');
    request.flush(player);
  });

  it('sends a request to enter the default dungeon', () => {
    service.gotoDungeon('player-1').subscribe();

    const request = httpTestingController.expectOne('/api/player/player-1/command/dungeon/default');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    request.flush({});
  });
});
