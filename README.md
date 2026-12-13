# Foundry

A live design-token studio for colour scales, type ramps, spacing, radius, shadows and WCAG contrast checks. Built with plain HTML, CSS and JavaScript.

**Live demo:** https://ayo-2010.github.io/foundry/

## Screenshots

### Homepage
![Homepage](./assets/screenshots/homepage.png)

### Mobile view
![Mobile view](./assets/screenshots/mobile.png)

## Features

- Generate a nine-step brand scale and five-step accent scale from two colours
- Palette rules for analogous, complementary and split-complementary colours
- Adjustable type scale, base size, spacing, corner radius and shadow style
- Light and dark preview themes applied across the specimen
- Live WCAG contrast readings for body and brand pairings, with AA and AAA badges
- Full colour, type and spacing token sheets
- Copy CSS or JSON, save the current setup and download a token file
- Responsive layout down to 390px, reduced motion support and a global `[hidden]` rule

## Running it

Open `index.html` in a browser. There is no build step and no dependencies to install.

## Files

```
index.html
styles.css
app.js
```

## Tech

Plain HTML, CSS and JavaScript with the Clipboard API.
