import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorldComponent } from './world.component';
import { FieldsAccessService } from '../../fields/services/fields-access.service';
import { Subject } from 'rxjs';

describe('WorldComponent', () => {
  let component: WorldComponent;
  let fixture: ComponentFixture<WorldComponent>;
  let response: Subject<any>;
  let access: jasmine.SpyObj<FieldsAccessService>;
  let cdr: jasmine.SpyObj<ChangeDetectorRef>;

  beforeEach(async () => {
    response = new Subject<any>();
    access = jasmine.createSpyObj('FieldsAccessService', ['getDungeonInfo']);
    access.getDungeonInfo.and.returnValue(response);
    cdr = jasmine.createSpyObj('ChangeDetectorRef', ['markForCheck']);

    await TestBed.configureTestingModule({
      declarations: [WorldComponent],
      providers: [
        { provide: FieldsAccessService, useValue: access },
        { provide: ChangeDetectorRef, useValue: cdr }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('marks for check when dungeon info arrives', () => {
    const data = { level: 1, name: 'Test Dungeon' };

    response.next(data);

    expect(component.data).toBe(data);
    expect(cdr.markForCheck).toHaveBeenCalled();
  });
});
