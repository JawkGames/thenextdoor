import * as T from 'three';

// Dinlenme pozu metre cinsinden. +X yüz yönü, Y yukarı, Z omuz hattı.
// Kesitler aşağıdan yukarıya [yükseklik, derinlik, yarı en, öne kayma, yana kayma].
export function insan(child){
  const root=new T.Group(),bones=[],points=[],faces=[],weights=[],joints=[],details=[];
  function bone(parent,x=0,y=0,z=0){
    const b=new T.Bone();
    b.position.set(x,y,z);parent.add(b);b.userData.index=bones.length;bones.push(b);return b;
  }
  const hip=bone(root),body=bone(hip),head=bone(body,.016,.547),scarf=bone(body,-.081,.502);
  const limbs=[-1,1].map(s=>{
    const arm=bone(body,0,.438,.197*s),fore=bone(arm,0,-.301);
    const leg=bone(hip,0,0,.092*s),shin=bone(leg,0,-.42),foot=bone(shin,0,-.391);
    return {s,arm,fore,leg,shin,foot};
  });
  let role=-1;
  function surface(b,rows,{n=24,light=1,fold=0,edit,blend}={}){
    const start=points.length/3;
    for(let j=0;j<rows.length;j++){
      const [y,r,w=r,cx=0,cz=0]=rows[j];
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n,u=Math.cos(a),v=Math.sin(a);
        const wrinkle=fold*(.52*Math.sin(9*a+3*y)+.31*Math.sin(15*a-7*y)+.37*Math.sin(65*y+3*v+u*2));
        const p=new T.Vector3(cx+r*u*(1+wrinkle),y,cz+w*v*(1+wrinkle));
        const shade=edit?.(p,u,v,a)??1;
        // Palto kalçadan aşağıda her iki uyluğu izler. Orta dikişte iki
        // bacağın etkisi karıştığı için koşarken etek tek parça kalır.
        const hem=b===body&&y<.045;
        const [next,t]=hem?[limbs[0].leg,.88*T.MathUtils.smoothstep(.045-y,0,.171)]:blend?.(y)??[b,0];
        const side=hem?T.MathUtils.smoothstep(p.z,-.075,.075):0;
        points.push(p.x,p.y,p.z);
        joints.push(b.userData.index,next.userData.index,limbs[1].leg.userData.index,0);
        weights.push(1-t,t*(1-side),t*side,0);details.push(role,light*shade,hem?t:0);
        if(j){
          const k=start+(j-1)*n+i,l=start+(j-1)*n+(i+1)%n;
          faces.push(k,k+n,l,l,k+n,l+n);
        }
      }
    }
  }
  function oval(b,x,y,z,rx,ry,rz,light=1,n=12){
    const rows=[];
    for(let i=0;i<=8;i++){
      const a=Math.PI*(i/8-.5);
      rows.push([y+Math.sin(a)*ry,rx*Math.cos(a),rz*Math.cos(a),x,z]);
    }
    surface(b,rows,{light,n});
  }
  const smooth=T.MathUtils.smoothstep;
  const gauss=(x,w)=>Math.exp(-(x*x)/(w*w));
  // Baş yakadan döner, boyun gövdede kalır.
  surface(body,[[.454,.091,.086],[.518,.072,.069],[.585,.059,.055,.01],[.654,.066,.061,.009]],{light:.74});
  const size=child?1.17:1;
  const skull=[
    [0,.012,.021,.06],[.009,.039,.039,.052],[.023,.058,.054,.036],
    [.034,.074,.062,.018],[.043,.079,.066,.013],[.049,.082,.067,.012],
    [.056,.086,.068,.01],[.064,.09,.071,.006],[.072,.094,.073,.003],
    [.081,.097,.076,0],[.092,.098,.079,-.002],[.102,.099,.08,-.004],
    [.112,.1,.081,-.005],[.12,.102,.082,-.006],[.132,.101,.083,-.006],
    [.154,.101,.083,-.007],[.18,.096,.08,-.009],[.203,.084,.071,-.011],
    [.223,.064,.057,-.012],[.236,.034,.036,-.012],[.241,0,0,-.014]
  ].map(([y,x,z,c])=>[.553+size*y,size*x,size*z,.016+size*c]);
  surface(head,skull,{n:56,light:1.12,edit(p,u){
    if(u<0)return;
    const y=(p.y-.553)/size,z=Math.abs(p.z)/size;
    const socket=gauss(z-.034,.022)*gauss(y-.101,.011);
    const brow=gauss(y-.12,.009)*gauss(z-.033,.03);
    const nose=(child?.019:.028)*gauss(z,.012)*gauss(y-.077,.026)+.008*gauss(z,.019)*gauss(y-.072,.007);
    const mouth=gauss(z,.025)*gauss(y-.049,.0038);
    p.x+=size*(nose-.011*socket+.006*brow+.008*gauss(y-.083,.014)*gauss(z-.052,.021)-.004*mouth+.004*gauss(y-.055,.006)*gauss(z,.025));
    return 1-.67*socket-.48*mouth-.26*gauss(y-.064,.004)*gauss(z,.018);
  }});
  for(const s of [-1,1])oval(head,.001,.553+.093*size,s*.081*size,.017,.032,.011,.85);
  // Saç çizgisi şakaklardan enseye doğru iner.
  surface(head,[[.063,.068,.065],[.079,.093,.078],[.129,.112,.09],[.189,.109,.091],[.223,.086,.074],[.246,.054,.05],[.253,0,0]]
    .map(([y,x,z])=>[.553+y*size,x*size,z*size,-.001]),{light:.55,n:32,fold:.033,edit(p,u,v){
      p.y+=size*(.081*Math.max(u,0)+.009*v)*(1-smooth((p.y-.553)/size,.075,.207));
    }});
  // Kruvaze palto, omuz dikişi, kalkık yaka ve katlanmış klapalar.
  surface(body,[[-.201,0,0],[-.2,.17,.222,-.006],[-.189,.169,.22,-.006],[-.142,.152,.211,-.005],
    [-.046,.136,.179],[.065,.128,.164],[.14,.113,.149],[.162,.116,.152],
    [.193,.113,.15],[.258,.127,.168],[.338,.14,.182,.006],[.405,.131,.194],
    [.455,.114,.233,-.008],[.477,.098,.22,-.01],[.5,.091,.164,-.009],[.525,.073,.085],[.53,0,0]],
    {fold:.042,n:40,edit(p,u,v){
      if(p.y<0)p.y+=.009*Math.cos(v*5)*(-p.y*4);
      const seam=u>0?gauss(v-.13,.057):gauss(v,.04);
      const pocket=gauss(p.y-.048+.053*Math.abs(v),.012)*gauss(Math.abs(v)-.715,.19);
      p.x+=u*(.004*seam+.009*pocket);
      return .86+.106*Math.sin(17*v+2*p.y)-.17*gauss(p.y-.155,.01)-.24*seam-.32*pocket;
    }});
  surface(body,[[.456,.109,.145],[.492,.109,.13],[.55,.087,.098],[.56,.079,.092],[.558,.065,.078]],{light:1.17});
  for(const s of [-1,1]){
    surface(body,[[.244,.005,.002,.129,0],[.347,.009,.028,.142,.038*s],[.442,.013,.047,.109,.081*s],
      [.451,.012,.028,.104,.07*s],[.462,.011,.046,.096,.082*s],[.519,.009,.016,.075,.065*s]],{n:12,light:1.36});
    for(let j=0;j<4;j++)oval(body,[.146,.129,.115,.115][j],.334-j*.068,s*.036,.007,.009,.009,1.65,8);
  }
  if(child){
    surface(body,[[.478,.107,.13],[.499,.126,.143],[.526,.111,.137],[.542,.122,.129],[.579,.1,.106]],{fold:.045,light:1.34});
    for(const s of [-1,1])surface(scarf,[[.2+s*.05,.008,.031,-.21,s*.067],[.29,.013,.036,-.191,s*.059],[.407,.009,.034,-.155,s*.057],[.528,.024,.038,-.077,s*.061]],{fold:.08,light:1.22,n:12});
  }else{
    // Fötr, işçi kasketi, üniforma, başörtüsü.
    role=0;
    surface(head,[[.707,.102,.089],[.713,.168,.139],[.719,.17,.14],[.721,.112,.097],[.734,.111,.096],[.789,.099,.084],[.802,.09,.078],[.79,.058,.049],[.785,0,0]],{n:36,edit(p,u,v){
      if(p.y<.722)p.y+=.013*v*v-.013*Math.max(0,u);
    }});
    surface(head,[[.722,.114,.099],[.745,.111,.097]],{light:.53});
    role=1;
    oval(head,.105,.695,0,.071,.009,.087,.74,24);
    surface(head,[[.682,.104,.089],[.702,.108,.093],[.711,.14,.106,.014],[.743,.126,.112],[.776,.094,.089,-.021],[.79,0,0,-.024]],{fold:.034});
    role=2;
    oval(head,.109,.697,0,.085,.01,.089,.59,24);
    surface(head,[[.691,.109,.09],[.727,.111,.093],[.777,.148,.121],[.795,.142,.117],[.808,0,0]],{n:32});
    oval(head,.129,.759,0,.009,.019,.016,1.6);
    surface(body,[[-.397,0,0],[-.396,.211,.257,-.032],[-.38,.207,.255,-.03],[-.176,.178,.225,-.013],[.093,.135,.176]],{fold:.055,n:36});
    surface(body,[[.077,.135,.168],[.08,.14,.175],[.131,.13,.164],[.134,.122,.154]],{light:.52});
    role=3;
    surface(head,[[.436,.14,.158,-.069],[.53,.123,.117,-.059],[.61,.11,.106,-.04],[.704,.119,.108,-.019],[.77,.109,.104,-.008],[.81,.081,.077],[.825,0,0]],{fold:.05,n:36,edit(p,u){
      p.x-=.06*Math.max(0,u)*gauss(p.y-.654,.073);
    }});
    surface(body,[[-.63,0,0],[-.627,.242,.265,-.026],[-.53,.213,.249],[-.281,.181,.225],[.056,.132,.171]],{n:40,fold:.081});
    role=-1;
  }
  for(const {s,arm,fore,leg,shin,foot} of limbs){
    // Tek yüzeyli kol. Omuz başında gövdeye, dirsek altında ön kola bağlanır.
    surface(arm,[[-.149,.042],[-.146,.051],[-.103,.052],[-.095,.054],[-.087,.051],
      [-.054,.053],[.014,.061],[.066,.064],[.088,.06],[.108,.066],[.124,.06],
      [.143,.065],[.161,.062],[.183,.067],[.202,.064],[.27,.069],[.344,.074],[.413,.078],[.453,.071],[.47,.059],[.48,.031],[.484,0]]
      .map(([y,r])=>[y,r,r*.94,-.016*gauss(y-.146,.069),s*(.201+.019*gauss(y-.19,.17)-.027*smooth(y,.43,.49))]),
      {fold:.049,blend:y=>y>.39?[body,.64*smooth(y,.39,.51)]:[fore,1-smooth(y,.065,.207)],
        edit(p,u,v){p.y+=.009*u*gauss(p.y-.132,.081);return 1-.25*gauss(p.y+.095,.007)-.13*v*s;}});
    // Manşet altında bilek, avuç ve içeri kıvrılmış parmaklar.
    surface(fore,[[-.234,.015,.018,.02],[-.214,.039,.024,.01],[-.178,.045,.026,.004],[-.148,.031,.024],[-.12,.035,.03]]
      .map(([y,r,w,x])=>[y,r,w,x,s*.201]),{light:1.15,n:16});
    for(let j=0;j<4;j++){
      const x=.041-j*.018,y=-.213+.002*Math.abs(j-1),len=[.067,.074,.069,.056][j];
      surface(fore,[[y-len,0,0,x-.008,s*.169],[y-len+.006,.008,.009,x-.006,s*.172],
        [y-len*.68,.009,.009,x-.003,s*.19],[y-.009,.009,.01,x,s*.203],[y+.012,.01,.011,x,s*.205]],{n:10,light:1.11});
    }
    surface(fore,[[-.238,0,0,.046,.166*s],[-.233,.011,.011,.048,.17*s],[-.207,.013,.012,.057,.185*s],[-.18,.017,.016,.04,.196*s],[-.17,0,0,.024,.197*s]],{light:1.24,n:12});
    // Dizlikte ağırlık geçişi ve botun üzerinde yığılan kumaş.
    surface(leg,[[-.779,.065],[-.76,.074],[-.742,.068],[-.716,.075],[-.703,.069],
      [-.677,.073],[-.597,.077],[-.543,.082],[-.492,.076],[-.456,.071],[-.433,.075],
      [-.409,.076],[-.389,.08],[-.365,.075],[-.33,.08],[-.23,.091],[-.15,.101],[-.052,.107],[.012,.1],[.051,0]]
      .map(([y,r])=>[y,r,r*.91,.017*gauss(y+.421,.052)-.018*gauss(y+.568,.104),s*.092]),
      {fold:.049,light:.79,blend:y=>[shin,1-smooth(y,-.501,-.331)],edit(p,u,v){
        p.y+=v*.015*gauss(p.y+.41,.07)+u*.015*gauss(p.y+.73,.06);
        return 1-.24*gauss(p.y+.447,.012);
      }});
    surface(foot,[[-.89,.128,.052,.058],[-.883,.131,.056,.058],[-.864,.13,.057,.058],
      [-.857,.126,.056,.058],[-.842,.125,.055,.058],[-.826,.107,.054,.044],
      [-.809,.08,.054,.021],[-.785,.064,.052,.004],[-.739,.061,.054],[-.727,.064,.055],[-.72,.054,.048]]
      .map(([y,r,w,x])=>[y,r,w,x,s*.092]),{light:.65,edit(p,u){return p.y<-.86?.51:.9+.26*u;}});
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geometry.setAttribute('detail',new T.Float32BufferAttribute(details,3));
  geometry.setIndex(faces);geometry.computeVertexNormals();
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(bones);

  const hand=new T.Object3D();
  limbs[1].fore.add(hand);hand.position.set(.029,-.36,-.018);
  root.scale.setScalar(child?.72:1);
  return {geometry,skeleton,root,hip,body,head,limbs,scarf,hand};
}
