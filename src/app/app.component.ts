import { Component, Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { UserService } from './search/search.component';

// Router Guards
// Allows access if the user is logged in
@Injectable({ providedIn: 'root' })
export class OnlyLoggedInUsersGuard implements CanActivate {
  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  canActivate(): boolean {
    if (this.userService.isLoggedIn()) {
      return true;
    } else {
      this.router.navigate(['']);
      return false;
    }
  }
}

// Allows rendering child components
@Injectable({ providedIn: 'root' })
export class AlwaysAuthChildrenGuard implements CanActivateChild {
  canActivateChild(): boolean {
    return true;
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {}
