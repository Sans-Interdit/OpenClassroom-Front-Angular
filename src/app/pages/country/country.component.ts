import { Component, computed, effect, inject, OnInit } from "@angular/core";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { StatItem } from "../../models/view-model/stat-item";
import { HeaderComponent } from "../../shared/header/header.component";
import Chart from "chart.js/auto";
import { DataService } from "../../services/data.service";
import { toSignal } from "@angular/core/rxjs-interop";
import { map } from "rxjs";
import { Olympic } from "../../models/Entities/olympic";
import { Participation } from "../../models/Entities/participation";

@Component({
  selector: "app-country",
  imports: [HeaderComponent, RouterLink],
  standalone: true,
  templateUrl: "./country.component.html",
  styleUrls: ["./country.component.scss"],
})
export class CountryComponent implements OnInit {
  private readonly dataService = inject(DataService);
  public lineChart!: Chart<"line", string[], number>;

  private readonly countryName = toSignal(
    this.route.paramMap.pipe(map((params) => params.get("countryName"))),
    { initialValue: null },
  );

  readonly titlePage = computed(() => this.countryName() ?? "");

  readonly country = computed<Olympic | undefined>(() =>
    this.dataService.olympics().find((olympic) =>
      olympic.country == this.countryName()
    )
  );
  readonly totalEntries = computed(() => this.country()?.participations.length);
  readonly totalMedals = computed(() =>
    this.country()?.participations.reduce(
      (prevValue: number, participation: Participation) =>
        prevValue + participation.medalsCount,
      0,
    )
  );
  readonly totalAthletes = computed(() =>
    this.country()?.participations.reduce(
      (prevValue: number, participation: Participation) =>
        prevValue + participation.athleteCount,
      0,
    )
  );

  readonly countryStats = computed<StatItem[]>(() => [
    { label: "Number of entries", value: this.totalEntries() ?? 0 },
    { label: "Total Number of medals", value: this.totalMedals() ?? 0 },
    { label: "Total Number of athletes", value: this.totalAthletes() ?? 0 },
  ]);

  readonly years = computed<number[]>(() =>
    this.country()?.participations.map((participation: Participation) =>
      participation.year
    ) ?? []
  );

  readonly medals = computed<string[]>(() =>
    this.country()?.participations.map((participation: Participation) =>
      participation.medalsCount.toString()
    ) ?? []
  );

  public error!: string;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
  ) {
    effect(() => {
      if (this.countryName() && !this.country()) {
        router.navigate(["/not-found"]);
      }
    });
  }

  ngOnInit() {
    this.buildChart(this.years(), this.medals());
  }

  buildChart(years: number[], medals: string[]) {
    const lineChart = new Chart("countryChart", {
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
      },
    });
    this.lineChart = lineChart;
  }
}
