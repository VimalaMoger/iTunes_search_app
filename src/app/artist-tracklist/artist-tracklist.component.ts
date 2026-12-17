import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef  } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ItunesLookupService } from '../itunes-lookup-service';

@Component({
  selector: 'app-artist-tracklist',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './artist-tracklist.component.html',
  styleUrl: './artist-tracklist.component.css'
})
export class ArtistTracklistComponent {
  public tracks: any[] = [];

  constructor(
    private lookupService: ItunesLookupService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
    // :artistId lives on the parent 'artist/:artistId' route
    this.route.parent?.params.subscribe(params => {
      this.lookupService.lookupArtistMedia(params['artistId'], 'song').subscribe(tracks => {
      this.tracks = tracks;
      this.cdr.detectChanges();
      });
    });
  }
}



 