import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorldComponent } from './world.component';
import { FieldsAccessService } from '../../fields/services/fields-access.service';
import { Subject } from 'rxjs';

describe('WorldComponent', () => {
  let component: WorldComponent;
  let fixture: ComponentFixture<WorldComponent>;
  let response: Subject<any>;
  let access: jasmine.SpyObj<FieldsAccessService>;
  let markForCheck: jasmine.Spy;

  beforeEach(async () => {
    response = new Subject<any>();
    access = jasmine.createSpyObj('FieldsAccessService', ['getDungeonInfo']);
    access.getDungeonInfo.and.returnValue(response);
    await TestBed.configureTestingModule({
      declarations: [WorldComponent],
      providers: [{ provide: FieldsAccessService, useValue: access }]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorldComponent);
    component = fixture.componentInstance;
    markForCheck = spyOn(fixture.changeDetectorRef, 'markForCheck');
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
