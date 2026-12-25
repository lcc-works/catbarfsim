# Cat Barf Simulator 3D

You are a cat. It is 3 a.m. Eat something questionable, ruin enough prized possessions to meet the night's quota, then nap in your bed before sunrise.

**Play: https://lucasso-picasso.github.io/catbarfsim/**

| Control | Action |
|---|---|
| WASD | Move |
| Mouse | Look and aim |
| Hold click or F, then release | Heave, then barf |
| Hold C | Poop |
| Space | Jump |
| Shift | Zoomies |
| E | Meow, scares the dog |
| M / P | Mute / pause |

Phones get on-screen buttons and a thumb stick.

## Running it locally

Everything is in `index.html`. There is no build step.

```bash
python3 -m http.server 8000
```

Three.js r128 loads from cdnjs and the fonts load from Google Fonts, so you need to be online.
