# iTunes Search App

An Angular 22 web application for searching artists, tracks, albums, and music videos using the Apple iTunes Search API.

## Features & Architecture

- **Home & Search (`HomeComponent`, `SearchComponent`):** Search iTunes media by keyword (`/search/:term` or `/searchitem`), with automatic route redirects from `/` and `/find`.
- **Artist Details (`ArtistComponent`):** View detailed artist profiles (`/artist/:artistId`) with nested child routes for:
  - **Tracks** (`ArtistTracklistComponent`)
  - **Albums** (`ArtistAlbumListComponent`)
  - **Music Videos** (`ArtistMusicVideoListComponent`)
- **Route Protection (`OnlyLoggedInUsersGuard`, `AlwaysAuthChildrenGuard`):** Protects artist pages and nested child views with Angular route guards.

## Routes Overview

This application implements parameterized routes (`/artist/:artistId`), nested child views (`tracks`, `albums`, `videos`), and route guards (`OnlyLoggedInUsersGuard`, `AlwaysAuthChildrenGuard`) to manage navigation and access control across views.

| Path | Component / Action | Notes |
| :--- | :--- | :--- |
| `/` | Redirects to `/home` | Default landing route |
| `/home` | `HomeComponent` | Main landing page |
| `/search/:term` | `SearchComponent` | Displays search results for a query |
| `/searchitem` | `SearchComponent` | Direct search view (`/find` redirects to `search`) |
| `/artist/:artistId` | `ArtistComponent` | Protected by `OnlyLoggedInUsersGuard` |
| `↳ /tracks` | `ArtistTracklistComponent` | Default child view (protected by `AlwaysAuthChildrenGuard`) |
| `↳ /albums` | `ArtistAlbumListComponent` | Artist's albums list |
| `↳ /videos` | `ArtistMusicVideoListComponent` | Artist's music videos |
| `**` | `HomeComponent` | Fallback route for unknown URLs |

## Tech Stack

- **Framework:** Angular 22 & TypeScript 6.0
- **Styling:** Bootstrap 5 (`bootstrap` v5.3.9)
- **API:** Apple iTunes Search REST API

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm start
   ```
   Open `http://localhost:4200/` in your browser.

3. **Build for production:**
   ```bash
   npm run build
   ```

## ## Deployment (GitHub Pages)

This app is deployed using [`angular-cli-ghpages`](https://github.com).

### Live Demo
[iTunes-search-app](https://vimalamoger.github.io/iTunes_search_app/home)