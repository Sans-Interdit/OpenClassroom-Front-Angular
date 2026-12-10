import { computed, inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Olympic } from "../models/entities/olympic";
import { delay, finalize, map, switchMap, throwError } from "rxjs";
import { DashboardInfos } from "../models/view-model/dashbord-infos";
import { CountryInfos } from "../models/view-model/country-infos";
import { Participation } from "../models/entities/participation";

type RequestKey = "dashboard" | `country:${number}`;

@Injectable({ providedIn: "root" })
export class DataService {
    private readonly http = inject(HttpClient);
    private readonly olympicUrl = "./assets/mock/olympic.json";

    private readonly dashboardInfosState = signal<DashboardInfos | null>(null);
    private readonly countryCacheState = signal<Record<number, CountryInfos>>(
        {},
    );
    private readonly selectedCountryIdState = signal<number | null>(null);

    readonly dashboardInfos = this.dashboardInfosState.asReadonly();
    // readonly countryInfos = this.countryCacheState.asReadonly();

    readonly selectedCountry = computed<CountryInfos | null>(() => {
        const id = this.selectedCountryIdState();
        if (id === null) {
            return null;
        }
        return this.countryCacheState()[id] ?? null;
    });

    private readonly loadingByKey = signal<Record<string, boolean>>({});
    private readonly errorByKey = signal<Record<string, boolean>>({});

    isLoading(key: RequestKey) {
        return computed(() => !!this.loadingByKey()[key]);
    }

    hasError(key: RequestKey) {
        return computed(() => !!this.errorByKey()[key]);
    }

    private setLoading(key: RequestKey, value: boolean): void {
        this.loadingByKey.update((s) => ({ ...s, [key]: value }));
    }

    private setError(key: RequestKey, value: boolean): void {
        this.errorByKey.update((s) => ({ ...s, [key]: value }));
    }

    loadDashboardData(): void {
        this.setError("dashboard", false);

        if (this.dashboardInfos() || this.isLoading("dashboard")()) {
            return;
        }

        this.setLoading("dashboard", true);

        this.http.get<Olympic[]>(this.olympicUrl)
            .pipe(
                map((olympics): DashboardInfos => { // Simulation filtre SQL ou backend
                    return {
                        ids: olympics.map((olympic) => olympic.id),
                        totalCountries: olympics.length,
                        maxParticipations: olympics.reduce(
                            (max: number, country: Olympic) =>
                                Math.max(max, country.participations.length),
                            0,
                        ),
                        totalMedalsAllCountries: olympics.map(
                            (olympic) =>
                                olympic.participations.reduce(
                                    (sum: number, participation): number =>
                                        sum + participation.medalsCount,
                                    0,
                                ),
                            0,
                        ),
                        countries: olympics.map((olympic) => olympic.country),
                    };
                }),
                // ----- add delay & error for tests ----
                //         delay(1000),
                //         switchMap(() =>
                //             throwError(() =>
                //                 new Error("Erreur simulée chargement Olympics")
                //             )
                //         ),
                finalize(() => this.setLoading("dashboard", false)),
            )
            .subscribe({
                next: (data) => {
                    this.dashboardInfosState.set(data ?? null);
                },
                error: (err) => {
                    console.error("Erreur chargement données olympiques", err);
                    this.setError("dashboard", true);
                },
            });
    }

    loadCountryData(countryId: number): void {
        this.selectedCountryIdState.set(countryId);
        this.setError(`country:${countryId}`, false);

        if (
            this.countryCacheState()[countryId] ||
            this.isLoading(`country:${countryId}`)()
        ) {
            return;
        }

        this.setLoading(`country:${countryId}`, true);

        this.http
            .get<Olympic[]>(this.olympicUrl)
            .pipe(
                map((olympics): CountryInfos => { // Simulation filtre SQL ou backend
                    const country = olympics.find((olympic) =>
                        olympic.id === countryId
                    );
                    if (!country) {
                        throw new Error(
                            `404 : Aucun pays correspondant pour l'id ${countryId}`,
                        );
                    }

                    const counts = country.participations.map(
                        (participation: Participation) => participation.medalsCount,
                    );

                    const min = Math.min(...counts);
                    const max = Math.max(...counts);

                    const medals = [...counts, max + 2, min - 2].map((value) => value.toString());

                    return {
                        country: country.country,
                        participationsCount: country.participations.length,
                        totalAthletes: country.participations.reduce(
                            (prevValue: number, participation: Participation) =>
                                prevValue + participation.athleteCount,
                            0,
                        ),
                        totalMedals: country.participations.reduce(
                            (sum, p) => sum + p.medalsCount,
                            0,
                        ),
                        years: country.participations.map((participation : Participation,) => participation.year),
                        medals: medals,
                    };
                }),
                // ----- add delay & error for tests ----
                //         delay(1000),
                //         switchMap(() =>
                //             throwError(() =>
                //                 new Error("Erreur simulée chargement Olympics")
                //             )
                //         ),
                finalize(() => this.setLoading(`country:${countryId}`, false)),
            )
            .subscribe({
                next: (data) => {
                    this.countryCacheState.update((cache) => ({
                        ...cache,
                        [countryId]: data,
                    }));
                },
                error: (err) => {
                    console.error("Erreur chargement détail pays", err);
                    this.setError(`country:${countryId}`, true);
                },
            });
    }
}
