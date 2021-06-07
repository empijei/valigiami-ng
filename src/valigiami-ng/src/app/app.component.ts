import { AfterViewInit, Component } from '@angular/core';
import { MatSliderChange } from '@angular/material/slider';
import { MatTableDataSource } from '@angular/material/table';
import { MatChip } from '@angular/material/chips';
import { Subject, range, combineLatest, BehaviorSubject } from "rxjs";
import { map, tap, filter } from "rxjs/operators";
import { ThemePalette } from '@angular/material/core';
import { FormGroup, FormControl } from '@angular/forms';

import { compute } from './data';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements AfterViewInit {
  readonly tempControl = new FormControl();
  readonly clothesStyleControl = new FormControl();
  readonly rainControl = new FormControl();

  // Dates
  readonly dateRange = new FormGroup({
    start: new FormControl(),
    end: new FormControl()
  });
  private readonly days$ = this.dateRange.valueChanges.pipe(
    map(({ start, end }) => {
      if (!start || !end) {
        return -1;
      }
      return (end.getTime() - start.getTime()) / (24 * 3600 * 1000);
    }),
    filter(v => v > 0),
  );

  // Modifiers
  readonly modifiers: string[] = ['abroad'];
  readonly accommodations: string[] = ['camping', 'hotel', 'apartment'];
  readonly reason: string[] = ['leisure', 'work'];
  readonly activities: string[] = ['sport', 'snow', 'tech', 'swim', 'hiking',];
  readonly places: string[] = ['mountain', 'sea', 'city'];
  readonly allModifiers: string[] = [
    ...this.modifiers,
    ...this.accommodations,
    ...this.reason,
    ...this.activities,
    ...this.places,
  ];
  private readonly modifiersSelection = new Set<string>();
  private readonly modifiers$ = new BehaviorSubject(this.modifiersSelection);
  toggleModifier(chip: MatChip, mod: string) {
    if (this.modifiersSelection.has(mod)) {
      this.modifiersSelection.delete(mod);
    } else {
      this.modifiersSelection.add(mod);
    }
    chip.toggleSelected();
    this.modifiers$.next(this.modifiersSelection);
  }

  // Overall selection
  selection$ = combineLatest([
    this.tempControl.valueChanges,
    this.rainControl.valueChanges,
    this.clothesStyleControl.valueChanges,
    this.days$,
    this.modifiers$,
  ]).pipe(
    map(([temp, rain, clothes, days, modifiers]) =>
      compute(temp, rain, clothes, days, modifiers)
    ),
  );

  // Results
  displayedColumns = ['name', 'quantity', 'checked'];
  displayName(label: string) {
    return label.toLowerCase().replaceAll("_", " ");
  }
  displayQuantity(qty: number) {
    return Math.round(qty);
  }

  ngAfterViewInit() {
    // Queue to perform the change after it has been checked.
    queueMicrotask(() => {
      // Default values
      this.tempControl.setValue("normal");
      this.clothesStyleControl.setValue("M|F");
      this.rainControl.setValue(false);
    });
  }
}
