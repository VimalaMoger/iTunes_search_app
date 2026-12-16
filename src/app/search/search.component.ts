import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, Injectable, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  debounceTime,
  distinctUntilChanged,
  firstValueFrom,
  map,
  Observable,
  switchMap,
  tap,
} from 'rxjs';

// Model representing a single iTunes track search result
interface SearchItem {
  artistName: string;
  artistId: bigint;
  trackName: string;
}

/* Service uses HttpClient library to make requests and converts data into model instances */
@Injectable()
export class SearchService {
  // Stores mapped search results from Promise-based requests
  results: [{ [key: string]: SearchItem[] }] = [{}];
  // Base endpoint for the Apple iTunes Search API
  apiRoot: string = 'https://apple.com';
  // Tracks whether an API request is currently in progress
  loading: boolean;

  // Inject HttpClient and initialize default state
  constructor(private http: HttpClient) {
    this.results = [{}];
    this.loading = false;
  }

  /* Handling asynchronous functions via Promises */
  async searchV1(term: string) {
    console.log('GET AS PROMISE');
    // Build the iTunes music search query URL
    let apiURL = `${this.apiRoot}?term=${term}&media=music&limit=20`;
    // Wrap the HTTP Observable inside a manual Promise
    var promise = new Promise((resolve, reject) => {
      // Inner function takes two arguments: resolve and reject
      this.http.get<any>(apiURL).subscribe((data) => {
        if (data) {
          resolve(data.results);
          // Map raw API items into the local results array
          for (let i = 0; i < data.results.length; i++) {
            this.results[i] = {
              artistId: data.results[i]['artistId'],
              artistName: data.results[i]['artistName'],
              trackName: data.results[i]['trackName'],
            };
          }
        } else reject('error');
      });
    });
    // Await the Promise and log the resolved output or any errors
    const res = await promise
      .then(
        // Promise chaining
        (res) => {
          console.log(this.results);
          console.log(res);
        },
        (err) => console.error(err)
      )
      .catch((err) => console.error(err));
  }

  // Using firstValueFrom: subscribes to an observable, converts it to a promise, and resolves to its first value
  searchV2(term: string) {
    return new Promise((resolve, reject) => {
      let apiURL = `${this.apiRoot}?term=${term}&media=music&limit=20`;
      // Convert the HTTP GET Observable into a Promise using RxJS firstValueFrom
      firstValueFrom(this.http.get<any>(apiURL)).then(
        (res) => {
          console.log(res);
          console.log(res.results.length);

          // Populate the local results array with formatted track items
          for (let i = 0; i < res.results.length; i++) {
            this.results[i] = {
              artistId: res.results[i]['artistId'],
              artistName: res.results[i]['artistName'],
              trackName: res.results[i]['trackName'],
            };
          }
          // resolve(res);
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  // Using an Observable that returns Observable<any>
  searchV3(term: string): Observable<any> {
    // Configure CORS request headers for the iTunes endpoint
    let headers = new HttpHeaders().set(
      'Access-Control-Allow-Origin',
      'https://apple.com'
    );
    let apiURL = `${this.apiRoot}?term=${term}&media=music&limit=20`;
    // Return the raw HTTP GET Observable stream
    return this.http.get<any>(apiURL, { headers });
  }
}

// Authentication service used by route guards to verify user access
@Injectable({ providedIn: 'root' })
export class UserService {
  // Returns true if the user is authenticated
  isLoggedIn(): boolean {
    return true; // Switch to `false` to test OnlyLoggedInUsersGuard when logged out
  }
}

// Component responsible for handling search input and displaying iTunes results
@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
})
export class SearchComponent implements OnInit {
  // Adding a loading indicator to the template
  loading: boolean = true;
  // Observable stream of search results for async pipe binding
  results?: Observable<any>;
  // Local array storing mapped search results from manual subscriptions
  results$: [{ [key: string]: SearchItem[] }] = [{}];
  // Reactive form control bound to the search input field
  searchField!: FormControl;

  // Inject SearchService, ActivatedRoute, and Router
  constructor(
    public itunes: SearchService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    // Subscribe to route parameters so URLs like /search/:term trigger a search automatically
    this.route.params.subscribe((params) => {
      console.log(params);
      if (params['term']) {
        this.doSearch(params['term']);
      }
    });
  }

  // Initialize the reactive search input and set up debounced live search
  ngOnInit() {
    this.searchField = new FormControl();
    // Form instance exposes an observable via its valueChanges property
    this.results = this.searchField.valueChanges.pipe(
      debounceTime(400), // Wait 400ms after user stops typing
      distinctUntilChanged(), // Only emit if the search term actually changed
      tap(() => (this.loading = true)), // Show loading spinner before API call
      switchMap((term) => this.itunes.searchV3(term).pipe(map((res) => res.results))), // Cancel previous request and fetch new results
      tap(() => (this.loading = false)) // Hide loading spinner once results arrive
    );
  }

  // Set loading state and trigger a search for the given term
  doSearch(term: string) {
    this.loading = true;
    this.onSearch(term);
  }

  // Execute the Observable search and map the response into results$
  onSearch(term: string) {
    // this.itunes.searchV1(term).then((_: any) => (this.loading = false)); // Calls searchV1
    // this.itunes.searchV3(term).subscribe((res) => { this.loading = false; this.results$ = res.results; });

    // Subscribe to the Observable return value
    this.itunes.searchV3(term).subscribe((res: any) => {
      this.loading = false;
      // Map each track from the API response into results$
      for (let i = 0; i < res.results.length; i++) {
        this.results$[i] = {
          artistId: res.results[i]['artistId'],
          artistName: res.results[i]['artistName'],
          trackName: res.results[i]['trackName'],
        };
      }
    });
  }
}
