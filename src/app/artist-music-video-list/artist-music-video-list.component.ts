import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ItunesLookupService } from '../itunes-lookup-service';

@Component({
  selector: 'app-artist-music-video-list',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './artist-music-video-list.component.html',
  styleUrl: './artist-music-video-list.component.css'
})
export class ArtistMusicVideoListComponent {
  public videos: any[] =[];

  constructor(
    private lookupService: ItunesLookupService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
    // :artistId lives on the parent 'artist/:artistId' route
    this.route.parent?.params.subscribe(params => {
      this.lookupService.lookupArtistMedia(params['artistId'], 'musicVideo').subscribe(videos => {
      this.videos = videos;
      this.cdr.detectChanges();
      });
    });
  }
}

