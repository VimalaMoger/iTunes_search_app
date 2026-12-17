import { Component, Injectable} from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CanActivate, CanActivateChild, Router, RouterModule, RouterOutlet } from '@angular/router';
import { HeaderComponent } from "./header/header.component";
import { UserService } from './search/search.component';

// Router Guards
// Allows route activation if the user is logged in; otherwise redirects to the home route
@Injectable({providedIn:'root'})
export class OnlyLoggedInUsersGuard implements CanActivate {  
  constructor(private userService: UserService, private router: Router) {}; 

  canActivate() {
    console.log("OnlyLoggedInUsers");
    if (this.userService.isLoggedIn()) { 
      return true;
    } else {
      this.router.navigate([""]);
      return false;
    }
  }
} 
// Allows child routes under the parent route to render
@Injectable({providedIn:'root'}) 
export class AlwaysAuthChildrenGuard implements CanActivateChild {
  canActivateChild() {
    console.log("AlwaysAuthChildrenGuard");
    return true;
  }
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterOutlet, RouterModule, HeaderComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  providers:  []
})
export class AppComponent {}