# 車迷誌 · CarSnap

Automotive Encyclopedia, Three.js 3D Turning-Circle Showroom, and AI Car Photo Spotter built for Cloudflare Workers.

## Features

- **AI Car Photo Spotter (`POST /api/identify`)** — Import any photo or take a photo instantly with your camera to identify the car's brand, model, estimated Hong Kong price (HKD), rarity score & tier, Cantonese name & nicknames, brand origin, manufacturing plant, and a matching interactive 3D model. Powered by Cloudflare Workers AI (`@cf/meta/llama-4-scout-17b-16e-instruct` with `@cf/google/gemma-3-12b-it` and `@cf/meta/llama-3.2-11b-vision-instruct` fallbacks).
- **Three.js 3D Turning-Circle Showroom** — Interactive WebGL showroom with 6 procedural car body archetypes (`supercar`, `jdm`, `mpv`, `suv`, `taxi`, `sedan`), metallic clearcoat paint swatches, day/night studio lighting, **360° Turntable Mode**, and **Turning Circle Drive Mode** visualizing each car's real turning radius with steering front wheels.
- **Iconic Hong Kong Car Database** — Curated for fun reading when bored: real English names, Cantonese names & Jyutping, HK slang nicknames (波子, 掃把佬, 豆腐車, 露筍, 紅的, 保姆車, 錢七, 大G, 牛魔王), brand origin vs. manufacturing plant comparisons, HKD prices, and street culture trivia.
- **Famous Car Brands Archive (20 Global Marques)** — Explore where each marque comes from, where its factories sit, Cantonese translations, nicknames, and reputation.

## Development

```bash
npm install
npm run dev
```

## Build & Deploy to Cloudflare Workers

```bash
npm run build
npx cf deploy
```
