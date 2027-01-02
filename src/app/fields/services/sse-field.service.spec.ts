import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SseFieldService } from './sse-field.service';

class MockEventSource {
  onmessage: ((event: MessageEvent) => void) | null = null;
  close = vi.fn();
  static instance: MockEventSource;

  constructor(readonly url: string) {
    MockEventSource.instance = this;
  }
}

describe('SseFieldService', () => {
  let service: SseFieldService;

  beforeEach(() => {
    vi.stubGlobal('EventSource', MockEventSource);
    service = new SseFieldService();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('receives field messages without Angular zone injection', () => {
    const data = { name: 'Goblin', type: 'enemy' };
    const received: DisplayData[] = [];

    service.openGet('player-1').subscribe(value => received.push(value));

    expect(MockEventSource.instance.url).toBe('/api/fields/player-1');
    MockEventSource.instance.onmessage?.({ data: JSON.stringify(data) } as MessageEvent);
    expect(received).toEqual([data]);

    service.close();
    expect(MockEventSource.instance.close).toHaveBeenCalledOnce();
  });
});
