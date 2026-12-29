# Pictures for /n20_mini

The page shows finished pictures, no 3D runs on the visitor's device.

1. `npx vite --config tools/render-n20/vite.config.ts`
2. open `http://localhost:5197/?all` and wait for "done" (writes `out/`, ignored by git)
3. `python tools/render-n20/pack.py` (needs Pillow, writes `public/n20_mini`)
