# ChefFamily AI

A small JavaScript prototype for a personal kitchen AI helper built around the requested 5-phase user flow: welcome, inventory, recipe matching, guided cooking, and rewards.

## How to run

1. Open `index.html` in a browser, or use VS Code Live Server.
2. Pick a profile and step through the flow.

## What is included

- Profile selection with adult and child context
- Inventory dashboard with `Use-Me-First` highlighting
- Recipe matching based on hunger, time, and helper profiles
- Guided cooking with role splitting, safety notes, and mini-games
- Completion state with XP, badges, photo moment, and inventory update

## Flow reference

```mermaid
graph TD
	A[App Start] --> B{Profile Choice}
	B -- Child --> C[Child UI: playful and voice-first]
	B -- Adult --> D[Admin UI: functional]

	C & D --> E[Inventory Check / Scan]
	E --> F[AI suggests recipes]
	F --> G[Start cooking mode]

	G --> H[Task splitting]
	H -- Pro task --> I[Technical guidance]
	H -- Kid task --> J[Gamified mission]

	J --> K{Minigame solved?}
	K -- Yes --> L[Next step]
	I --> L

	L --> M[Meal ready & photo]
	M --> N[XP award & inventory update]
	N --> B
```