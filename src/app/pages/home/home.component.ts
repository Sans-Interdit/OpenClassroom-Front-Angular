import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnInit,
  viewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import Chart from "chart.js/auto";
import { StatItem } from "../../models/view-model/stat-item";
import { DataService } from "../../services/data.service";
import { Olympic } from "../../models/entities/olympic";
import { Participation } from "../../models/entities/participation";

@Component({
  selector: "app-home",
  templateUrl: "./home.component.html",
  styleUrls: ["./home.component.scss"],
})
export class HomeComponent implements OnInit {
  private readonly dataService = inject(DataService);
  private readonly router = inject(Router);
  private readonly pieChartCanvas = viewChild<ElementRef<HTMLCanvasElement>>(
    "pieChartCanvas",
  );
  private pieChart?: Chart<"pie", number[], string>;

  readonly titlePage = "Medals per Country";

  readonly isLoading = this.dataService.isLoading;
  readonly isError = this.dataService.isError;

  private readonly pieChartEffect = effect(() => {
    const canvas = this.pieChartCanvas()?.nativeElement;
    const countries = this.countries();
    const totalMedals = this.totalMedals();
    if (
      !canvas || countries.length === 0 || totalMedals.length === 0
    ) {
      return;
    }
    this.pieChart?.destroy();
    this.buildPieChart(
      canvas,
      countries,
      totalMedals,
    );
  });

  readonly countries = computed<string[]>(() =>
    this.dataService.olympics().map((olympic: Olympic) => olympic.country)
  );

  readonly totalCountries = computed<number>(() =>
    this.dataService.olympics().length
  );

  readonly totalJOs = computed<number>(() =>
    this.dataService.olympics().reduce(
      (max: number, country: Olympic) =>
        Math.max(max, country.participations.length),
      0,
    )
  );

  readonly totalMedals = computed(() =>
    this.dataService.olympics().map((olympic: Olympic) =>
      olympic.participations.reduce((
        prevValue: number,
        participation: Participation,
      ) => {
        return prevValue + participation.medalsCount;
      }, 0)
    )
  );

  readonly overviewStats = computed<StatItem[]>(() => [
    { label: "Number of countries", value: this.totalCountries() },
    { label: "Number of JOs", value: this.totalJOs() },
  ]);

  public error!: string;

  ngOnInit() {
    this.dataService.loadOlympics();
  }

  private destroyPieChart() {
    if (this.pieChart) {
      this.pieChart.destroy();
      this.pieChart = undefined;
    }
  }

  ngOnDestroy() {
    this.destroyPieChart();
  }

  buildPieChart(
    canvas: HTMLCanvasElement,
    countries: string[],
    sumOfAllMedalsYears: number[],
  ) {
    this.pieChart = new Chart(canvas, {
      type: "pie",
      data: {
        labels: countries,
        datasets: [{
          label: "Medals",
          data: sumOfAllMedalsYears,
          backgroundColor: [
            "#0b868f",
            "#adc3de",
            "#7a3c53",
            "#8f6263",
            "orange",
            "#94819d",
          ],
          hoverOffset: 4,
        }],
      },
      options: {
        onClick: (e) => {
          if (!e.native || !this.pieChart) {
            return;
          }
          const points = this.pieChart.getElementsAtEventForMode(
            e.native,
            "point",
            { intersect: true },
            true,
          );
          if (points.length === 0) {
            return;
          }
          const firstPoint = points[0];
          const countryName = this.pieChart.data.labels?.[firstPoint.index];
          if (countryName) {
            void this.router.navigate(["country", countryName]);
          }
        },
      },
    });
  }
}
