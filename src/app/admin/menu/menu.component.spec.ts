import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { AdminModule } from '../admin.module';
import { MenuComponent } from './menu.component';

describe('MenuComponent', () => {
  let component: MenuComponent;
  let fixture: ComponentFixture<MenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminModule],
      providers: [provideRouter([])],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('selects the first menu item initially', () => {
    expect(component.isSelected).toEqual([true, false, false]);
  });

  it('moves the selection with arrow keys and wraps at both ends', () => {
    component.keyupEvent({ key: 'ArrowUp' });
    expect(component.isSelected).toEqual([false, false, true]);

    component.keyupEvent({ key: 'ArrowDown' });
    expect(component.isSelected).toEqual([true, false, false]);
  });

  it('supports numeric movement keys and ignores other keys', () => {
    component.keyupEvent({ key: '2' });
    expect(component.isSelected).toEqual([false, true, false]);

    component.keyupEvent({ key: 'x' });
    expect(component.isSelected).toEqual([false, true, false]);

    component.keyupEvent({ key: '8' });
    expect(component.isSelected).toEqual([true, false, false]);
  });

  it('selects only the clicked menu item', () => {
    component.clickFocus(2);

    expect(component.isSelected).toEqual([false, false, true]);
  });
});
