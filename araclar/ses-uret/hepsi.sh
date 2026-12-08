#!/usr/bin/env bash
# Bütün eksik sesleri üretir; çökerse (ekran kartı belleği vb.) kaldığı yerden yeniden başlar.
#   bash araclar/ses-uret/hepsi.sh
cd "$(dirname "$0")/../.." || exit 1
PY=/d/ai_denemeler_venv/Scripts/python.exe
D=araclar/ses-uret
node araclar/okuyucu-listesi.js "$D/okuyucu.json" || exit 1
node araclar/soz-listesi.js "$D/soz.tsv" || exit 1
for deneme in $(seq 1 20); do
  PYTHONIOENCODING=utf-8 "$PY" "$D/uret.py" "$D/okuyucu.json" "$D/soz.tsv" 2>>"$D/hata.log" && exit 0
  echo "$(date +%H:%M:%S) çöktü, yeniden başlıyor ($deneme)" >> "$D/ilerleme.log"
  sleep 15
done
exit 1
