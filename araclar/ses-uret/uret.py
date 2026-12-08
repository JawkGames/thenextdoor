# Toplu seslendirme: okuyucu parçaları ve köylü sözleri, VoxCPM2 ile (köylü seslerinin ilk üretildiği ayarlarla).
# Her kayıt, kişinin referans sesinin devamı gibi üretilir (prompt_wav + prompt_text + reference_wav), böylece ses
# sözden söze aynı kalır. Üretilen her kayıt Whisper ile yazıya dökülüp metinle karşılaştırılır; tutmazsa yeniden
# üretilir (en çok 3 deneme, en iyisi kalır). Var olan dosyaya dokunulmaz: yarıda kesilirse kaldığı yerden sürer.
#   D:\ai_denemeler_venv\Scripts\python.exe araclar/ses-uret/uret.py <okuyucu.json> <soz.tsv>
# (listeler: node araclar/okuyucu-listesi.js okuyucu.json · node araclar/soz-listesi.js soz.tsv — ya da hepsi.sh)
import csv, difflib, glob, json, os, re, subprocess, sys, tempfile, time
import numpy as np
import soundfile as sf

KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REF = os.path.join(KOK, 'araclar', 'ses-uret', 'referans')
GUNLUK = os.path.join(KOK, 'araclar', 'ses-uret', 'ilerleme.log')
BASARISIZ = os.path.join(KOK, 'araclar', 'ses-uret', 'supheli.tsv')
ESIK, DENEME = 0.80, 3


def yaz_gunluk(m):
    with open(GUNLUK, 'a', encoding='utf-8') as f:
        f.write(time.strftime('%H:%M:%S ') + m + '\n')
    print(m, flush=True)


def isler():
    out = []
    for x in json.load(open(sys.argv[1], encoding='utf-8')):
        out.append(dict(ses='okuyucu', dosya=x['dosya'], metin=x['metin'], soyle=x['soyle']))
    soz = list(csv.DictReader(open(sys.argv[2], encoding='utf-8'), delimiter='\t'))
    # önce kısa ve sık duyulan sözler, en son "bu kimin" cevapları
    soz.sort(key=lambda r: ('/sahip-' in r['dosya'], r['kisi']))
    for r in soz:
        out.append(dict(ses=r['kisi'], dosya=r['dosya'], metin=r['metin'], soyle=r['metin']))
    return [j for j in out if not os.path.exists(os.path.join(KOK, j['dosya']))]


def sade(t):
    t = t.replace('I', 'ı').replace('İ', 'i').lower()
    t = re.sub(r'[^\w\s]', ' ', t)
    return re.sub(r'\s+', '', t).strip()


TASIYICI = 'Sıradaki kapı: '


def adi_kes(wav, oran):
    # "Sıradaki kapı: <ad>." cümlesinden adı keser: adın önündeki son uzun sessizliği bulur.
    p = int(oran * 0.02)
    e = np.array([np.sqrt(np.mean(wav[k:k + p] ** 2)) for k in range(0, len(wav) - p, p)])
    if not len(e):
        return wav
    sessiz = e < max(e.max() * 0.06, 1e-4)
    bosluklar, k = [], 0
    while k < len(sessiz):
        if sessiz[k]:
            b = k
            while k < len(sessiz) and sessiz[k]:
                k += 1
            if k - b >= 6 and b * p > oran * 0.45 and k < len(sessiz) - 5:
                bosluklar.append((b, k))
        else:
            k += 1
    if not bosluklar:
        return wav
    b, k = max(bosluklar, key=lambda x: x[1] - x[0])  # en uzun duraklama: "kapı:" sonrası (adın içindeki kısa boşluk değil)
    return wav[max(0, (k - 3) * p):]


def main():
    is_listesi = isler()
    yaz_gunluk(f'BAŞLADI: {len(is_listesi)} kayıt eksik')
    if not is_listesi:
        return 0
    from voxcpm import VoxCPM
    import torch
    from transformers import pipeline
    snap = sorted(glob.glob(os.path.join(os.path.expanduser('~'), '.cache', 'huggingface', 'hub', 'models--openbmb--VoxCPM2', 'snapshots', '*')))
    model = VoxCPM.from_pretrained(snap[-1] if snap else 'openbmb/VoxCPM2', load_denoiser=False)
    oran = int(model.tts_model.sample_rate)
    asr = pipeline('automatic-speech-recognition', 'openai/whisper-small', device=0 if torch.cuda.is_available() else -1)
    ref_metin = open(os.path.join(REF, 'metin.txt'), encoding='utf-8').read().strip()
    oku_metin = open(os.path.join(REF, 'okuyucu.txt'), encoding='utf-8').read().strip()

    t0 = time.time()
    for i, j in enumerate(is_listesi):
        hedef = os.path.join(KOK, j['dosya'])
        if os.path.exists(hedef):
            continue
        ref = os.path.join(REF, j['ses'] + '.wav')
        if not os.path.exists(ref):
            yaz_gunluk(f'REFERANS YOK {j["ses"]}: {j["dosya"]}')
            continue
        pm = oku_metin if j['ses'] == 'okuyucu' else ref_metin
        en_iyi = None
        for d in range(DENEME):
            ad_mi = os.path.basename(j['dosya']).startswith('ad-')
            metin = TASIYICI + j['soyle'] if ad_mi else j['soyle']
            wav = np.asarray(model.generate(text=metin, reference_wav_path=ref, prompt_wav_path=ref, prompt_text=pm,
                                            cfg_value=2.0, inference_timesteps=10), dtype=np.float32)
            if ad_mi:
                wav = adi_kes(wav, oran)
            sure = len(wav) / oran
            makul = sure < len(j['soyle']) * 0.13 + 3
            duyulan = asr({'raw': wav, 'sampling_rate': oran}, generate_kwargs={'language': 'turkish'})['text'] if makul else ''
            benzer = difflib.SequenceMatcher(None, sade(duyulan), sade(j['soyle'])).ratio() if makul else 0
            if en_iyi is None or benzer > en_iyi[0]:
                en_iyi = (benzer, wav, duyulan)
            if benzer >= ESIK:
                break
        benzer, wav, duyulan = en_iyi
        tepe = float(np.abs(wav).max()) or 1
        os.makedirs(os.path.dirname(hedef), exist_ok=True)
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as g:
            gecici = g.name
        sf.write(gecici, wav * (0.85 / tepe), oran)
        kirp = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.06'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', gecici, '-af', kirp, '-ar', '48000', '-ac', '1', '-c:a', 'libvorbis', '-q:a', '5', hedef], check=True)
        os.remove(gecici)
        if benzer < ESIK:
            with open(BASARISIZ, 'a', encoding='utf-8') as f:
                f.write(f'{j["dosya"]}\t{benzer:.2f}\t{j["soyle"]}\t{duyulan.strip()}\n')
        gecen = time.time() - t0
        kalan = gecen / (i + 1) * (len(is_listesi) - i - 1)
        yaz_gunluk(f'{i + 1}/{len(is_listesi)} {benzer:.2f} {j["dosya"]}  (kalan ~{kalan / 60:.0f} dk)')
    yaz_gunluk('BİTTİ')
    return 0


if __name__ == '__main__':
    sys.exit(main())
