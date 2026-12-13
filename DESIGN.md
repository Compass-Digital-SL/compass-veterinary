# Pawheight design notes

A fictional Colombo vet clinic, built as a Compass Digital showcase. The page is one vet visit
told in the first person by Biscuit, a made-up dog, from paw height.

## Lane (kept apart from the other showcase pages)

- **Fonts:** Bagel Fat One (display, rounded and chunky) and Schibsted Grotesk (body). Neither is used on another Compass page.
- **Colour:** marigold ground `#FFD35C`, ink `#1B1B1B`, paper `#FFF6D6`, cobalt accent `#2F45D8`.
  The brief suggested tomato red, but that sits on the same hue as the resort page's terracotta, so the accent moved to cobalt.
- **Shapes:** paper luggage tags with a punched hole, thick ink outlines, a hard offset shadow under panels.

## Story and scroll

- A sticky three.js stage sits behind the chapters. Scroll is mapped to a story value: the hero, then six chapters
  (the car, the waiting room, the table, ears/eyes/teeth, the tiny pinch, home).
- The camera stays at Biscuit's eye line and trails him down a paw-print path. Each room ends in a wall with a doorway
  that holds that chapter's photograph. At the end of a chapter the camera rises and flies into the photo, the photo
  dissolves, and the camera comes out in the next room. The home photo stays framed at the end.
- Biscuit is built from simple shapes in code (sheen fabric material). His head follows the pointer. His mood changes
  per chapter: ears, tail height and wag speed, crouch, sniffing, sitting, a plaster after the pinch, a hop at home.
  A small bubble names the mood.
- Props per room: a doormat, a water bowl, a low exam platform, a lamp that switches on for the ear and eye check, a
  treat, a tennis ball.

## Navigation

- Tags hang on strings above each doorway in the scene. Clicking one jumps to its chapter.
- A paper-tag Menu button opens the same list plus the sections below the story, and marks the current chapter.

## Below the story

- **What a visit can include:** a list of rows; on desktop the row's photo follows the pointer, on touch it shows as a thumbnail.
- **Faces from the waiting room:** a horizontal strip of stock photos whose frames turn in 3D as they slide.
- **Booking request:** a pet passport booklet. Pages turn one at a time (the pet, the human, the reason, the day), each
  checked before the next. The last page shows a stamped summary and opens WhatsApp or email with the request filled in.
  Nothing is paid or booked on the page.

## Fallbacks

- No WebGL, reduced motion, or a small low-power phone: no `has-3d` class. Chapters then read as stacked cards with
  their photos, and the hero shows a still photo.
- Without JavaScript the passport shows all its pages as a plain form.
