# Define Command Handler

## Command
`/memory-palace define <concept>`

Gives a short answer about one stored concept, without a quiz.

## Execution Flow

1. **Search the Palaces**
   - Search every palace of the current context, and the global ones, for the concept in `subject`, then in `content`
   - Also try the full form of an abbreviation, such as "two-phase commit" for `2pc`

2. **Check the Name**
   - Run the name check as in step 3 of `recall.md`. If it prints a warning, do what the warning says

3. **Answer**
   - One match: show the subject, the image in a few words, the content in one sentence, and where it is stored
   - Several matches: show one line for each and ask which one
   - Use only what the memory says. If you add anything from your own knowledge, say that it is not from the palace
   - Show confidence and last recall only if the memory has them

4. **Do Not Change the Memory**
   - A lookup is not a recall, so leave `recallCount`, `lastRecalled` and `confidence` as they are

## Error Handling

- **Not found**: Say that it is not stored, name the closest subjects, and offer `/memory-palace store <concept>`
- **No palaces**: Guide to `/memory-palace create`

## Example

```
> /memory-palace define cap

🔍 CAP Theorem
🖼️ A three-headed dragon that can feed only two heads
📖 Pick two of three: consistency, availability, partition tolerance
📍 System Design Citadel → Consistency Corner

More: /memory-palace recall "CAP theorem"
```
