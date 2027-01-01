import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StatusBarComponent } from './status-bar.component';

describe('StatusBarComponent', () => {
  let component: StatusBarComponent;
  let fixture: ComponentFixture<StatusBarComponent>;

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StatusBarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StatusBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set second property correctly', () => {
    component.second = 2.5;
    expect(component.second).toBe(2.5);

    component.second = -1;
    expect(component.second).toBe(0);
  });

  it('should calculate currentWidth correctly when value and maxValue change', () => {
    component.maxValue = 200;
    component.value = 50;
    expect(component.currentWidth).toBe(25);

    component.value = 250;
    expect(component.currentWidth).toBe(100);

    component.value = -10;
    expect(component.currentWidth).toBe(0);
  });

  it('should handle changeFlg reset and animation sequence', async () => {
    vi.useFakeTimers();
    component.maxValue = 100;
    component.value = 80;

    component.changeFlg = true;
    expect(component.changeFlg).toBe(true);
    expect(component.isTransitioning).toBe(false);
    expect(component.currentWidth).toBe(0);

    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();

    expect(component.isTransitioning).toBe(true);
    expect(component.currentWidth).toBe(100);

    component.onTransitionEnd();
    expect(component.changeFlg).toBe(false);
  });
});
