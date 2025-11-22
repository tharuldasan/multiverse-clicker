// Simple sound effect utilities using Web Audio API
class SoundEffects {
  private audioContext: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  playClick() {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.1);
    } catch (e) {
      // Silently fail if audio context is not available
    }
  }

  playPurchase() {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.value = 600;
      oscillator.type = 'square';

      gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.3);

      // Second note
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.frequency.value = 800;
      osc2.type = 'square';
      gain2.gain.setValueAtTime(0.2, ctx.currentTime + 0.1);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc2.start(ctx.currentTime + 0.1);
      osc2.stop(ctx.currentTime + 0.4);
    } catch (e) {
      // Silently fail if audio context is not available
    }
  }

  playLevelUp() {
    try {
      const ctx = this.getContext();
      const notes = [400, 500, 600, 800];
      
      notes.forEach((freq, i) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.value = freq;
        oscillator.type = 'sine';

        const startTime = ctx.currentTime + (i * 0.1);
        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.2);
      });
    } catch (e) {
      // Silently fail if audio context is not available
    }
  }

  playUnlock() {
    try {
      const ctx = this.getContext();
      // Triumphant victory sound with ascending notes
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
      
      notes.forEach((freq, i) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.value = freq;
        oscillator.type = 'sine';

        const startTime = ctx.currentTime + (i * 0.12);
        gainNode.gain.setValueAtTime(0.35, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.3);
      });

      // Add a harmonious chord at the end
      const chordNotes = [1046.50, 1318.51, 1567.98]; // C6, E6, G6
      chordNotes.forEach((freq) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.value = freq;
        oscillator.type = 'sine';

        const startTime = ctx.currentTime + 0.6;
        gainNode.gain.setValueAtTime(0.25, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.5);
      });
    } catch (e) {
      // Silently fail if audio context is not available
    }
  }

  playUniverseTravel(universeId: number) {
    try {
      const ctx = this.getContext();
      
      // Different sound themes for each universe
      const universeSounds = [
        // 0: Pixel Plains - Simple, cheerful melody
        [523.25, 587.33, 659.25, 698.46],
        // 1: Crystal Cave - High, crystalline notes
        [1046.50, 1174.66, 1318.51, 1567.98],
        // 2: Fire World - Aggressive, descending notes
        [987.77, 880.00, 783.99, 698.46],
        // 3: Ice Planet - Slow, cold ethereal tones
        [329.63, 369.99, 415.30, 466.16],
        // 4: Future City - Electronic, synthetic feel
        [440.00, 554.37, 659.25, 830.61],
        // 5: Energy Dimension - Fast, electric pulses
        [880.00, 1108.73, 1318.51, 1661.22],
        // 6: God Realm - Majestic, divine harmony
        [261.63, 329.63, 392.00, 523.25],
        // 7: Multiverse Core - Complex, cosmic blend
        [349.23, 493.88, 739.99, 987.77],
      ];

      const notes = universeSounds[universeId] || universeSounds[0];
      
      notes.forEach((freq, i) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.value = freq;
        // Vary oscillator type by universe for different timbres
        oscillator.type = universeId % 2 === 0 ? 'sine' : 'triangle';

        const startTime = ctx.currentTime + (i * 0.08);
        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.25);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.25);
      });
    } catch (e) {
      // Silently fail if audio context is not available
    }
  }
}

export const soundEffects = new SoundEffects();
