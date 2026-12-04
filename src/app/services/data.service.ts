import { signal, inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Olympic } from "../models/entities/olympic";

@Injectable({ providedIn: "root" })
export class DataService {
    private readonly http = inject(HttpClient);
    private readonly olympicUrl = "./assets/mock/olympic.json";

    private readonly olympicsState = signal<Olympic[]>([]);
    readonly olympics = this.olympicsState.asReadonly();

    loadOlympics(): void {
        if (this.olympicsState().length > 0) {
            return;
        }

        this.http.get<Olympic[]>(this.olympicUrl).subscribe({
            next: (data) => {
                this.olympicsState.set(data ?? []);
            },
            error: (err) => {
                console.error("Erreur chargement données olympiques", err);
            },
        });
    }
}
