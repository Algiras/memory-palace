# Tour Command Handler

## Command
`/memory-palace tour`

Walks through every locus of the active palace, in order, and lets the user recall each memory.

## Execution Flow

1. **Load the Active Palace**
   - Take `activePalace` from `~/memory/config.json`, or from `currentContext` in that file
   - If none is set, or its file is missing: list the palaces and ask which one to tour

2. **Plan the Route**
   - Start at the locus without a `parent`, and visit its `children` before the next one
   - Then visit any locus that was not reached, so that none is left out
   - Say how many loci and memories there are, and offer to tour only a part when there are more than 15 memories

3. **Walk**
   - At each locus, describe its `anchor` and `description`. If it has no memories, say so and move on
   - For each memory follow steps 5b to 5d of `recall.md`: show the image, wait for the user's answer, then show the content and update the memory
   - Show one memory at a time, and never the content before the user has answered
   - The user can say `skip`, `back` or `stop` at any time

4. **Finish**
   - Say how many memories were recalled, and list those that were missed
   - After `stop`, count only the memories that were visited
   - Suggest `/memory-palace red-queen weak-spots` if any were missed

## Error Handling

- **Empty palace**: Guide to `/memory-palace store`

## Example

```
> /memory-palace tour

🏛️ TypeScript Mastery: 4 loci, 7 memories

📍 1 of 4: Grand Entrance
Oak doors carved with glowing symbols creak open.

Memory 1 of 7
🖼️ A giant container with a magnifying glass for a lid takes the shape of whatever you put in.
🤔 What does this stand for?
```
