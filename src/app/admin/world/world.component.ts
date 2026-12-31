import {Component, ChangeDetectorRef, OnInit} from '@angular/core';
import {FieldsAccessService} from '../../fields/services/fields-access.service';

@Component({
    selector: 'app-world',
    templateUrl: './world.component.html',
    styleUrls: ['./world.component.css'],
    standalone: false
})
export class WorldComponent implements OnInit {

  data: any;

  constructor(private access: FieldsAccessService, private cdr: ChangeDetectorRef) {
  }

  ngOnInit(): void {
    this.access.getDungeonInfo('1').subscribe(it => {
      this.data = it;
      this.cdr.markForCheck();
    });
  }
}
