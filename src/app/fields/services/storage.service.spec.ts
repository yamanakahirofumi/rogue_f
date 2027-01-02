import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;
  const key = 'storage-service-test-key';
  const otherKey = 'storage-service-test-other-key';

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
    sessionStorage.removeItem(key);
    sessionStorage.removeItem(otherKey);
  });

  afterEach(() => {
    sessionStorage.removeItem(key);
    sessionStorage.removeItem(otherKey);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('stores and retrieves a value', () => {
    service.set(key, 'player-1');

    expect(service.get(key)).toBe('player-1');
  });

  it('returns an empty string for a missing key', () => {
    expect(service.get(key)).toBe('');
  });

  it('clears stored values', () => {
    service.set(key, 'player-1');
    service.set(otherKey, 'dungeon-1');

    service.clear();

    expect(sessionStorage.getItem(key)).toBeNull();
    expect(sessionStorage.getItem(otherKey)).toBeNull();
    expect(service.get(key)).toBe('');
  });
});
