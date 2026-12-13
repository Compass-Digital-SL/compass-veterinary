# compass-veterinary: Pawheight

A Compass Digital concept landing page for a fictional veterinary clinic in Colombo.
One vet visit, told in 3D by Biscuit the dog from paw height.

Live: https://compass-veterinary.vercel.app/

## Run

Static files, no build step. Serve the folder with any static server, for example:

```
npx serve .
```

## Test

```
npm test
```

The tests check the head tags, image attributes, local asset paths, placeholder text, that contact details live only
in `CONFIG` in `script.js`, the JSON-LD, and that the 3D starts after every top-level constant.

## Files

- `index.html`, `style.css`, `script.js`: the page. Contact details are in `CONFIG` at the top of `script.js`.
- `assets/vendor/three.bundle.min.js`: three.js r187, tree-shaken to what the page uses.
- `assets/fonts/`: Bagel Fat One and Schibsted Grotesk (latin, woff2).
- `DESIGN.md`: the design and story. `CREDITS.md`: photos, fonts and code. `PROJECT-HANDOVER.md`: what to replace before a real launch.
