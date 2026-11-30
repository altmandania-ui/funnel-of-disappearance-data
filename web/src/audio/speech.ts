/**
 * Reads a survivor's words aloud with the browser's built-in speech synthesis.
 * It is deliberately a flat machine voice: it must never pass for the person themselves.
 */
export class Narrator {
  private voice: SpeechSynthesisVoice | null = null;
  private readonly synth: SpeechSynthesis | null = "speechSynthesis" in window ? window.speechSynthesis : null;

  constructor() {
    if (!this.synth) return;
    const pick = () => {
      const voices = this.synth!.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
      // flat, plainly synthetic voices first (the first three ship with macOS); otherwise any English voice, pitched down
      this.voice = ["Fred", "Ralph", "Albert"].map((name) => voices.find((v) => v.name.startsWith(name))).find(Boolean) ?? voices[0] ?? null;
    };
    pick();
    this.synth.addEventListener("voiceschanged", pick);
  }

  get available() { return !!this.synth; }

  speak(text: string, onEnd?: () => void) {
    if (!this.synth) return;
    this.synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (this.voice) u.voice = this.voice;
    u.lang = this.voice?.lang ?? "en-US";
    u.rate = 0.82;
    u.pitch = 0.6;
    u.volume = 1;
    if (onEnd) u.onend = onEnd;
    this.synth.speak(u);
  }

  stop() { this.synth?.cancel(); }
}
