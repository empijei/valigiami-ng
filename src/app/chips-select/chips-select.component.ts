import { ViewChild, Input, Component, AfterViewInit } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatChip, MatChipList } from '@angular/material/chips';
import { ReplaySubject } from 'rxjs'
import { takeUntil, map } from 'rxjs/operators'

@Component({
  selector: 'app-chips-select',
  templateUrl: './chips-select.component.html',
  styleUrls: ['./chips-select.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: ChipsSelectComponent,
      multi: true,
    },
  ],
})
export class ChipsSelectComponent implements AfterViewInit, ControlValueAccessor {

  @Input() options: string[] = [];
  value: string[] = [];

  @ViewChild(MatChipList) chipList?: MatChipList;

  onChange?: (value: string[]) => void;

  private updateSelection(value: string[]) {
    if (!this.chipList) {
      return;
    }
    const chips = new Map<string, MatChip>();
    for (const c of this.chipList.chips) {
      chips.set(c.value, c);
    }
    const vs = new Set<string>(value);
    for (const v of value) {
      const c = chips.get(v);
      if (!c) {
        console.log('Tried to set unavailable option');
        continue;
      }
      c.select();
    }
    for (const [v, c] of chips.entries()) {
      if (vs.has(v)) {
        continue;
      }
      c.deselect();
    }
  }

  toggleSelection(chip: MatChip) {
    chip.toggleSelected();
  }

  ngAfterViewInit(): void {
    if (!this.chipList) {
      throw new Error('chipList must be provided.');
    }
    this.updateSelection(this.value);

    this.chipList.chipSelectionChanges.pipe(
      takeUntil(this.destroyed),
      map(evt => evt.source)
    ).subscribe(
      chip => {
        if (chip.selected) {
          this.value = [...this.value, chip.value];
        } else {
          this.value = this.value.filter((o) => o !== chip.value);
        }
        this.propagateChange(this.value);
      }
    );
  }

  // Interfaces implementations:

  writeValue(value: string[]): void {
    if (!value) {
      value = [];
    }
    this.value = value;
    this.updateSelection(value);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void { }

  propagateChange(value: string[]) {
    if (this.onChange) {
      this.onChange(value);
    }
  }

  private readonly destroyed = new ReplaySubject<void>(1);
  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
  }
}
