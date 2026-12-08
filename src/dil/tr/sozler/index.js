// Köylülerin hazır sözleri. Her köylünün dosyası (./<kimlik>.js) kendi ağzıyla yazılmıştır; burada toplanır.
// `iyelik`: bir köylü başkasının malını tanıyınca kullandığı tamlama ("Muhtarın kızı Elif'in"). Nesnenin adı
// söylenmez; bu yüzden bir konuşan ile bir sahip için tek cümle yeter (seslendirmede de tek kayıt).
const DOSYALAR=import.meta.glob('./*.js',{eager:true,import:'default'});
export const kisiler={};
for(const [yol,v] of Object.entries(DOSYALAR)){ const id=yol.slice(2,-3); if(id!=='index') kisiler[id]=v; }

export const iyelik={
  mahmut:"Hacı Ağa'nın", zeliha:"Hanımağa'nın", cemil:"Küçük Ağa'nın", dursun:'Muhtarın', naciye:"Muhtarın karısı Naciye'nin",
  elif:"Muhtarın kızı Elif'in", abdullah:'Hocanın', arif:"Bakkal Arif'in", bekir:"Bekir Usta'nın", bektas:"Deli Bektaş'ın",
  emine:"İsmail'in karısı Emine'nin", fadime:"Halil'in karısı Fadime'nin", gulsum:"Dul Gülsüm'ün", halil:"Kör Halil'in",
  hasan:"Çoban Hasan'ın", hatice:"Ebe Ana'nın", ismail:"Irgat İsmail'in", kadir:"Kâhya Kadir'in", kazim:"Değirmenci Kâzım'ın",
  nihat:"Muallim Nihat Bey'in", riza:"Onbaşı Rıza'nın", suleyman:"Çerçi Süleyman'ın", sultan:"Kedili Nine'nin",
  yusuf:"Demircinin oğlu Yusuf'un",
};
export const rahmetli='rahmetli';
export const baglac=' ya da ';
