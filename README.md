# Alberto Watch Company

A single-page demonstration site for a watch repair, appraisal, and retail shop, built with plain HTML, CSS, and JavaScript. No framework, build step, or package manager is involved.

## Run it

Serve the folder with any static file server, for example with Node.js:

```bash
npx http-server -p 8765
```

Then visit `http://localhost:8765`. A server is recommended rather than opening `index.html` directly, so scripts and photographs load together.

## Structure

```
index.html            All sections: hero, collections, catalog, price list, services, gallery, locator, about, contact
css/style.css         Base layout and components
css/responsive.css    Breakpoints for tablet, phone, and small phone widths
css/animations.css    Motion, with reduced-motion fallbacks
js/products.js        Catalog data, price rows, and helper functions
js/main.js            Renderers for the catalog, price table, popups, and forms
js/navigation.js      Mobile menu, hash navigation, and scroll offsets
js/gallery.js         Gallery lightbox
js/location.js        Visitor counter and geolocation ticker
assets/images/        Watch photographs
assets/logo/          Inline-style SVG logo mark
```

## Catalog behavior

- 23 watches across 8 collections; filter by collection, brand, or search text, and sort by name or price.
- Each row opens a popup with the full note and specifications.
- Cards, popups, and price-table thumbnails all use the same data from `js/products.js`.

## What is real on this page

- Photographs are from Unsplash, except the Michael Kors, Bulova, and Hamilton rows, which use retailer product images for demonstration. A catalog row uses a photo only when the brand on the dial matches the name.
- Michael Kors, Bulova, and Hamilton appear as sample listings; their product photographs were sourced from retailer pages (Amazon, AliExpress listings). The images stay with their owners and are used here only to demonstrate the catalog layout.
- Every price is illustrative. Nothing on the page is an offer to sell.
- The street address, phone, email, and hours are placeholders: 100 Demonstration Avenue, Sample City, ST 00000, (000) 555-0199, hello@albertowatch.example. The store-locator map is an embedded OpenStreetMap with a demonstration pin in Manhattan's jewelry district; it is not a verified shop location.
- No founding date, founder, or award is stated. None was supplied.

## Browser notes

Current Chrome, Firefox, Edge, and Safari are the targets. Internet Explorer 11 is not a layout target: the page uses CSS grid, `fetch` for the city lookup, and dialog behavior those older engines do not share. If JavaScript does not run, the written sections and a plain price list in the catalog still sit in the HTML.

The visitor figure uses `localStorage` and increases once per browser session, starting at 001284. It is a count for this browser, not a shop-wide total.

The bottom ticker uses the HTML5 Geolocation API. If permission is denied, or the browser has no geolocation, it reads "Location unavailable." If permission is granted, a city name is requested from BigDataCloud's reverse-geocode endpoint. If that lookup fails, the ticker shows coordinates instead. Coordinates are not stored.

The service form and the contact form validate in the browser and then state, in the success message, that nothing was sent.

The layout is written in CSS, and the icons are inline SVG; no Bootstrap or icon font is used.
