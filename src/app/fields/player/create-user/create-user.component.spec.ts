import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CreateUserComponent } from './create-user.component';

describe('CreateUserComponent', () => {
  let component: CreateUserComponent;
  let fixture: ComponentFixture<CreateUserComponent>;
  let httpTestingController: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateUserComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    httpTestingController.verify();
    sessionStorage.removeItem('playerId');
    sessionStorage.removeItem('playerName');
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not create or navigate when the name already exists', () => {
    component.fixedName('Hero');

    httpTestingController.expectOne('/api/user/name/Hero/exist').flush(true);

    expect(sessionStorage.getItem('playerId')).toBeNull();
    expect(sessionStorage.getItem('playerName')).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('creates a player, enters the dungeon, stores the name, and navigates', () => {
    component.fixedName('Hero');

    httpTestingController.expectOne('/api/user/name/Hero/exist').flush(false);

    const createRequest = httpTestingController.expectOne('/api/user/name/Hero');
    expect(createRequest.request.method).toBe('POST');
    createRequest.flush('player-1');

    expect(sessionStorage.getItem('playerId')).toBe('player-1');

    const dungeonRequest = httpTestingController.expectOne('/api/player/player-1/command/dungeon/default');
    expect(dungeonRequest.request.method).toBe('POST');
    dungeonRequest.flush({});

    expect(sessionStorage.getItem('playerName')).toBe('Hero');
    expect(navigate).toHaveBeenCalledWith(['/play']);
  });
});
