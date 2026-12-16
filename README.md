# Black Mass · Train with Tav

A responsive landing page for Coach Tav’s [Black Mass Initiative](https://www.boostcamp.app/users/EDVg2y-hybrid-10-week). The page is self-contained. Fonts, graphics, photos and video are local. There are no tracking scripts, account forms or external build dependencies.

## Preview or host

Open `dist/index.html` in a browser, or run the following from the repository root.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Visit [the local preview](http://127.0.0.1:8080/). To deploy to a static host, use `dist` as the site root and leave the build command empty. The `.openai/hosting.json` manifest belongs to the private Sites deployment. Never put hosting credentials into this project.

## Replace the training film with Tav’s intro

1. Save the finished video as `dist/media/intro.mp4`. Use a 16:9 H.264 export with AAC audio. The player fits the complete frame in the available space.
2. Save the spoken captions in WebVTT format as `dist/media/intro.vtt`.
3. At the top of `dist/site.js`, change the value of `INTRO_VIDEO` from `''` to `'media/intro.mp4'`. Both play buttons and the player title will switch to the introduction. Clear the value to bring the film back.
4. Check both buttons and publish the updated files. The silent background loop remains independent.

## Editing the page

- `dist/index.html` contains the site copy, the first workout, external links and social metadata. Check the [Instagram handle supplied in the brand kit](https://www.instagram.com/trainwithtav/) with Tav before a public campaign. Set an absolute social image URL when a public domain is chosen.
- `dist/styles.css` defines the layout, print texture and responsive behavior. The branded typefaces and their license files are in `dist/fonts`.
- `dist/site.js` contains workouts two through four, the plate and photo interactions, video controls and the calendar export. If the program URL changes, update the page links and the calendar’s `PROGRAM_URL`.
- `dist/media/hero.mp4` is a silent 12-second loop with three four-second shots. The original shot framing is preserved in both 1920 × 1080 videos. The muted loop starts when visible, respects reduced motion and data-saving preferences, and pauses when either dialog opens. The Black Mass mark is composited behind Tav in the footage. When replacing the loop, update the poster, the 24-frame seek preview in `media/strip.webp` and the 12-second duration in the markup and script. `dist/media/film.mp4` is a 16-second edit of the five supplied clips with an original instrumental, the brand transition and end card. It loads on request.
- [Black Mass Plate.blend](design/Black%20Mass%20Plate.blend) is the editable Blender source for the 45 lb plate, including the two packed typefaces. The site rotates a transparent render in `dist/brand/plate.webp`. Render from the existing camera and export a transparent square WebP to update the plate. The center monogram is a separate layer in the page.

## Calendar and program details

The schedule is a planning aid. Visitors choose four days, a starting date, a time and a duration. The page generates a local iCalendar file with 40 workouts. It uses floating local times to keep the same wall-clock time through daylight saving changes. It does not read the visitor’s calendar or store their selections. Reimporting a different schedule can duplicate events.

The [Boostcamp listing](https://www.boostcamp.app/users/EDVg2y-hybrid-10-week) supplies the four-day structure, first week, full-gym requirement and week-ten strength test. The 80-minute estimate covers working sets. The calendar starts with 20 extra minutes for warm-up and rest, which the visitor can adjust. Boostcamp has the full plan and weight targets.

## Design references

[Nielsen Norman Group’s comparison of prototyping tools](https://www.nngroup.com/articles/ai-prototyping/) describes how default components can flatten a brand’s personality. Black Mass uses the textures, cut lettering and photos from Tav’s kit alongside objects you’d find on a gym floor.

The [Lando Norris site](https://www.itsoffbrand.com/our-work/lando-norris) and [M-Sport Raptor project](https://www.ryzeagency.co.uk/news/ryze-wins-site-of-the-day-at-awwwards-for-m-sport-raptor-website/) inspired the use of sport-specific movement. Here a quarter turn of a 45 lb plate changes the workout on a taped paper training log. Visitors can also select each day with a tap or the arrow keys. The photo stack in Tav’s section turns over by hand.

[1Rebel](https://www.1rebel.com/uk) informed the use of training footage and a single clear starting action. [Ladder](https://www.joinladder.com/) inspired a day-by-day workout preview. [Dad Strength Systems](https://dadstrengthsystems.com/) highlighted the value of explaining weekly commitments early. All brand marks and athlete imagery come from the supplied Black Mass material.
