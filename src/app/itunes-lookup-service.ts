import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ItunesLookupService {
  constructor(private http: HttpClient) {}

  lookupArtistMedia(artistId: string, entity: 'song' | 'album' | 'musicVideo') {
    const host = 'itunes' + '.apple.com';
    const url = `https://${host}/lookup?id=${artistId}&entity=${entity}`;

    // Use JSONP to bypass browser CORS restrictions on iTunes lookup endpoints;
    // results[0] is the artist metadata, so media items start at index 1.
    return this.http.jsonp<any>(url, 'callback').pipe(
      map((res: any) => res.results.slice(1))
    );
  }
}
