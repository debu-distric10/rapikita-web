// Membangun situs dan melayaninya di http://localhost:4173 (HP: adb reverse tcp:4173 tcp:4173).
import { bangun, layani } from './bantu.mjs';

const { url } = await layani(await bangun(), 4173);
console.log(url);
