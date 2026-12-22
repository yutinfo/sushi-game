# Neko Sushi

A touch-first Thai sushi counter game. Play a 60-second shift or practice without a clock. Match any ticket by tapping or dragging rice, a topping and optional sauce onto the plate. Serve with the bell or drag to a ticket. The first salmon nigiri is ready to serve. Pause to change mode. Best score stays in the browser.

## Run locally

From the repository root run `python3 -m http.server 8080 --directory dist` and open http://localhost:8080. Deploy the contents of dist to any static host. No build, dependencies, accounts, or backend required for the game itself.

## Layout

- dist/index.html and style.css — responsive game table and controls
- dist/game.js — shift clock, recipe queue, pointer controls and scoring
- dist/sound.js — synthesized Web Audio effects
- dist/*.webp — original AI-assisted artwork prepared for this game

## Smoke test

Serve the opening salmon. Try a wrong ticket, undo and fix the recipe. Switch tabs mid-shift and check the pause state. Confirm a timed-out shift shows results, then start practice and check that no countdown runs.
