# Memory Palace + Red Queen

> **A Claude Code skill for durable knowledge through vivid encoding + adversarial testing.**

Memory without testing is belief without verification. This **Claude Code skill** combines the ancient *method of loci* (vivid spatial encoding) with the **Red Queen Protocol** (continuous adversarial testing) to create memories that stick and stay accurate.

**The Problem:** Traditional memory systems store information but don't verify it. Result? Confident hallucinations and rapid decay.

**The Solution:** Four specialized agents (Examiner, Learner, Evaluator, Evolver) continuously challenge your knowledge, identifying gaps before they become failures.

[![Website](https://img.shields.io/badge/Website-Live-blue)](https://algiras.github.io/memory-palace/)
[![Paper](https://img.shields.io/badge/Paper-Read-green)](https://algiras.github.io/memory-palace/book/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)
[![npm](https://img.shields.io/npm/v/memory-palace-red-queen)](https://www.npmjs.com/package/memory-palace-red-queen)

```bash
# Install via npm (recommended)
npx memory-palace-red-queen

# Or via Skills CLI
npx skills add https://github.com/Algiras/memory-palace --skill memory-palace-red-queen
```

## What Has Been Measured

Most of Memory Palace is a design, tested so far only in simulations and small benchmarks. In January 2027 every figure was checked against the code and the saved results, and those without a source were removed.

| Test | Result |
|------|--------|
| Text loaded, against putting all memories in the prompt | 54-64% less with 10-1,000 generated memories, 78% less with 93 real ones |
| Text loaded, against a search that returns the best matches | 16% less on RAGBench (100 questions), no real difference on SQuAD (30 questions) |
| Right passage in the top 3 on SQuAD | 50%, against 57% for flat search |
| Relevance on RAGBench | 0.475, against 0.498 for flat search |
| Red Queen, 5 rounds, weak memories (simulated) | 35% fewer reviews |
| Verification tokens | Show that a memory was loaded, not that the answer is true: none of 36 false AI answers were caught |
| Name check | Warns when a memory is about something with a similar name. Cut false AI answers from 18 of 60 to 0 of 60 when the AI sees only one wrong memory. In real recalls of 2,000 memories: 2 of 10 without it, 0 of 10 with it, too few to be sure |

So two-step retrieval saves a lot of text compared with loading everything, but plain search is still slightly better at finding the right passage. [The paper](https://algiras.github.io/memory-palace/book/) lists every run.

## SMASHIN SCOPE Encoding

The SMASHIN SCOPE mnemonic encoding system creates memorable, multi-channel representations:
- **S**ubstitute, **M**ovement, **A**bsurd, **S**ensory, **H**umor, **I**nteract, **N**umbers
- **S**ymbols, **C**olor, **O**versize, **P**osition, **E**motion

Whether a higher score makes memories easier to retrieve has not been measured.

## Quick Start

```bash
# Create a palace
/memory-palace create "TypeScript Mastery" "Ancient Library"

# Store information
/memory-palace store "generics"

# Recall with semantic search
/memory-palace recall

# Run adversarial testing
/memory-palace red-queen weak-spots
```

## Architecture

![System Architecture](paper/figures/system_architecture.png)

```
~/memory/
├── config.json              # System configuration
├── global/                  # Cross-project knowledge
│   ├── palace-registry.json
│   ├── meta-index.md
│   └── *.json               # Palaces
└── project/{id}/            # Project-specific knowledge
```

## Red Queen Protocol

> *"It takes all the running you can do, to keep in the same place."*
> — The Red Queen, *Through the Looking-Glass* (Lewis Carroll)

Named after Lewis Carroll's famous quote, the Red Queen Protocol represents the insight that constant adversarial testing is required just to maintain knowledge—without it, memories decay and hallucinations creep in. Four specialized agents continuously challenge and strengthen memories:

```
                    PRE-LEARNING PHASE
                    ┌─────────────────┐
                    │  Red Queen      │
                    │  Rounds (0-5)   │
                    │  ↓              │
                    │  Test → Boost   │
                    │  weak memories  │
                    └────────┬────────┘
                             │
                    RUNTIME PHASE
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  EXAMINER   │────►│   LEARNER   │────►│  EVALUATOR  │
│  (haiku)    │     │   (haiku)   │     │   (haiku)   │
│ Generate Qs │     │ Blind recall│     │ Score gaps  │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │   EVOLVER   │
                                        │   (opus)    │
                                        │ Strengthen  │
                                        └─────────────┘
```

**Pre-learning**: Run `--red-queen-rounds 5` to strengthen weak memories before deployment.

## Commands

| Command | Description |
|---------|-------------|
| `/memory-palace create <name>` | Create a new memory palace |
| `/memory-palace store <topic>` | Store a memory in current palace |
| `/memory-palace recall [topic]` | Walk through with semantic search |
| `/memory-palace define <concept>` | Short answer without a quiz |
| `/memory-palace navigate` | Overview of palaces, weak spots and links |
| `/memory-palace open <name>` | Set active palace |
| `/memory-palace tour` | Walk through the whole palace |
| `/memory-palace red-queen` | Run adversarial recall testing |
| `/memory-palace interview` | Timed rapid-fire Q&A mode |
| `/memory-palace status` | Show memory statistics |

## Installation

The skill starts **completely empty** - you build your own palaces from scratch.

### Quick Install (Skills CLI)

The easiest way to install Memory Palace is using the Skills CLI:

```bash
# Install the skill directly from GitHub
npx skills add https://github.com/Algiras/memory-palace --skill memory-palace-red-queen

# Verify installation
/memory-palace status
```

### Finding Other Skills

Use the Skills CLI to discover and install other agent skills:

```bash
# Search for skills by keyword
npx skills find react performance
npx skills find testing

# Install a specific skill
npx skills add <owner>/<repo>@<skill-name> -g -y

# Check for updates
npx skills check

# Update all installed skills
npx skills update
```

Browse available skills at: [skills.sh](https://skills.sh/)

### Prerequisites (Manual Install)

- [Claude Code](https://claude.ai/code) installed and configured
- Git for cloning the repository
- Node.js (optional, for development)

### Method 1: Direct Copy (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/Algiras/memory-palace.git
cd memory-palace

# 2. Copy skill files to Claude Code skills directory
mkdir -p ~/.claude/skills/memory-palace-red-queen
cp -r skills/memory-palace-red-queen/* ~/.claude/skills/memory-palace-red-queen/

# 3. Create storage directories
mkdir -p ~/memory/global ~/memory/project

# 4. Verify installation
ls ~/.claude/skills/memory-palace-red-queen/
# Should show: README.md, SKILL.md, commands/, subagents/, etc.
```

### Method 2: Symlink (For Development)

```bash
# Clone the repository
git clone https://github.com/Algiras/memory-palace.git
cd memory-palace

# Create symlink for easy updates
ln -s $(pwd)/skills/memory-palace-red-queen ~/.claude/skills/memory-palace-red-queen

# Create storage directories
mkdir -p ~/memory/global ~/memory/project
```

### Method 3: Manual Installation

1. Download the repository: `git clone https://github.com/Algiras/memory-palace.git`
2. Copy the `skills/memory-palace-red-queen/` folder contents
3. Paste into `~/.claude/skills/memory-palace-red-queen/` (create if doesn't exist)
4. Create `~/memory/global` and `~/memory/project` directories

### Verify Installation

Open Claude Code and run:
```
/memory-palace status
```

You should see a message like:
```
🏛️ Memory Palace Status
📊 0 memories | 0 palaces | Storage: ~/memory/
✅ Skill active and ready
```

### Create Your First Palace

```bash
# Create a palace
/memory-palace create "My First Palace" "Ancient Library"

# Store your first memory
/memory-palace store "important concept"
# Follow the prompts to create a vivid mental image

# Recall your memories
/memory-palace recall

# Run adversarial testing
/memory-palace red-queen weak-spots
```

### Uninstallation

```bash
# Remove the skill
rm -rf ~/.claude/skills/memory-palace-red-queen

# Optional: Remove stored memories (backup first!)
rm -rf ~/memory/
```

## Benchmarks

Run LLM retrieval benchmarks with Gemini or Ollama models on standard QA datasets:

```bash
cd paper/code
python -m venv .venv
source .venv/bin/activate
pip install numpy requests datasets google-generativeai

# Standard QA benchmark on SQuAD (local Ollama)
python legacy/standard_benchmark.py --backend ollama --dataset squad --samples 100

# Standard QA benchmark on SQuAD (Gemini API)
# Add GEMINI_API_KEY to .env
python legacy/standard_benchmark.py --backend gemini --dataset squad --samples 100

# TriviaQA benchmark
python legacy/standard_benchmark.py --backend ollama --dataset triviaqa --samples 100

# Memory Palace retrieval benchmark
python legacy/ollama_benchmark.py

# Gemini API benchmark
python legacy/gemini_benchmark.py
```

### Datasets Used

| Dataset | Type | Size | Reference |
|---------|------|------|-----------|
| SQuAD 2.0 | Reading Comprehension | 100k+ QA pairs | Stanford |
| TriviaQA | Open-domain QA | 95k QA pairs | University of Washington |
| Natural Questions | Search QA | 300k+ queries | Google |

### Models Supported

| Backend | Embedding Model | LLM | Local/Cloud |
|---------|-----------------|-----|-------------|
| Ollama | nomic-embed-text | ministral-3:8b | Local |
| Gemini | embedding-001 | gemini-pro | Cloud (API) |

### Red Queen Pre-Learning

```bash
# Run benchmarks with Red Queen pre-learning rounds
cd paper/code
source .venv/bin/activate
python legacy/run_benchmarks.py --red-queen-rounds 5
```

## Documentation

- **Website**: https://algiras.github.io/memory-palace/ - Interactive documentation
- **Paper**: https://algiras.github.io/memory-palace/book/ - Academic manuscript (8 chapters)
- **Getting Started**: https://algiras.github.io/memory-palace/getting-started.html - Quick start guide
- **Evolutions**: https://algiras.github.io/memory-palace/evolutions.html - What was tested
- [SKILL.md](skills/memory-palace-red-queen/SKILL.md) - Full skill reference
- [evolutions/](evolutions/) - 11 tested hypotheses with results
- [paper/](paper/) - Research paper source and benchmarks

## Evolution History

11 ideas, and what testing them showed:

| Evolution | Status | Key Result |
|-----------|--------|------------|
| 001: SQLite Backend | ✅ Accepted | Experimental: 4x faster reads, 2-2.5x faster searches, slower writes |
| 002: Semantic Search | ✅ Accepted | Local 384-dimensional embeddings, precision not measured |
| 003: Hook System | ❌ Rejected | 8% gain in a simulation, against a goal of 40% |
| 004: Spaced Repetition | ✅ Accepted | Fibonacci intervals: 63% vs 49% average recall in a simulation, with 8 reviews instead of 5 |
| 005: Palace Architecture | ✅ Accepted | 15 grouped loci: 100% found, against 83% in one list (simulated) |
| 006: Export/Import | ✅ Accepted | Multi-format: Anki, Markdown, JSON, Gists |
| 007: Subagents | ✅ Accepted | 4 specialized agents |
| 008: Gamification | ◐ Hybrid | Adaptive: beginners get gamification, experts get utility |
| 009: Red Queen Pre-Learning | ✅ Accepted | 35% fewer reviews for weak memories (simulated) |
| 010: Hierarchical LLM Retrieval | ✅ Accepted | Less text than loading everything, no better at finding passages than flat search |
| 011: Verification Tokens | ✅ Accepted | Shows that a memory was loaded; caught none of 36 false AI answers |

See [evolutions/](evolutions/) or [online evolution history](https://algiras.github.io/memory-palace/evolutions.html) for full details.

## Research

This project explores the intersection of:
- **Hierarchical Retrieval**: 2-hop routing that loads one memory instead of all of them
- **Verification Tokens**: Phrases that show whether a memory was loaded
- **SMASHIN SCOPE Encoding**: 12-factor framework for memorable knowledge representations
- **Red Queen Protocol**: Adversarial testing that finds and strengthens weak memories
- **Method of Loci**: Ancient mnemonic principles applied to LLM memory architecture

## License

MIT License - See LICENSE for details.
