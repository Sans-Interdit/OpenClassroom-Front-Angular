import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { StatItem } from "../../models/view-model/stat-item";
import Chart from "chart.js/auto";
import { DataService } from "../../services/data.service";
import { takeUntilDestroyed, toSignal } from "@angular/core/rxjs-interop";
import { distinctUntilChanged, map } from "rxjs";
import { Olympic } from "../../models/entities/olympic";
import { Participation } from "../../models/entities/participation";

@Component({
  selector: "app-country",
  templateUrl: "./country.component.html",
  styleUrls: ["./country.component.scss"],
})
export class CountryComponent {
  private readonly dataService = inject(DataService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly lineChartCanvas = viewChild<ElementRef<HTMLCanvasElement>>(
    "lineChartCanvas",
  );
  private lineChart?: Chart<"line", string[], number>;

  readonly isLoading = computed(() => {
    const id = this.countryId();
    if (id === null) {
      return false;
    }
    return this.dataService.isLoading(`country:${id}`)();
  });

  readonly isError = computed(() => {
    const id = this.countryId();
    if (id === null) {
      return false;
    }
    return this.dataService.hasError(`country:${id}`)();
  });

  private readonly lineChartEffect = effect(() => {
    const canvas = this.lineChartCanvas()?.nativeElement;
    const country = this.dataService.selectedCountry();

    if (this.isError()) {
      return;
    }
    
    if (!this.isLoading() && !country) {
      this.router.navigate(["/not-found"]);
      return;
    }

    if (!canvas || !country) {
      return;
    }

    this.buildChart(canvas, country.years, country.medals);
  });

  // private readonly countryId = toSignal(
  //   this.route.paramMap.pipe(
  //     map((params) => {
  //       const rawId = params.get("countryId");
  //       if (rawId === null) {
  //         return null;
  //       }
  //       const parsed = Number(rawId);
  //       return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  //     }),
  //   ),
  //   { initialValue: null },
  // );

  // readonly loadCountryDataEffect = effect(() => {
  //   const id = this.countryId();
  //   if (!id) {
  //     return;
  //   }
  //   this.dataService.loadCountryData(id);
  // });

  readonly countryId = signal<number | null>(null);

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => {
          const rawId = params.get("countryId");
          if (rawId === null) return null;
          const parsed = Number(rawId);
          if (!Number.isInteger(parsed) || !(parsed > 0)) {
            return null;
          }
          this.countryId.set(parsed);
          return parsed;
        }),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((id) => {
        if (id !== null) {
          this.dataService.loadCountryData(id); // retourne void
        }
      });
  }

  readonly titlePage = computed(() =>
    this.dataService.selectedCountry()?.country ?? ""
  );

  readonly countryStats = computed<StatItem[]>(() => {
    const country = this.dataService.selectedCountry();
    if (!country) {
      return [];
    }
    return [
      { label: "Number of entries", value: country.participationsCount },
      { label: "Total Number of medals", value: country.totalMedals },
      { label: "Total Number of athletes", value: country.totalAthletes },
    ];
  });

  public error!: string;

  buildChart(canvas: HTMLCanvasElement, years: number[], medals: string[]) {
    this.lineChart = new Chart("countryChart", {
      type: "line",
      data: {
        labels: years,
        datasets: [
          {
            label: "medals",
            data: medals,
            backgroundColor: "#0b868f",
          },
        ],
      },
      options: {
        aspectRatio: 2.5,
        plugins: {
          legend: {
            display: false,
          },
        },
      },
    });
  }
}
