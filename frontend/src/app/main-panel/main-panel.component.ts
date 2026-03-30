import { Component, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-main-panel',
  standalone: true,
  imports: [RouterModule, HeaderComponent, SidebarComponent, CommonModule, MatIconModule],
  templateUrl: './main-panel.component.html',
  styleUrl: './main-panel.component.css',
})
export class MainPanelComponent {
  isSidebarVisible = signal(false);

  toggleSidebar(): void {
    this.isSidebarVisible.update((visible) => !visible);
  }
}
