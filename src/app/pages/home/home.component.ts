import { Component, computed, inject, OnInit, effect } from "@angular/core";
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
  public pieChart!: Chart<"pie", number[], string>;

  readonly titlePage = "Medals per Country";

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

  constructor(private router: Router) {
    effect(() => {
      if (this.countries().length != 0 && this.totalMedals().length != 0) {
        this.buildPieChart(this.countries(), this.totalMedals());
      }
    });
  }

  ngOnInit() {
    this.dataService.loadOlympics();
  }

  buildPieChart(countries: string[], sumOfAllMedalsYears: number[]) {
    const pieChart = new Chart("DashboardPieChart", {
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
          if (e.native) {
            const points = pieChart.getElementsAtEventForMode(
              e.native,
              "point",
              { intersect: true },
              true,
            );
            if (points.length) {
              const firstPoint = points[0];
              const countryName = pieChart.data.labels
                ? pieChart.data.labels[firstPoint.index]
                : "";
              this.router.navigate(["country", countryName]);
            }
          }
        },
      },
    });
    this.pieChart = pieChart;
  }
}
