# 228 Fulton staircase study

A Next.js calculator for the lowered upper landing option. No environment variables are required.

## Run locally

Use Node.js 22 and run `npm install`, then `npm run dev`. Open http://localhost:3000. Run `npm run build` to check the production build.

## Deploy on Vercel

Import a Git repository containing this folder into Vercel and select the Next.js preset. Alternatively, run `npx vercel deploy` from this folder to create a preview from a signed-in Vercel account. Run `npx vercel deploy --prod` when that preview is ready to publish.

## Geometry

The model assumes a 98.5-inch total rise, 12 or 13 equal risers below the upper landing (one fewer tread than risers), a 36-inch landing width, and a 128-inch closet length. The upper landing can be flush (0 inches) or up to 12 inches below the upper floor. A lowered landing adds a separate step from the upper floor, and the flight risers divide the remaining height. Opening length is measured along the run from the start of the upper landing. Headroom is measured vertically from the inclined nosing line (or the floor after the last riser) to the modeled obstruction at the end of the opening. The 80-inch value is a comparison benchmark. The results are preliminary and depend on the actual framing and clearances.
