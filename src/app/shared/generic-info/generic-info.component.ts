import { Component, computed, input } from "@angular/core";

@Component({
  selector: "app-generic-info",
  standalone: true,
  imports: [],
  templateUrl: "./generic-info.component.html",
  styleUrls: ["./generic-info.component.scss"],
})
export class GenericInfoComponent {
  title = input.required<string>();
  description = input("");
  icon = input("");

  resolvedIcon = computed(() => this.icon());
}
