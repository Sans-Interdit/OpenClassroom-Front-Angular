import { Component, input } from '@angular/core';
import { StatItem } from '../../models/ViewModel/stat-item'

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  readonly title = input.required<string>();
  readonly stats = input.required<StatItem[]>();
}
