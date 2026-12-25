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

## Online co-op

Press **Online multiplayer**, type a code and play. Everyone who enters the same code is in the same house, up to 4 cats.

`worker/` holds the Cloudflare Worker that links the players. Each code is one Durable Object that passes messages along. The first player's browser runs the house, and another player's takes over if they leave.

- Deploy: `cd worker && npm install && npx wrangler deploy`
- Run locally: `cd worker && npx wrangler dev`, then open the game on localhost with `?local` at the end of the address
- The sites allowed to connect are listed in `okOrigin` in `worker/src/index.js`
