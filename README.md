# Pause

An iOS app that puts a moment between the urge to scroll and the scroll.

<img src="media/pause.gif" alt="A phone playing through the Pause app screens" width="100%">

Pause is in TestFlight beta. [Ask for an invite](https://pauseapp.us).

## How a session works

1. **Hold.** The screen goes black.
2. **Breathe.** Three rounds, in for 4, hold for 7, out for 8. The phone taps at each turn so you can close your eyes.
3. **Feel.** Pick the word that fits.
4. **Pattern.** Claude looks at what you logged and tells you what it sees.
5. **Insight.** You get a score for the day, then you leave.

## Stack

SwiftUI and SwiftData on the phone. Supabase for accounts, sync and server functions. Calls to Claude go through the server, so the API key is never in the app.

## What's in this repo

The full app is private. These are the parts I can share.

* [`ios`](ios) has the breathing session and the score, copied from the app. They use its design system, so they won't compile alone.
* [`web`](web) has the phone in the GIF. It's React and CSS 3D, with the screens drawn in code so they stay sharp at any size.

The phone shows where Pause is headed, with sample numbers. Live counting, predictions and app locks aren't in the beta yet.

To run the phone:

```sh
cd web
npm install
npm run dev
```

## Two choices worth explaining

**Pause doesn't guess your screen time.** An early build filled in an average when it had no data. It looked good and it wasn't true, so I took it out. Now you see nothing until you log something.

**Pause doesn't make health claims.** It describes what you did. The tests in `web` fail if words like "anxiety" or "dopamine" show up on a screen.

A.S.
