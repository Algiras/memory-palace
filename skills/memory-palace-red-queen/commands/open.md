# Open Command Handler

## Command
`/memory-palace open <name>`

Makes a palace the active one. `store`, `recall`, `tour` and `status` then use it.

## Execution Flow

1. **Find the Context**
   - Read `~/memory/config.json`. Use the project folder if the context is `project`, otherwise `~/memory/global/`

2. **Find the Palace**
   - Look in `palace-registry.json` for a palace whose `id` or `name` matches, ignoring case
   - One palace starts with or contains the given words: use it and say which one it is
   - Several match, or no name was given: list them and ask
   - None match: say so and list the palaces there are. Do not create one
   - Check that the palace file exists before going on

3. **Save the Choice**
   - Set `activePalace` in `~/memory/config.json` to the palace `id`. If the file keeps it inside `currentContext`, set it there
   - Keep every other setting in the file
   - In the registry, set the palace's `lastAccessed` to today and add 1 to `accessCount`

4. **Show the Palace**
   - Name, theme, number of loci and memories, counted from the palace file
   - The anchor of its `activeLocus`

## Error Handling

- **No palaces**: Guide to `/memory-palace create`
- **Registered but file missing**: Say which file is missing and keep the current active palace

## Example

```
> /memory-palace open typescript

🏛️ TypeScript Mastery is now active
Theme: Ancient Library | 4 loci | 7 memories
🚪 You are at the Grand Entrance: oak doors carved with glowing symbols

Next: /memory-palace tour | /memory-palace store <topic>
```
