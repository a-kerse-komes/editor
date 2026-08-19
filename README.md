# TSR Edit — hosted copy

Six files. Upload all of them to the root of a public GitHub repository, then
turn on Pages: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
The site appears at `https://<you>.github.io/<repo>/` within a minute or two.

Every path in here is relative, so the repository can be called anything and
live at any sub-path without editing the manifest.

## Installing it

Open the Pages URL in Chrome on the tablet, then **⋮ → Add to Home screen** (or
*Install app*). It installs as a standalone app: its own launcher icon, its own
entry in the app switcher, no tab strip and no address bar.

## Updating it

1. Rebuild: `./build.sh`
2. On the repo page: **Add file → Upload files**, choose the new
   `pages/index.html`, commit. Uploading the same path replaces the file.
3. Reopen the app. The status strip shows `build 2026-08-19.1858` — if that
   stamp matches the build you just uploaded, the update landed.

Only `index.html` changes on a normal rebuild. `sw.js` carries the same stamp
and is worth uploading alongside it, since that stamp names the cache and so
retires the old one.

## Why the app may look stale, and why it should not

The service worker fetches the document **network first** and falls back to the
cache. Online you always get the newest build; offline you get the last one you
loaded. That is the opposite of the usual app-shell advice, and deliberate: with
cache-first, a new build would never reach an installed copy and nothing on
screen would say so.

`skipWaiting` and `clients.claim` let a new worker take over on the next launch
rather than waiting for every window to close, which for an installed app can be
a very long time.

If it ever does look stale, the build stamp settles it in one glance. Failing
that, Android **Settings → Apps → TSR Edit → Storage → Clear cache** resets the
worker without uninstalling.

## What is not in here

The `.tsr` source, the build script and the test suites live outside this folder
and do not need to be published. This directory is the built artifact only.
