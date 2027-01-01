import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { beforeEach, describe, expect, it } from 'vitest';

import { FieldsAccessService } from './fields-access.service';

describe('FieldsAccessService', () => {
  let service: FieldsAccessService;

  beforeEach(() => {
    TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()]
});
    service = TestBed.inject(FieldsAccessService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
