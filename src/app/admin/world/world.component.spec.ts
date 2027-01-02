import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { WorldComponent } from './world.component';
import { FieldsAccessService } from '../../fields/services/fields-access.service';
import { Subject } from 'rxjs';

describe('WorldComponent', () => {
  let component: WorldComponent;
  let fixture: ComponentFixture<WorldComponent>;
  let response: Subject<any>;
  let access: Pick<FieldsAccessService, 'getDungeonInfo'>;
  let markForCheck: any;

  beforeEach(async () => {
    response = new Subject<any>();
    access = { getDungeonInfo: vi.fn().mockReturnValue(response) };
    await TestBed.configureTestingModule({
      declarations: [WorldComponent],
      providers: [{ provide: FieldsAccessService, useValue: access }]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorldComponent);
    component = fixture.componentInstance;
    markForCheck = vi.spyOn(component['cdr'], 'markForCheck');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('marks for check when dungeon info arrives', () => {
    const data = { level: 1, name: 'Test Dungeon' };

    response.next(data);

    expect(component.data).toBe(data);
    expect(markForCheck).toHaveBeenCalled();
  });
});
