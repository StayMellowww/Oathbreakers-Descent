// The desktop app's save store: one file a key, replaced whole. The new text is written beside the old and forced to
// the disk, then renamed over it, so a crash or a power cut leaves the old save or the new one, never half of one.
import fs from "node:fs";
import path from "node:path";

const KEYS = /^oathbreaker\.[a-zA-Z-]{1,40}$/;
const wait = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

export class SaveFiles {
  constructor(folder) { this.folder = folder; }

  file(key) {
    if (typeof key !== "string" || !KEYS.test(key)) throw new Error("Unknown save name.");
    return path.join(this.folder, `${key}.json`);
  }

  getItem(key) {
    try { return fs.readFileSync(this.file(key), "utf8"); }
    catch (failure) { if (failure.code === "ENOENT") return null; throw failure; }
  }

  setItem(key, text) {
    const file = this.file(key), fresh = `${file}.new`;
    fs.mkdirSync(this.folder, { recursive: true });
    const handle = fs.openSync(fresh, "w");
    try { fs.writeFileSync(handle, String(text)); fs.fsyncSync(handle); }
    finally { fs.closeSync(handle); }
    // A virus scanner or a sync tool can hold the old file for a moment.
    for (let tries = 0; ; tries++) {
      try { fs.renameSync(fresh, file); return; }
      catch (failure) { if (tries >= 5 || !["EPERM", "EACCES", "EBUSY"].includes(failure.code)) throw failure; wait(20); }
    }
  }

  removeItem(key) { fs.rmSync(this.file(key), { force: true }); }
}
