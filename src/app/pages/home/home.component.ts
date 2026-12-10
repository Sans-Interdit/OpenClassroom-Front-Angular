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
// import Chart from "chart.js/auto";
import { StatItem } from "../../models/view-model/stat-item";
import { DataService } from "../../services/data.service";
import { Olympic } from "../../models/entities/olympic";
import { Participation } from "../../models/entities/participation";
import * as echarts from "echarts";

@Component({
  selector: "app-home",
  templateUrl: "./home.component.html",
  styleUrls: ["./home.component.scss"],
})
export class HomeComponent implements OnInit {
  private readonly dataService = inject(DataService);
  private readonly router = inject(Router);
  private readonly pieChartContainer = viewChild<ElementRef<HTMLDivElement>>(
    "pieChartContainer",
  );
  private pieChart?: echarts.ECharts;

  readonly titlePage = "Medals per Country";

  readonly isLoading = this.dataService.isLoading("dashboard");
  readonly isError = this.dataService.hasError("dashboard");

  private readonly pieChartEffect = effect(() => {
    const canvas = this.pieChartContainer()?.nativeElement;
    const countries = this.dataService.dashboardInfos()?.countries;
    const totalMedals = this.dataService.dashboardInfos()
      ?.totalMedalsAllCountries;
    const ids = this.dataService.dashboardInfos()?.ids;
    if (
      !canvas || !countries || !totalMedals || !ids
    ) {
      return;
    }
    // this.pieChart?.dispose();
    this.buildPieChart(
      canvas,
      countries,
      totalMedals,
      ids,
    );
  });

  readonly overviewStats = computed<StatItem[]>(() => {
    const dashboardInfos = this.dataService.dashboardInfos();
    if (!dashboardInfos) {
      return [];
    }
    return [
      { label: "Number of countries", value: dashboardInfos.totalCountries },
      { label: "Number of JOs", value: dashboardInfos.maxParticipations },
    ];
  });

  readonly isEmpty = computed(() =>
    this.dataService.dashboardInfos()?.countries.length === 0
  );

  ngOnInit() {
    this.dataService.loadDashboardData();
  }

  private destroyPieChart() {
    if (this.pieChart) {
      this.pieChart.dispose();
      this.pieChart = undefined;
    }
  }

  ngOnDestroy() {
    this.destroyPieChart();
  }

  buildPieChart(
    canvas: HTMLDivElement,
    countries: string[],
    totalMedals: number[],
    ids: number[],
  ) {
    const chart = echarts.init(canvas);
    chart.setOption({
      tooltip: {
        trigger: "item",
        backgroundColor: "#04838f",
        borderColor: "#04838f",
        textStyle: { color: "#fff" },
        formatter: "<div style='text-align:center'>{b}<br/>🏅 {c}</div>",
      },
      series: [
        {
          type: "pie",
          radius: "65%",
          data: countries.map((name, i) => ({
            name,
            value: totalMedals[i],
            id: ids?.[i],
          })),
          label: { fontSize: 16, color: "#000" },
          labelLine: { length: 20, length2: 60 },
        },
      ],
    });

    const maxIndex = totalMedals.indexOf(Math.max(...totalMedals));

    const showMaxTooltip = () =>
      chart.dispatchAction({
        type: "showTip",
        seriesIndex: 0,
        dataIndex: maxIndex,
      });

    showMaxTooltip();

    chart.on("globalout", showMaxTooltip);

    chart.on("click", { seriesType: "pie" }, (params) => {
      const { id } = params.data as { id: number };
      this.router.navigate(["/country", id]);
    });

    const observer = new ResizeObserver(() => {
      const isSmall = canvas.clientWidth < 767;
      chart.resize();
      chart.setOption({
        series: [
          {
            label: { show: !isSmall },
            labelLine: { show: !isSmall },
            radius: isSmall ? "80%" : "65%",
          },
        ],
      });
      showMaxTooltip();
    });
    observer.observe(canvas);
  }
}
