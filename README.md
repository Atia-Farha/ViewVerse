<div align="center">
  <img src="./public/favicon.svg" width="100" height="100"/>

  <h1>ViewVerse</h1>

  <p>A clean, no-account-needed platform for browsing and watching movies and TV shows. No login. No subscription. Just watch.</p>

  <a href="https://viewverse.pages.dev">
    <img src="https://img.shields.io/badge/Visit_Website_%E2%9E%A4-f0b429?style=for-the-badge"/>
  </a>
  <br>
  <a href="https://github.com/Atia-Farha/ViewVerse/releases/latest">
    <img src="https://img.shields.io/github/v/release/Atia-Farha/ViewVerse?style=for-the-badge&label=Latest%20Release&labelColor=1f1f27&color=f0b429"/>
  </a>
  <a href="https://github.com/Atia-Farha/ViewVerse/releases/latest/download/ViewVerse-Android.apk">
    <img src="https://img.shields.io/badge/Android-Download-f0b429?style=for-the-badge&logo=android&labelColor=1f1f27"/>
  </a>
  <a href="https://github.com/Atia-Farha/ViewVerse/releases/latest/download/ViewVerse-iOS.ipa">
    <img src="https://img.shields.io/badge/iOS-Download-f0b429?style=for-the-badge&logo=apple&labelColor=1f1f27"/>
  </a>
</div>

<br/>

> Movie data comes from [TMDB](https://www.themoviedb.org/).
> Streaming is powered by [BingeAPI](https://bingeapi.com/), [VidRift](https://vidrift.net/), and [EmbedWave](https://embedwave.cc/).

## What It Does

ViewVerse is a web and mobile app where you can:

- **Browse** trending, popular, top-rated, now playing, and upcoming movies and TV shows
- **Watch** any movie or TV episode directly in the browser, including full season/episode selection for shows
- **Search** across movies, TV shows, and people all at once
- **Explore by genre** - every genre has its own browsable page
- **Save to My List** - bookmark anything to come back to later (stored locally on your device, no account needed)
- **Discover people** - actor and director profile pages with their full filmography

## Pages at a Glance

| Page                                | What you'll find                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------- |
| `/`                                 | Hero spotlight + curated rows (Trending, Popular, Top Rated, Now Playing, Upcoming, Airing Today) |
| `/movies`                           | Full popular movies catalog                                                                       |
| `/movies/top-rated`                 | Highest-rated movies of all time                                                                  |
| `/movies/now-playing`               | What's in theaters right now                                                                      |
| `/movies/upcoming`                  | Coming soon to theaters                                                                           |
| `/tv`                               | Popular TV shows                                                                                  |
| `/tv/top-rated`                     | Highest-rated shows of all time                                                                   |
| `/tv/airing-today`                  | Episodes airing today                                                                             |
| `/tv/on-the-air`                    | Shows currently running                                                                           |
| `/movie/[id]`                       | Full movie detail - cast, crew, trailer, similar titles, and a Watch button                       |
| `/tv/[id]`                          | Full show detail - seasons, episodes, cast, trailer, similar shows                                |
| `/watch/movie/[id]`                 | Full-screen movie player                                                                          |
| `/watch/tv/[id]/[season]/[episode]` | Full-screen TV episode player                                                                     |
| `/person/[id]`                      | Actor/director profile with acting credits and crew work                                          |
| `/search`                           | Search movies, TV shows, and people in one place                                                  |
| `/genre/[id]`                       | Browse titles by genre                                                                            |
| `/whitelist`                        | Your saved list - filter by Movies or TV Shows, remove items, or clear all                        |
| `/download`                         | Download the Android APK or iOS IPA mobile app                                                    |

## My List (Watchlist)

The watchlist is entirely local - nothing is sent to any server.

- Tap the **bookmark icon** on any movie or show to save it
- Access your list anytime from the header or `/whitelist`
- Holds up to 500 titles
- Syncs across tabs in the same browser automatically
- Remembers when each title was added

## Mobile App (Android & iOS)

ViewVerse is also packaged with **Capacitor 9** for Android and iOS—no account or app store required:

- **Download:** Visit [download page](https://viewverse.pages.dev/download) on the site or grab `ViewVerse-Android.apk` / `ViewVerse-iOS.ipa` from [GitHub Releases](https://github.com/Atia-Farha/ViewVerse/releases/latest)
- **Android:** Install `ViewVerse-Android.apk` directly (tap _More details → Install anyway_ if Play Protect prompts on first sideload)
- **iOS:** Sideload `ViewVerse-iOS.ipa` using **Sideloadly** or **AltStore** (or Ad-Hoc signed builds when Apple Developer secrets are configured)
- **Mobile features:** Sensor-based landscape fullscreen playback, screen wake lock during video playback, and automatic OTA updates via GitHub Releases (`[native]` releases display a one-tap **Download** notification)

### Android Installation

1. Tap **Download APK** on the [download page](https://viewverse.pages.dev/download) → when download finishes, tap the file.
2. If prompted "Install unknown apps" → tap **Settings** → allow your browser (or "ViewVerse") to install apps.
3. If Play Protect appears → tap **More details** → **Install anyway**.
4. Tap **Install** → **Open** when done.

> No root or developer mode needed. Works on Android 7+.

### iOS Installation (SideStore)

1. Open [sidestore.io](https://sidestore.io) in **Safari on your iPhone** → tap **Install SideStore**.
2. Go to **Settings → General → VPN & Device Management** → trust the SideStore profile.
3. Open **SideStore app** → sign in with your Apple ID (free account works).
4. Return to the [download page](https://viewverse.pages.dev/download) → tap **Download IPA** → when download finishes, tap the file → **Open in SideStore**.
5. SideStore installs the app → find **ViewVerse** on your Home Screen.

> Free Apple ID: app expires in 7 days. Open SideStore once a week to auto-refresh.

## Tech Overview

| Thing      | What it is                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework  | [Nuxt 4](https://nuxt.com) (Vue 3)                                                                                                                               |
| Mobile     | [Capacitor 9](https://capacitorjs.com) (Android & iOS) + `@capgo/capacitor-updater` OTA                                                                          |
| Styling    | [Tailwind CSS v4](https://tailwindcss.com) + scoped component CSS                                                                                                |
| Movie data | [TMDB API](https://www.themoviedb.org/documentation/api)                                                                                                         |
| Streaming  | [BingeAPI](https://bingeapi.com/), [VidRift](https://vidrift.net/), [EmbedWave](https://embedwave.cc/) (embedded players with auto-failover and source selector) |
| Fonts      | Satoshi · Cormorant Garamond · JetBrains Mono                                                                                                                    |
| Deployment | Static (Cloudflare Pages) + GitHub Actions automated mobile releases                                                                                             |

## Credits & Disclaimers

- Movie and TV data provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
- Streaming provided by [BingeAPI](https://bingeapi.com/), [VidRift](https://vidrift.net/), and [EmbedWave](https://embedwave.cc/).
- ViewVerse is an independent project created for learning purposes and is not affiliated with TMDB, BingeAPI, VidRift, EmbedWave, or any studio or content owner.
