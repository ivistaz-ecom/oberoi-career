Oberoi Careers - static homepage
==============================
index.html   -> Home 1
home2.html   -> Home 2 (same as Home 1, with stacked scrolling cards in Learn at Oberoi)
life-1.html  -> Life at Oberoi, Option 1 (sticky scrolling stories)
life-2.html  -> Life at Oberoi, Option 2 (story cards)
careers-1.html -> Careers at Oberoi, Option 1 (career path cards)
careers-2.html -> Careers at Oberoi, Option 2 (sticky scrolling career paths)
Both homes are in the menu under Home; both Life options under Life at Oberoi; both Careers options under Careers at Oberoi.

Hero: 750px tall on large screens (1600px+ wide), 650px on laptops. The film streams from the DigitalOcean CDN link, autoplays muted
(mute/unmute button bottom right). When it ends, the image slideshow runs at 5 seconds
a slide and loops back to the film.

real-people.html  Real people. Real stories. (menu: Life at Oberoi). More Journeys cards float up one by one with scroll.
internships.html  Internships (menu: Careers at Oberoi).
CSS/JS are now assets/css/oberoi-5.css and assets/js/oberoi-5.js.

Descriptions inside <main> are Lorem Ipsum (same word lengths); headings, subheadings, eyebrows, names and roles keep the real copy. Menu, footer and buttons keep real labels.
The real-copy version is in oberoi-careers-site-original-copy.zip.

Internal links use clean URLs (life-1, not life-1.html; home is ./). The server must map /page to page.html.
