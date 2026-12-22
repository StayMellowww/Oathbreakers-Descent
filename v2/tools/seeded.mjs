// The practised clears are one fight per seed, none depending on another. The verifier plays them in different worker
// threads (5.1) and hands them to the section that judges them; run anywhere else, each is played where it is asked for.
export const played = new Map();
export const seeded = (key, seeds, play) => seeds.map(seed => played.get(`${key}/${seed}`) ?? play(seed));
