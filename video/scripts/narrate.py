"""Records the narration with Kokoro (pip install kokoro soundfile) and prints each length in frames."""

from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline

LINES = {
    "01-intro": "Memory Palace. Ancient wisdom meets modern AI. A way to organize what an AI should remember.",
    "02-problem": "Large language models face two problems. Loading everything they might need takes up their context. And when they do not know something, they can make it up.",
    "03-smashin": "Smashin Scope encoding turns an abstract idea into a vivid image, using twelve factors. Substitute, movement, absurd, sensory, humor, interact, numbers, symbols, color, oversize, position, and emotion.",
    "04-hierarchy": "The index finds a memory in two steps. First the topic, then the memory. With a thousand generated memories, that loads sixty-four percent less text than loading them all.",
    "05-verification": "Each memory hides a unique phrase. If an answer leaves it out, the memory was probably not used. The phrase does not prove that an answer is true.",
    "06-redqueen": "The Red Queen Protocol, named after Lewis Carroll's Through the Looking-Glass, uses four agents to test and strengthen memories. Examiner, learner, evaluator, and evolver.",
    "07-results": "How well does it work? In a small test, plain search found the right passage slightly more often. Checking real answers, and testing with people, is still to come.",
    "08-outro": "Get started today. Install with N P X, memory palace red queen. Ancient wisdom meets modern AI.",
}

if __name__ == "__main__":
    out = Path(__file__).resolve().parent.parent / "public" / "audio"
    speak = KPipeline(lang_code="b", repo_id="hexgrad/Kokoro-82M")
    for name, text in LINES.items():
        sound = np.concatenate([np.asarray(part.audio) for part in speak(text, voice="bf_emma")])
        sf.write(out / f"{name}.wav", sound, 24000)
        print(name, round(len(sound) / 24000 * 30))
