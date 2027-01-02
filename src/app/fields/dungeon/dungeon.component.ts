import {ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {PlayerDomain} from "../d/player-domain";
import {FieldsAccessService} from "../services/fields-access.service";
import {SseFieldService} from "../services/sse-field.service";
import {StorageService} from "../services/storage.service";
import {filter, from, mergeMap, mergeMapTo, of, tap} from "rxjs";
import {IntervalService} from "../services/interval.service";
import {ActionDefinition, ActionId, createDungeonActions} from './dungeon-actions';
import {DEFAULT_KEY_BINDINGS, resolveActionId} from './dungeon-key-bindings';

@Component({
    selector: 'app-dungeon',
    templateUrl: './dungeon.component.html',
    styleUrls: ['./dungeon.component.css'],
    standalone: false
})
export class DungeonComponent implements OnInit {

  fieldMap!: string[][];
  player!: PlayerDomain;
  dungeon!: string;
  statusChangeFlg!: boolean;
  level!: number;
  comment!: string;
  @ViewChild('outer') outer!: ElementRef;
  private readonly actions: Record<ActionId, ActionDefinition>;

  constructor(private access: FieldsAccessService,
              private sse: SseFieldService,
              private storage: StorageService,
              private interval: IntervalService,
              private cdr: ChangeDetectorRef) {
    this.fieldMap = [];
    this.actions = createDungeonActions(access);
  }

  ngOnInit(): void {
    const playerId = this.storage.get('playerId');
    of(playerId)
      .pipe(mergeMap(it => this.access.getPlayerInfo(it)))
      .subscribe(it => {
        this.player = new PlayerDomain(it)
        this.cdr.markForCheck();
        // 自然回復は10秒(1ティック)ごと
        this.interval.getTimer(10).subscribe(() => {
          this.player.recover();
          this.player.minusSatiety(1); // 10秒ごとに満腹度を 1 減少
          this.statusChangeFlg = true;
          this.cdr.markForCheck();
          setTimeout(() => {
            this.statusChangeFlg = false;
            this.cdr.markForCheck();
          }, 100);
        })
      });
    this.comment = '';
    this.statusChangeFlg = false;
    this.access.getDungeonInfo(playerId).subscribe(it => this.setDungeonInfo(it));
    this.sse.openGet(playerId).subscribe(it => this.setField(it));
  }

  ngAfterViewInit(): void {
    this.outer.nativeElement.focus();
  }

  ngOnDestroy(): void {
    this.sse.close();
  }

  private setField(it: DisplayData): void {
    for (let i = it.position.x; i < it.data.length; i++) {
      if (!this.fieldMap[it.position.y]) {
        this.fieldMap[it.position.y] = [];
      }
      this.fieldMap[it.position.y][i] = it.data[i];
    }
    this.cdr.markForCheck();
  }

  private setDungeonInfo(mapSet: DungeonInfo) {
    this.level = mapSet.level;
    this.dungeon = mapSet.name;
    this.cdr.markForCheck();
  }

  keyupEvent(event: KeyboardEvent) {
    const actionId = resolveActionId(event.key, DEFAULT_KEY_BINDINGS);
    if (!actionId) return;
    const action = this.actions[actionId];

    from([actionId]).pipe(
      filter(() => this.player.isAction()),
      tap(() => {
        this.player.action(action.baseInterval, action.staminaCost);
        this.statusChangeFlg = true;
      }),
      mergeMap(() => action.execute(this.player.getId()).pipe(
        tap(result => {
          if (actionId === 'pickUp') {
            this.comment = this.pickupComment(result as PickUpResult);
          }
        })
      )),
      mergeMapTo(this.access.get(this.player.getId())),
      mergeMap(from)
    ).subscribe(it => {
      this.setField(it);
      this.statusChangeFlg = false
    });
  }

  private pickupComment(resultSet: PickUpResult): string {
    console.log(resultSet);

    if (resultSet.result && resultSet.type === 1) {
      return resultSet.gold + 'G取得しました';
    } else if (resultSet.result && resultSet.type === 2) {
      return resultSet.itemName + 'を取得しました';
    } else if (resultSet.message === 'NoObjectOnTheFloor') {
      return '床に物は落ちていません';
    } else if (resultSet.message === '') {
      return '';
    } else {
      return '取得に失敗しました';
    }
  }
}
