# Navigate Command Handler

## Command
`/memory-palace navigate [destination]`

| Use | Shows |
|-----|-------|
| `navigate` | All palaces and their loci |
| `navigate <destination>` | One palace, locus or topic |
| `navigate --weak` | The memories with the lowest confidence |
| `navigate --related <concept>` | The memories linked to a concept |

## Execution Flow

1. **Load the Palaces**
   - Read `palace-registry.json` and the palace files of the current context, and the global ones
   - Count loci and memories from the palace files

2. **Show the View**

   **All palaces:** each palace with its loci and the number of memories in each. Put palaces with a `parentPalace` under it.

   **A destination:** match it with palace names, then locus names, then the `subject` and `content` of memories. Show the locus with its anchor and the subjects of its memories. If it matches several places, list them and ask.

   **`--weak`:** up to 10 memories, lowest `confidence` first, with their palace and locus. Confidence goes from 1 to 5, and values below 1 are old ones from 0 to 1, so multiply those by 5. List memories without a confidence separately as "not tested yet".

   **`--related`:** the memories named in the `linkedTo` of the concept, and those that link to it. After them, and marked as "similar topic, not linked", you may list others about the same subject.

3. **Offer the Next Step**
   - `/memory-palace recall <topic>` for a memory, `/memory-palace open <name>` for a palace

## Rules

- Show only numbers that are in the files or counted from them. Do not estimate confidence or predict how fast it falls
- Navigating changes nothing. Only `open` changes the active palace

## Error Handling

- **No palaces**: Guide to `/memory-palace create`
- **Destination not found**: Say so and name the closest palaces, loci or subjects
- **Nothing linked**: Say so instead of inventing a link

## Example

```
> /memory-palace navigate

🗺️ 2 palaces, 11 memories

🏛️ TypeScript Mastery (active)
├── Grand Entrance: 3
└── Hall of Types: 4

🏛️ Career Path
└── Trailhead: 4

Go to: /memory-palace navigate <name>
```
