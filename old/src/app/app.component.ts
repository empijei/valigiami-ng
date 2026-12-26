import { AfterViewInit, Component } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { combineLatest } from 'rxjs';
import { map, tap, filter } from 'rxjs/operators';
import { FormGroup, FormControl } from '@angular/forms';

import { compute, getModifiers } from './data';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements AfterViewInit {
  readonly tempControl = new FormControl();
  readonly clothesStyleControl = new FormControl();
  readonly rainControl = new FormControl();
  readonly modifiersControl = new FormControl();
  readonly dateRange = new FormGroup({
    start: new FormControl(),
    end: new FormControl()
  });
  readonly allModifiers = getModifiers();
  private readonly modifiersSelection = new Set<string>();
  share: boolean = false;

  readonly selection$ = combineLatest([
    this.tempControl.valueChanges,
    this.rainControl.valueChanges,
    this.clothesStyleControl.valueChanges,
    this.dateRange.valueChanges,
    this.modifiersControl.valueChanges,
  ]).pipe(
    tap((values) => {
      window.location.hash = btoa(JSON.stringify(values));
    }),
    map(([temp, rain, clothes, dates, modifiers]) => {
      const start = dates['start'];
      const end = dates['end'];
      let days = -1;
      if (start && end) {
        days = (end.getTime() - start.getTime()) / (24 * 3600 * 1000);
      }
      return [temp, rain, clothes, days, modifiers];
    }),
    filter(([temp, rain, clothes, days, modifiers]) => {
      this.share = days > 0;
      return days > 0;
    }),
    map(([temp, rain, clothes, days, modifiers]) =>
      compute(temp, rain, clothes, days, new Set<string>(modifiers))
    ),
  );


  constructor(private _snackBar: MatSnackBar) { }

  // Results
  displayedColumns = ['name', 'quantity', 'checked'];
  displayQuantity(qty: number) {
    return Math.round(qty);
  }

  ngAfterViewInit() {
    let load = ['normal', false, 'M|F', { 'start': '', 'end': '' }, []];
    if (window.location.hash != '') {
      try {
        const decoded = JSON.parse(atob(window.location.hash.slice(1)));
        load = decoded;
      } catch (e: unknown) {
        console.log('Invalid fragment', e);
        window.location.hash = '';
      }
    }

    // Queue to perform the change after it has been checked.
    queueMicrotask(() => {
      // Default values
      this.tempControl.setValue(load[0]);
      this.rainControl.setValue(load[1]);
      this.clothesStyleControl.setValue(load[2]);
      this.modifiersControl.setValue(load[4]);
      if (!load[3]) {
        return;
      }
      try {
        const start: string = (load[3] as any)['start'] as string;
        if (start) {
          this.dateRange.controls['start'].setValue(new Date(start));
        }
        const end: string = (load[3] as any)['end'] as string;
        if (end) {
          this.dateRange.controls['end'].setValue(new Date(end));
        }
      } catch (e: unknown) {
        console.log('Error loading dates: ', e);
      }
    });
  }

  getShareLink() {
    return window.location.href;
  }

  shareClick() {
    this._snackBar.open("Copied to clipboard!", "Dismiss", { duration: 2000 });
  }
}
