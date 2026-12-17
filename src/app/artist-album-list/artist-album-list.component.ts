import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ItunesLookupService } from '../itunes-lookup-service';

@Component({
  selector: 'app-artist-album-list',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './artist-album-list.component.html',
  styleUrl: './artist-album-list.component.css'
})

export class ArtistAlbumListComponent {
  public albums: any[] = [];  

  constructor(
    private lookupService: ItunesLookupService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
      // :artistId lives on the parent 'artist/:artistId' route
      this.route.parent?.params.subscribe(params => {
      this.lookupService.lookupArtistMedia(params['artistId'], 'album').subscribe(albums => {
      this.albums = albums;
      this.cdr.detectChanges();
      });
    });
  }
}

