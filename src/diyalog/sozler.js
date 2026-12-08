// Oyunun köylü sözleri: src/dil/tr/sozler verisi soz-kur.js ile kurulur.
import {sozleriKur} from './soz-kur.js';
import {kisiler,iyelik,rahmetli,baglac} from '../dil/tr/sozler/index.js';

export const {selamSozu,vedaSozu,neredeSozu,kiminSozu,kurtulduSozu,itirafSozu,hitap,butunSozler}=sozleriKur({kisiler,iyelik,rahmetli,baglac});
