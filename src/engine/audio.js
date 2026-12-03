export class CathedralAudio {
  constructor() {
    this.voices = new Set();
    this.muted = true;
    this.relicCount = 0;
    this.inNarthex = true;
    this.ambientTones = [];
  }

  async enable() {
    if (!this.context) {
      const context = this.context = new AudioContext();
      const master = this.master = context.createGain();
      master.gain.value = 0;
      const limiter = context.createDynamicsCompressor();
      master.connect(limiter).connect(context.destination);
      this.ambience = context.createGain();
      this.ambience.gain.value = 0.42;
      this.combat = context.createGain();
      this.combat.gain.value = 0.8;
      this.ambience.connect(master);
      this.combat.connect(master);
      this.noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.6), context.sampleRate);
      let state = 1492;
      const samples = this.noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        samples[i] = state / 2147483648 - 1;
      }
      for (const [hz, level, cents] of [[55,0.05,0],[82.4,0.025,3],[110,0.016,-4],[164.8,0.012,7]]) {
        this.ambientTones.push({hz,oscillator:this.tone(hz, level, 0, Infinity, "sine", this.ambience, cents)});
      }
      const wind = context.createBufferSource();
      wind.buffer = this.noise;
      wind.loop = true;
      const low = context.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 95;
      wind.connect(low);
      this.voice(wind, low, 0.085, 0, Infinity, this.ambience);
      this.applyAmbientState();
    }
    await this.context.resume();
    this.setMuted(false);
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.setTargetAtTime(muted ? 0 : 0.54, this.context.currentTime, 0.02);
  }

  setPaused(paused) {
    if (!this.context) return;
    const request = paused ? this.context.suspend() : this.context.resume();
    request.catch(() => {});
  }

  setRelicsSacrificed(count) {
    this.relicCount=Math.max(0,Math.min(7,Math.trunc(count)));
    this.applyAmbientState();
  }

  setRoom(inNarthex) {
    this.inNarthex=Boolean(inNarthex);
    this.applyAmbientState();
  }

  applyAmbientState() {
    if(!this.context||!this.ambience)return;
    const now=this.context.currentTime,shift=Math.pow(2,-this.relicCount*0.2/12);
    for(const {hz,oscillator} of this.ambientTones)
      oscillator.frequency.setTargetAtTime(hz*shift,now,0.45);
    this.ambience.gain.setTargetAtTime(this.inNarthex?0.42:0.22,now,0.45);
  }

  voice(source, output, level, delay, duration, bus) {
    if (this.voices.size >= 32) {
      const first = [...this.voices].find(v => v.finite);
      if (!first) return;
      first.source.stop();
      this.voices.delete(first);
    }
    const context = this.context;
    const start = context.currentTime + delay;
    const amp = context.createGain();
    const finite = Number.isFinite(duration);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(level, start + 0.012);
    if (finite) amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    output.connect(amp).connect(bus);
    const voice = { source, finite };
    this.voices.add(voice);
    source.onended = () => {
      source.disconnect();
      if (source !== output) output.disconnect();
      amp.disconnect();
      this.voices.delete(voice);
    };
    source.start(start);
    if (finite) source.stop(start + duration + 0.01);
  }

  tone(hz, level, delay, duration, type, bus, cents = 0) {
    const node = this.context.createOscillator();
    node.type = type;
    node.frequency.value = hz;
    node.detune.value = cents;
    this.voice(node, node, level, delay, duration, bus);
    return node;
  }

  hiss(from, to, level, duration) {
    const node = this.context.createBufferSource();
    node.buffer = this.noise;
    const filter = this.context.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.85;
    filter.frequency.setValueAtTime(from, this.context.currentTime);
    filter.frequency.exponentialRampToValueAtTime(to, this.context.currentTime + duration);
    node.connect(filter);
    this.voice(node, filter, level, 0, duration, this.combat);
  }

  voiceChime(speaker,letter) {
    if(this.muted||this.context?.state!=="running")return;
    const pitch={vespera:554.37,cassian:146.83,roland:220,maelis:369.99}[speaker];
    if(!pitch)return;
    const hz=pitch*[1,1.12246,1,.94387][letter%4];
    this.tone(hz,.029,0,.115,"sine",this.combat);
    this.tone(hz*2.01,.009,.006,.085,"sine",this.combat);
  }

  play(cue) {
    if (this.muted || this.context?.state !== "running") return;
    if (cue === "bell" || cue === "altar") {
      const root = cue === "altar" ? 147 : 220;
      [[0.5,.18,1.2],[1,.2,1.8],[2.01,.12,1.2],[2.76,.08,.92],[4.15,.045,.66],[5.42,.022,.46]].forEach(([partial,level,duration],i)=>
        this.tone(partial*root,level,i*.003,duration,"sine",this.combat,i%2?2:-2));
      this.hiss(5200,740,.12,.18);
    } else if (cue === "blade") {
      this.hiss(3100,520,.18,.16);
      this.tone(695,.055,0,.12,"triangle",this.combat);
      this.tone(1127,.035,.002,.09,"sine",this.combat);
    } else if (cue === "whip") {
      this.hiss(5100,220,.3,.14);
      this.tone(940,.025,.025,.08,"triangle",this.combat);
    } else if (cue === "clang") {
      this.hiss(3600,520,.16,.13);
      this.tone(312,.075,0,.22,"triangle",this.combat);
      this.tone(587,.048,.004,.18,"sine",this.combat,4);
      this.tone(941,.027,.008,.12,"sine",this.combat,-6);
    } else if (cue === "armor") {
      this.hiss(920,170,.18,.16);
      this.tone(174,.06,0,.2,"triangle",this.combat);
      this.tone(261,.035,.006,.14,"sine",this.combat,-5);
    } else if (cue === "parry") {
      this.tone(784,.09,0,.55,"sine",this.combat);
      this.tone(1178,.055,.006,.43,"sine",this.combat,5);
      this.tone(1568,.026,.012,.31,"triangle",this.combat,-4);
    } else if (cue === "focus") {
      this.tone(55,.08,0,.72,"sine",this.combat);
      this.tone(82.4,.052,.025,.64,"triangle",this.combat,-3);
      this.tone(110,.03,.05,.52,"sine",this.combat,2);
    } else if (cue === "step") {
      this.hiss(380,130,.065,.07);
      this.tone(92,.024,0,.055,"triangle",this.combat);
    } else if (cue === "swap") {
      this.hiss(3400,680,.12,.095);
      this.tone(880,.045,0,.09,"triangle",this.combat);
      this.tone(1318,.025,.014,.1,"sine",this.combat,3);
    } else if (cue === "kick") {
      this.hiss(620,160,.12,.09);
      this.tone(124,.04,0,.13,"triangle",this.combat);
    } else if (cue === "organ") {
      for (const [hz, level] of [[110,0.095],[165,0.052],[220,0.038],[330,0.018]]) {
        this.tone(hz, level, 0, 0.85, "triangle", this.combat);
      }
    } else {
      this.hiss(750, 120, 0.2, 0.22);
    }
  }
}
