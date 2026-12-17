import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, Injectable, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { debounceTime, distinctUntilChanged, firstValueFrom, map, Observable, switchMap, tap} from 'rxjs';

//Creating SearchItem model
interface SearchItem {
   artistName: string;
   artistId: bigint;
   trackName: string;
}

// Fetches search results from the iTunes Search API and maps them to SearchItem models
@Injectable()
export class SearchService {
  results: [{ [key: string]: SearchItem[] }] = [{}];       
  apiRoot: string = "https://itunes.apple.com/search";
  loading : boolean;

  constructor(
    private http: HttpClient
  ) {
    this.results = [{}] ;
    this.loading = false;
  }

  /* Handling asynchronous functions via Promises*/
  async searchV1(term: string){
    console.log("GET AS PROMISE");
    let apiURL = `${this.apiRoot}?term=${term}&media=music&limit=20`;   
    var promise = new Promise((resolve, reject) => { //inner function takes two arguments
      this.http.get<any>(apiURL)
      .subscribe((data) => {    
          if(data){ 
            resolve(data.results);
            for (let i = 0; i < data.results.length ; i++) {
              this.results[i] = { artistId : data.results[i]['artistId'], artistName : data.results[i]['artistName'],
              trackName : data.results[i]['trackName']};  
            }  
          }
          else
            reject('error');
      })
    });  
   const res = await promise.then(   //promise chaining
    (res) => {
      console.log(this.results);
      console.log(res);
    },       
    (err) => console.error(err)
  ).catch((err) => console.error(err)); 
  } 

  // Fetches up to 20 music tracks using firstValueFrom (converts the HTTP Observable
  // into a Promise that resolves with the first emitted response) and populates this.results.
  searchV2(term: string) {
    return new Promise((resolve,reject)=>{
      let apiURL = `${this.apiRoot}?term=${term}&media=music&limit=20`;
      firstValueFrom(this.http.get<any>(apiURL)).then((res)=>{
  
        console.log(res);
        console.log(res.results.length);
      
        for (let i = 0; i < res.results.length ; i++) {
          this.results[i] = { artistId : res.results[i]['artistId'], artistName : res.results[i]['artistName'],
            trackName : res.results[i]['trackName']};  
        }   
        resolve(res);
      },(error)=>{
        reject(error);
      });
    });
  } 

  // Queries the iTunes Search API for up to 20 music tracks and returns the raw HTTP Observable
  searchV3(term: string):Observable<any>{
    let headers = new HttpHeaders().set('Access-Control-Allow-Origin','https://itunes.apple.com');
    let apiURL = `${this.apiRoot}?term=${term}&media=music&limit=20`;
    return this.http.get<any>(apiURL, {headers});
  }
}

// Mock authentication service used by route guards to check login status
@Injectable({providedIn : 'root'})
export class UserService {
  isLoggedIn(): boolean {
    return true; // Set to `false` to simulate a logged-out user and test OnlyLoggedInUsersGuard
  }
}
// Search view component that handles user search input and displays matching iTunes results
@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css'
})

export class SearchComponent implements OnInit{
  // Controls the loading indicator in the template
  loading: boolean = true;
  // Stores search results as an Observable stream or mapped array 
  results?: Observable<any>;
  results$: [{ [key: string]: SearchItem[] }] = [{}]; 
  searchField!: FormControl;   //form instance 
  // Reactive form control bound to the search input field

  constructor(public itunes: SearchService, 
    private route: ActivatedRoute, 
  ){ 
    // Subscribe to route parameter changes and trigger a search when `:term` is present
    this.route.params.subscribe(params => {
      console.log(params);
      if (params["term"]) {
        this.doSearch(params["term"]);
      }
    })
  };

  ngOnInit() {
    this.searchField = new FormControl();
    // Subscribe to input changes with a 400ms debounce, cancel stale requests via switchMap,
    // and toggle the loading indicator around each iTunes search call
    this.results = this.searchField.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      tap(() => this.loading =true),
      switchMap((term) => 
        this.itunes.searchV3(term).pipe(map((res) => res.results
      ))),
      tap(() => this.loading = false))
  }
  // Activates the loading indicator and triggers a search for the given term
  doSearch(term:string){
    this.loading= true;
    this.onSearch(term);     
  }

   // Fetches search results from searchV3, maps each item into this.results$, and hides the loading indicator
  onSearch(term: string) {
    this.results$ = [{}];
    this.itunes.searchV3(term).subscribe((res:any)=> {
      this.loading = false;
      for (let i = 0; i < res.results.length ; i++) {
        this.results$[i] = 
        { 
          artistId : res.results[i]['artistId'], 
          artistName : res.results[i]['artistName'],
          trackName : res.results[i]['trackName']};  
      }
    });   
  }
}
