import { inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Olympic } from "../models/entities/olympic";
import { delay, switchMap, throwError } from "rxjs";

@Injectable({ providedIn: "root" })
export class DataService {
    private readonly http = inject(HttpClient);
    private readonly olympicUrl = "./assets/mock/olympic.json";

    private readonly olympicsState = signal<Olympic[]>([]);
    private readonly loadingState = signal(true);
    private readonly errorState = signal(false);

    readonly olympics = this.olympicsState.asReadonly();
    readonly isLoading = this.loadingState.asReadonly();
    readonly isError = this.errorState.asReadonly();

    loadOlympics(): void {
        if (this.olympicsState().length > 0) {
            return;
        }
        this.loadingState.set(true);
        this.errorState.set(false);

        this.http.get<Olympic[]>(this.olympicUrl)
        // ----- add delay & error for tests ----
        // .pipe(
        //     delay(1000),
        //     switchMap(() =>
        //         throwError(() =>
        //             new Error("Erreur simulée chargement Olympics")
        //         )
        //     ),
        // )
        .subscribe({
            next: (data) => {
                this.olympicsState.set(data ?? []);
                this.loadingState.set(false);
            },
            error: (err) => {
                console.error("Erreur chargement données olympiques", err);
                this.loadingState.set(false);
                this.errorState.set(true);
            },
        });
    }
}
