import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnInit,
  viewChild,
} from "@angular/core";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { StatItem } from "../../models/view-model/stat-item";
import { HeaderComponent } from "../../shared/header/header.component";
import Chart from "chart.js/auto";
import { DataService } from "../../services/data.service";
import { toSignal } from "@angular/core/rxjs-interop";
import { map } from "rxjs";
import { Olympic } from "../../models/entities/olympic";
import { Participation } from "../../models/entities/participation";

@Component({
  selector: "app-country",
  imports: [HeaderComponent, RouterLink],
  standalone: true,
  templateUrl: "./country.component.html",
  styleUrls: ["./country.component.scss"],
})
export class CountryComponent implements OnInit {
  private readonly dataService = inject(DataService);
  private readonly router = inject(Router);
  private readonly lineChartCanvas = viewChild<ElementRef<HTMLCanvasElement>>(
    "lineChartCanvas",
  );
  private lineChart?: Chart<"line", string[], number>;

  readonly isLoading = this.dataService.isLoading;
  readonly isError = this.dataService.isError;

  private readonly notFoundEffect = effect(() => {
    const canvas = this.lineChartCanvas()?.nativeElement;
    if (this.isError()) {
      return;
    }

    if (!this.isLoading() && !this.country()) {
      this.router.navigate(["/not-found"]);
      return;
    }

    if (!canvas) {
      return;
    }

    this.buildChart(canvas, this.years(), this.medals());
  });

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

  readonly medals = computed<string[]>(() => {
    const counts = this.country()?.participations.map(
      (participation: Participation) => participation.medalsCount,
    ) ?? [];

    if (counts.length === 0) {
      return [];
    }

    const min = Math.min(...counts);
    const max = Math.max(...counts);

    return [...counts, max + 2, min - 2].map((value) => value.toString());
  });

  public error!: string;

  constructor(
    private route: ActivatedRoute,
  ) {
  }

  ngOnInit() {
    this.dataService.loadOlympics();
  }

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
            onClick: () => {},
          },
        },
      },
    });
  }
}
