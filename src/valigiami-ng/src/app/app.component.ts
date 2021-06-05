import { AfterViewInit, Component } from '@angular/core';
import {MatSliderChange} from '@angular/material/slider';
import {MatTableDataSource} from '@angular/material/table';
import { Subject, range, combineLatest } from "rxjs";
import { map,tap, filter } from "rxjs/operators";
import {ThemePalette} from '@angular/material/core';
import {FormGroup, FormControl} from '@angular/forms';

import {compute} from './data';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements AfterViewInit {
  avgTemp=17;
  tempControl = new FormControl();
  clothesStyleControl = new FormControl();
  rainControl = new FormControl();

  tempFormatLabel(value:number){
    return `${value}°C`;
  }

  dateRange = new FormGroup({
    start: new FormControl(),
    end: new FormControl()
  });

  private days$ = this.dateRange.valueChanges.pipe(
    map(({start, end})=>{
      if (!start || !end){
        return -1;
      }
      return (end.getTime()-start.getTime())/(24*3600*1000);
    }),
    filter(v=>v>0),
  );

    // modifiersControl = new FormControl();

    // modifiers: string[] = ['Sport', 'Snow', 'Sea', 'Camping', 'Work', 'Mountain', 'City', 'Hotel', 'Tech', 'Abroad', 'Swim', 'Hiking'];

    displayedColumns= ['name', 'quantity', 'checked'];

    selection$ = combineLatest([
      this.tempControl.valueChanges,
      this.rainControl.valueChanges,
      this.clothesStyleControl.valueChanges,
      this.days$,
    ]).pipe(
    tap(console.log),
    map(([temp, rain, clothes, days])=>
        compute(temp, rain, clothes, days)
       ),
    );

    ngAfterViewInit(){
      // Queue to perform the change after it has been checked.
      queueMicrotask(()=>{
        // Default values
        this.tempControl.setValue("normal");
        this.clothesStyleControl.setValue("M|F");
        this.rainControl.setValue(false);
      });
    }
}
