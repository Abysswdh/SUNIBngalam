'use client';

// ═══════════════════════════════════════════════════
// Audio Manager — Web Audio API based
// Synthesized SFX + BGM, no external files needed
// ═══════════════════════════════════════════════════

type SFXType = 'click' | 'hover' | 'success' | 'reward' | 'levelUp' | 'cardDrag' | 'cardDrop' | 'questComplete' | 'error' | 'navigate';
type BGMContext = 'study' | 'duel' | 'guild' | 'idle';

class AudioManager {
    private ctx: AudioContext | null = null;
    private sfxEnabled = true;
    private bgmEnabled = false;
    private sfxVolume = 0.5;
    private bgmVolume = 0.3;
    private bgmOsc: OscillatorNode | null = null;
    private bgmGain: GainNode | null = null;
    private currentBGM: BGMContext = 'idle';

    private getCtx(): AudioContext {
        if (!this.ctx) {
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        return this.ctx;
    }

    configure(opts: { sfxEnabled?: boolean; bgmEnabled?: boolean; sfxVolume?: number; bgmVolume?: number }) {
        if (opts.sfxEnabled !== undefined) this.sfxEnabled = opts.sfxEnabled;
        if (opts.bgmEnabled !== undefined) this.bgmEnabled = opts.bgmEnabled;
        if (opts.sfxVolume !== undefined) this.sfxVolume = opts.sfxVolume;
        if (opts.bgmVolume !== undefined) {
            this.bgmVolume = opts.bgmVolume;
            if (this.bgmGain) this.bgmGain.gain.value = opts.bgmVolume;
        }
        if (opts.bgmEnabled === false) this.stopBGM();
        if (opts.bgmEnabled === true && this.currentBGM) this.playBGM(this.currentBGM);
    }

    // ── SFX ──
    playSFX(type: SFXType) {
        if (!this.sfxEnabled) return;
        try {
            const ctx = this.getCtx();
            const now = ctx.currentTime;
            const gain = ctx.createGain();
            gain.connect(ctx.destination);
            gain.gain.value = this.sfxVolume * 0.3;

            switch (type) {
                case 'click': {
                    const osc = ctx.createOscillator();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(800, now);
                    osc.frequency.exponentialRampToValueAtTime(600, now + 0.06);
                    osc.connect(gain);
                    gain.gain.setValueAtTime(this.sfxVolume * 0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                    osc.start(now);
                    osc.stop(now + 0.08);
                    break;
                }
                case 'hover': {
                    const osc = ctx.createOscillator();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(1200, now);
                    osc.connect(gain);
                    gain.gain.setValueAtTime(this.sfxVolume * 0.05, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
                    osc.start(now);
                    osc.stop(now + 0.04);
                    break;
                }
                case 'success':
                case 'questComplete': {
                    [523, 659, 784].forEach((freq, i) => {
                        const osc = ctx.createOscillator();
                        osc.type = 'sine';
                        osc.frequency.value = freq;
                        const g = ctx.createGain();
                        g.connect(ctx.destination);
                        g.gain.setValueAtTime(0, now + i * 0.12);
                        g.gain.linearRampToValueAtTime(this.sfxVolume * 0.2, now + i * 0.12 + 0.02);
                        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.2);
                        osc.connect(g);
                        osc.start(now + i * 0.12);
                        osc.stop(now + i * 0.12 + 0.2);
                    });
                    break;
                }
                case 'reward': {
                    [660, 880, 1047, 1320].forEach((freq, i) => {
                        const osc = ctx.createOscillator();
                        osc.type = 'triangle';
                        osc.frequency.value = freq;
                        const g = ctx.createGain();
                        g.connect(ctx.destination);
                        g.gain.setValueAtTime(0, now + i * 0.1);
                        g.gain.linearRampToValueAtTime(this.sfxVolume * 0.15, now + i * 0.1 + 0.02);
                        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.25);
                        osc.connect(g);
                        osc.start(now + i * 0.1);
                        osc.stop(now + i * 0.1 + 0.25);
                    });
                    break;
                }
                case 'levelUp': {
                    [523, 659, 784, 1047, 1319].forEach((freq, i) => {
                        const osc = ctx.createOscillator();
                        osc.type = 'sine';
                        osc.frequency.value = freq;
                        const g = ctx.createGain();
                        g.connect(ctx.destination);
                        g.gain.setValueAtTime(0, now + i * 0.15);
                        g.gain.linearRampToValueAtTime(this.sfxVolume * 0.2, now + i * 0.15 + 0.03);
                        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.4);
                        osc.connect(g);
                        osc.start(now + i * 0.15);
                        osc.stop(now + i * 0.15 + 0.4);
                    });
                    break;
                }
                case 'cardDrag': {
                    const osc = ctx.createOscillator();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(400, now);
                    osc.frequency.exponentialRampToValueAtTime(500, now + 0.08);
                    osc.connect(gain);
                    gain.gain.setValueAtTime(this.sfxVolume * 0.1, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                    osc.start(now);
                    osc.stop(now + 0.1);
                    break;
                }
                case 'cardDrop': {
                    const osc = ctx.createOscillator();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(600, now);
                    osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
                    osc.connect(gain);
                    gain.gain.setValueAtTime(this.sfxVolume * 0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                    osc.start(now);
                    osc.stop(now + 0.12);
                    break;
                }
                case 'error': {
                    [300, 250].forEach((freq, i) => {
                        const osc = ctx.createOscillator();
                        osc.type = 'square';
                        osc.frequency.value = freq;
                        const g = ctx.createGain();
                        g.connect(ctx.destination);
                        g.gain.setValueAtTime(0, now + i * 0.12);
                        g.gain.linearRampToValueAtTime(this.sfxVolume * 0.1, now + i * 0.12 + 0.01);
                        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.15);
                        osc.connect(g);
                        osc.start(now + i * 0.12);
                        osc.stop(now + i * 0.12 + 0.15);
                    });
                    break;
                }
                case 'navigate': {
                    const osc = ctx.createOscillator();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(600, now);
                    osc.frequency.exponentialRampToValueAtTime(900, now + 0.06);
                    osc.connect(gain);
                    gain.gain.setValueAtTime(this.sfxVolume * 0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                    osc.start(now);
                    osc.stop(now + 0.08);
                    break;
                }
            }
        } catch {
            // Audio not available
        }
    }

    // ── BGM ──
    playBGM(context: BGMContext) {
        if (!this.bgmEnabled) {
            this.currentBGM = context;
            return;
        }
        if (this.currentBGM === context && this.bgmOsc) return;

        this.stopBGM();
        this.currentBGM = context;

        try {
            const ctx = this.getCtx();
            const gain = ctx.createGain();
            gain.connect(ctx.destination);
            gain.gain.value = this.bgmVolume * 0.15;
            this.bgmGain = gain;

            const osc = ctx.createOscillator();
            const freqs: Record<BGMContext, number> = {
                study: 220,
                duel: 330,
                guild: 262,
                idle: 196,
            };
            osc.type = 'sine';
            osc.frequency.value = freqs[context];
            osc.connect(gain);
            osc.start();
            this.bgmOsc = osc;
        } catch {
            // Audio not available
        }
    }

    stopBGM() {
        try {
            this.bgmOsc?.stop();
        } catch { /* already stopped */ }
        this.bgmOsc = null;
        this.bgmGain = null;
    }
}

const audioManager = typeof window !== 'undefined' ? new AudioManager() : null;

export function playSFX(type: SFXType) {
    audioManager?.playSFX(type);
}

export function playBGM(context: BGMContext) {
    audioManager?.playBGM(context);
}

export function stopBGM() {
    audioManager?.stopBGM();
}

export function configureAudio(opts: { sfxEnabled?: boolean; bgmEnabled?: boolean; sfxVolume?: number; bgmVolume?: number }) {
    audioManager?.configure(opts);
}
