// Başlangıç: tek ortak canvas'ı kurar ve oyunu açar (src/arayuz/kabuk.js).
import './arayuz/oyun.css';
import {tuvalKur} from './cizim/teknik/tuval.js';
import {kabukKur} from './arayuz/kabuk.js';

tuvalKur(document.getElementById('sahne'));
const k=kabukKur();
if(import.meta.env?.DEV) window.oyun=k; // geliştirici konsolundan durumu görmek için
