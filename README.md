# QuestCompanion Prototype

A frontend prototype implementing the core mechanics from the provided "AI-Powered Productivity RPG" spec.

## Included systems
- Character panel with HP/Energy/XP + D&D stats.
- Task (quest) creation and completion loop with priority rewards.
- Adventure button with weighted random outcomes (item/scenario/funny finds).
- AI personality generator that saves a structured JSON profile in local storage.
- RPG placeholder page for future expansion.

## Run
```bash
python3 -m http.server 4173
```
Then open <http://localhost:4173>.

## Notes
- Data persists in browser `localStorage`.
- This is intentionally backend-free to keep the repository self-contained in restricted environments.
