// ───────────── Simulation der Funktionsblöcke ─────────────
// i: Eingänge (Pinnamen wie in p, "~" = low-aktiv, startet auf 1)
// f(I, S, R, F): I = Pegel der Eingänge, S = Zustand, R(x)/F(x) = steigende/fallende Flanke an x
//               → Ausgänge {Pinname: 0 | 1 | "z"}
const bin=(I,ns)=>ns.reduce((v,k,i)=>v|(I[k]?1<<i:0),0);
const put=(o,ns,v)=>{ns.forEach((k,i)=>o[k]=(v>>i)&1);return o};
const L=s=>s.split(",");
// 7-Segment: Segmente a–g für 0–9 (Bit 0 = a)
const SEG=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f];
// Flipflop-Bausteine
function jk(S,u,j,k,clk){if(clk){if(j&&k)S[u]^=1;else if(j)S[u]=1;else if(k)S[u]=0}}
function ffOut(o,q,nq,v){o[q]=v;o[nq]=v?0:1}
const SIM={};
const def=(ids,d)=>ids.split(" ").forEach(id=>SIM[id]=d);

// ── Flipflops und Latches
def("7474",{i:L("~1CLR,1D,1CLK,~1PRE,~2CLR,2D,2CLK,~2PRE"),f:(I,S,R)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(!I[`~${u}PRE`]&&!I[`~${u}CLR`]){o[`${u}Q`]=1;o[`~${u}Q`]=1;continue}
    if(!I[`~${u}PRE`])S[u]=1;else if(!I[`~${u}CLR`])S[u]=0;else if(R(`${u}CLK`))S[u]=I[`${u}D`];
    ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("7473",{i:L("1CLK,~1CLR,1J,1K,2CLK,~2CLR,2J,2K"),f:(I,S,R,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;if(!I[`~${u}CLR`])S[u]=0;else jk(S,u,I[`${u}J`],I[`${u}K`],F(`${u}CLK`));ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("7476 74112",{i:L("1CLK,~1PRE,~1CLR,1J,1K,2CLK,~2PRE,~2CLR,2J,2K"),f:(I,S,R,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(!I[`~${u}PRE`]&&!I[`~${u}CLR`]){o[`${u}Q`]=1;o[`~${u}Q`]=1;continue}
    if(!I[`~${u}PRE`])S[u]=1;else if(!I[`~${u}CLR`])S[u]=0;else jk(S,u,I[`${u}J`],I[`${u}K`],F(`${u}CLK`));ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("74109",{i:L("~1CLR,1J,~1K,1CLK,~1PRE,~2CLR,2J,~2K,2CLK,~2PRE"),f:(I,S,R)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(!I[`~${u}PRE`]&&!I[`~${u}CLR`]){o[`${u}Q`]=1;o[`~${u}Q`]=1;continue}
    if(!I[`~${u}PRE`])S[u]=1;else if(!I[`~${u}CLR`])S[u]=0;else jk(S,u,I[`${u}J`],!I[`~${u}K`],R(`${u}CLK`));ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("7475",{i:L("1D,2D,3D,4D,EN12,EN34"),f:(I,S)=>{const o={};
  for(const u of["1","2","3","4"]){if(I[u<3?"EN12":"EN34"])S[u]=I[`${u}D`];ffOut(o,`${u}Q`,`~${u}Q`,S[u]||0)}return o}});
def("4013",{i:L("CLK1,R1,D1,S1,S2,D2,R2,CLK2"),f:(I,S,R)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(I["S"+u]&&I["R"+u]){o["Q"+u]=1;o["~Q"+u]=1;continue}
    if(I["S"+u])S[u]=1;else if(I["R"+u])S[u]=0;else if(R("CLK"+u))S[u]=I["D"+u];ffOut(o,"Q"+u,"~Q"+u,S[u])}return o}});
def("4027",{i:L("CLK2,R2,K2,J2,S2,S1,J1,K1,R1,CLK1"),f:(I,S,R)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(I["S"+u])S[u]=1;else if(I["R"+u])S[u]=0;else jk(S,u,I["J"+u],I["K"+u],R("CLK"+u));ffOut(o,"Q"+u,"~Q"+u,S[u])}return o}});
def("4043",{i:L("R1,S1,EN,S2,R2,R3,S3,S4,R4"),f:(I,S)=>{const o={};
  for(const u of["1","2","3","4"]){S[u]=S[u]||0;if(I["S"+u])S[u]=1;else if(I["R"+u])S[u]=0;o["Q"+u]=I.EN?S[u]:"z"}return o}});

// ── Register
def("74174",{i:L("~CLR,CLK,1D,2D,3D,4D,5D,6D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=6;k++){if(!I["~CLR"])S.q[k]=0;else if(Re("CLK"))S.q[k]=I[k+"D"];o[k+"Q"]=S.q[k]||0}return o}});
def("74175",{i:L("~CLR,CLK,1D,2D,3D,4D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=4;k++){if(!I["~CLR"])S.q[k]=0;else if(Re("CLK"))S.q[k]=I[k+"D"];ffOut(o,k+"Q","~"+k+"Q",S.q[k]||0)}return o}});
function oct(edge,ctl,dn,qn){return {i:[ctl,edge,...[1,2,3,4,5,6,7,8].map(dn)],f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=8;k++){
    if(ctl==="~CLR"&&!I["~CLR"])S.q[k]=0;
    else if(edge==="LE"?I.LE:Re(edge))S.q[k]=I[dn(k)];
    o[qn(k)]=ctl==="~OE"&&I["~OE"]?"z":S.q[k]||0}return o}}}
SIM["74273"]=oct("CLK","~CLR",k=>k+"D",k=>k+"Q");
SIM["74374"]=oct("CLK","~OE",k=>k+"D",k=>k+"Q");
SIM["74373"]=oct("LE","~OE",k=>k+"D",k=>k+"Q");
SIM["74574"]=oct("CLK","~OE",k=>"D"+k,k=>"Q"+k);
SIM["74573"]=oct("LE","~OE",k=>"D"+k,k=>"Q"+k);
def("74259",{i:L("S0,S1,S2,D,~G,~CLR"),f:(I,S)=>{S.q=S.q||[0,0,0,0,0,0,0,0];const a=bin(I,L("S0,S1,S2"));
  if(!I["~CLR"]&&I["~G"])S.q.fill(0);
  else if(!I["~CLR"]){S.q.fill(0);S.q[a]=I.D}
  else if(!I["~G"])S.q[a]=I.D;
  const o={};S.q.forEach((v,k)=>o["Q"+k]=v);return o}});

// ── Schieberegister
def("74164",{i:L("A,B,CLK,~CLR"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  if(!I["~CLR"])S.r.fill(0);else if(Re("CLK"))S.r=[I.A&&I.B?1:0,...S.r.slice(0,7)];
  const o={};"ABCDEFGH".split("").forEach((c,k)=>o["Q"+c]=S.r[k]);return o}});
def("74165",{i:L("SH/~LD,CLK,CLK INH,SER,A,B,C,D,E,F,G,H"),f:(I,S)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  const ck=I.CLK||I["CLK INH"]?1:0,edge=ck&&!S.ck;S.ck=ck;
  if(!I["SH/~LD"])S.r="ABCDEFGH".split("").map(c=>I[c]);else if(edge)S.r=[I.SER,...S.r.slice(0,7)];
  return {QH:S.r[7],"~QH":S.r[7]?0:1}}});
def("74194",{i:L("~CLR,SR SER,A,B,C,D,SL SER,S0,S1,CLK"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0];
  if(!I["~CLR"])S.r=[0,0,0,0];
  else if(Re("CLK")){const m=I.S1*2+I.S0;
    if(m===1)S.r=[I["SR SER"],...S.r.slice(0,3)];else if(m===2)S.r=[...S.r.slice(1),I["SL SER"]];else if(m===3)S.r=[I.A,I.B,I.C,I.D]}
  return {QA:S.r[0],QB:S.r[1],QC:S.r[2],QD:S.r[3]}}});
def("74595",{i:L("SER,SRCLK,~SRCLR,RCLK,~OE"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(Re("RCLK"))S.l=S.r.slice();          // Übernahme vor dem Schieben (wie beim echten Chip bei gleichzeitigem Takt)
  if(!I["~SRCLR"])S.r.fill(0);else if(Re("SRCLK"))S.r=[I.SER,...S.r.slice(0,7)];
  const o={"QH'":S.r[7]};"ABCDEFGH".split("").forEach((c,k)=>o["Q"+c]=I["~OE"]?"z":S.l[k]);return o}});
def("4015",{i:L("CLKA,RSTA,DA,CLKB,RSTB,DB"),f:(I,S,Re)=>{const o={};
  for(const u of["A","B"]){S[u]=S[u]||[0,0,0,0];
    if(I["RST"+u])S[u]=[0,0,0,0];else if(Re("CLK"+u))S[u]=[I["D"+u],...S[u].slice(0,3)];
    S[u].forEach((v,k)=>o[`Q${k+1}${u}`]=v)}return o}});
def("4094",{i:L("D,CP,STR,OE"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(Re("CP"))S.r=[I.D,...S.r.slice(0,7)];if(I.STR)S.l=S.r.slice();
  const o={QS1:S.r[7],QS2:S.r[7]};S.l.forEach((v,k)=>o["QP"+k]=I.OE?v:"z");return o}});

// ── Zähler
def("7490",{i:L("CKA,CKB,R0(1),R0(2),R9(1),R9(2)"),f:(I,S,Re,F)=>{S.a=S.a||0;S.b=S.b||0;
  if(I["R9(1)"]&&I["R9(2)"]){S.a=1;S.b=4}else if(I["R0(1)"]&&I["R0(2)"]){S.a=0;S.b=0}
  else{if(F("CKA"))S.a^=1;if(F("CKB"))S.b=(S.b+1)%5}
  return {QA:S.a,QB:S.b&1,QC:(S.b>>1)&1,QD:(S.b>>2)&1}}});
def("7493",{i:L("CKA,CKB,R0(1),R0(2)"),f:(I,S,Re,F)=>{S.a=S.a||0;S.b=S.b||0;
  if(I["R0(1)"]&&I["R0(2)"]){S.a=0;S.b=0}else{if(F("CKA"))S.a^=1;if(F("CKB"))S.b=(S.b+1)%8}
  return {QA:S.a,QB:S.b&1,QC:(S.b>>1)&1,QD:(S.b>>2)&1}}});
def("74393",{i:L("1CLK,1CLR,2CLK,2CLR"),f:(I,S,Re,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;if(I[u+"CLR"])S[u]=0;else if(F(u+"CLK"))S[u]=(S[u]+1)&15;
    put(o,[u+"QA",u+"QB",u+"QC",u+"QD"],S[u])}return o}});
function sync(mod,syncClr){return {i:L("~CLR,CLK,A,B,C,D,ENP,ENT,~LOAD"),f:(I,S,Re)=>{S.c=S.c||0;
  if(!syncClr&&!I["~CLR"])S.c=0;
  else if(Re("CLK")){if(!I["~CLR"])S.c=0;else if(!I["~LOAD"])S.c=bin(I,L("A,B,C,D"));else if(I.ENP&&I.ENT)S.c=(S.c+1)%mod}
  return put({RCO:I.ENT&&S.c===mod-1?1:0},L("QA,QB,QC,QD"),S.c)}}}
SIM["74160"]=sync(10);SIM["74161"]=sync(16);SIM["74163"]=sync(16,true);
def("74191",{i:L("~CTEN,D/~U,CLK,~LOAD,A,B,C,D"),f:(I,S,Re)=>{S.c=S.c||0;
  if(!I["~LOAD"])S.c=bin(I,L("A,B,C,D"));
  else if(Re("CLK")&&!I["~CTEN"])S.c=(S.c+(I["D/~U"]?15:1))&15;
  const mm=I["D/~U"]?S.c===0:S.c===15;
  return put({"MAX/MIN":mm?1:0,"~RCO":mm&&!I["~CTEN"]&&!I.CLK?0:1},L("QA,QB,QC,QD"),S.c)}});
function updn(mod){return {i:L("UP,DOWN,CLR,~LOAD,A,B,C,D"),f:(I,S,Re)=>{S.c=S.c||0;
  if(I.CLR)S.c=0;else if(!I["~LOAD"])S.c=bin(I,L("A,B,C,D"));
  else if(Re("UP")&&I.DOWN)S.c=(S.c+1)%mod;else if(Re("DOWN")&&I.UP)S.c=(S.c+mod-1)%mod;
  return put({"~CO":S.c===mod-1&&!I.UP?0:1,"~BO":S.c===0&&!I.DOWN?0:1},L("QA,QB,QC,QD"),S.c)}}}
SIM["74192"]=updn(10);SIM["74193"]=updn(16);
def("4017",{i:L("CLK,~EN,RST"),f:(I,S,Re)=>{S.c=S.c||0;
  if(I.RST)S.c=0;else if(Re("CLK")&&!I["~EN"])S.c=(S.c+1)%10;
  const o={CO:S.c<5?1:0};for(let k=0;k<10;k++)o["Q"+k]=S.c===k?1:0;return o}});
function ripple(bitsN,clk,outs){return {i:[clk,"RST"],f:(I,S,Re,F)=>{S.c=S.c||0;
  if(I.RST)S.c=0;else if(F(clk))S.c=(S.c+1)%(1<<bitsN);
  const o={};outs.forEach(k=>o["Q"+k]=(S.c>>(k-1))&1);if(clk==="φI"){o["φO"]=I["φI"]?0:1;o["~φO"]=I["φI"]}return o}}}
SIM["4020"]=ripple(14,"CLK",[1,4,5,6,7,8,9,10,11,12,13,14]);
SIM["4040"]=ripple(12,"CLK",[1,2,3,4,5,6,7,8,9,10,11,12]);
SIM["4060"]=ripple(14,"φI",[4,5,6,7,8,9,10,12,13,14]);
def("4518",{i:L("1CLK,1EN,1RST,2CLK,2EN,2RST"),f:(I,S,Re,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(I[u+"RST"])S[u]=0;else if((Re(u+"CLK")&&I[u+"EN"])||(F(u+"EN")&&!I[u+"CLK"]))S[u]=(S[u]+1)%10;
    put(o,[u+"Q0",u+"Q1",u+"Q2",u+"Q3"],S[u])}return o}});
def("4029",{i:L("CLK,U/~D,B/~D,PE,~CI,P1,P2,P3,P4"),f:(I,S,Re)=>{S.c=S.c||0;const m=I["B/~D"]?16:10;
  if(I.PE)S.c=bin(I,L("P1,P2,P3,P4"))%m;else if(Re("CLK")&&!I["~CI"])S.c=(S.c+(I["U/~D"]?1:m-1))%m;
  const tc=I["U/~D"]?S.c===m-1:S.c===0;return put({"~CO":tc&&!I["~CI"]?0:1},L("Q1,Q2,Q3,Q4"),S.c)}});

// ── Dekoder, Encoder, Multiplexer
def("74138",{i:L("A,B,C,~G2A,~G2B,G1"),f:I=>{const en=I.G1&&!I["~G2A"]&&!I["~G2B"],a=bin(I,L("A,B,C")),o={};
  for(let k=0;k<8;k++)o["~Y"+k]=en&&a===k?0:1;return o}});
def("74139",{i:L("~1G,1A,1B,~2G,2A,2B"),f:I=>{const o={};
  for(const u of["1","2"]){const a=bin(I,[u+"A",u+"B"]);for(let k=0;k<4;k++)o[`~${u}Y${k}`]=!I[`~${u}G`]&&a===k?0:1}return o}});
def("74154",{i:L("A,B,C,D,~G1,~G2"),f:I=>{const en=!I["~G1"]&&!I["~G2"],a=bin(I,L("A,B,C,D")),o={};
  for(let k=0;k<16;k++)o["~"+k]=en&&a===k?0:1;return o}});
def("7442",{i:L("A,B,C,D"),f:I=>{const a=bin(I,L("A,B,C,D")),o={};for(let k=0;k<10;k++)o["~"+k]=a===k?0:1;return o}});
def("4028",{i:L("A,B,C,D"),f:I=>{const a=bin(I,L("A,B,C,D")),o={};for(let k=0;k<10;k++)o["Q"+k]=a===k?1:0;return o}});
def("74148",{i:L("~0,~1,~2,~3,~4,~5,~6,~7,~EI"),f:I=>{
  if(I["~EI"])return {"~A0":1,"~A1":1,"~A2":1,"~GS":1,"~EO":1};
  let h=-1;for(let k=7;k>=0;k--)if(!I["~"+k]){h=k;break}
  if(h<0)return {"~A0":1,"~A1":1,"~A2":1,"~GS":1,"~EO":0};
  return put({"~GS":0,"~EO":1},L("~A0,~A1,~A2"),~h&7)}});
def("74151",{i:L("A,B,C,~G,D0,D1,D2,D3,D4,D5,D6,D7"),f:I=>{const y=I["~G"]?0:I["D"+bin(I,L("A,B,C"))];return {Y:y,"~W":y?0:1}}});
def("74153",{i:L("A,B,~1G,1C0,1C1,1C2,1C3,~2G,2C0,2C1,2C2,2C3"),f:I=>{const a=bin(I,L("A,B"));
  return {"1Y":I["~1G"]?0:I["1C"+a],"2Y":I["~2G"]?0:I["2C"+a]}}});
def("74157",{i:L("S,~G,1A,1B,2A,2B,3A,3B,4A,4B"),f:I=>{const o={};
  for(let k=1;k<=4;k++)o[k+"Y"]=I["~G"]?0:I[k+(I.S?"B":"A")];return o}});
function seg(o,names,v,on,blank,tab=SEG){for(let k=0;k<7;k++){const lit=!blank&&v<tab.length&&(tab[v]>>k)&1;o[names[k]]=lit?on:on^1}return o}
// 7446–7449 (TI SDLS111): 6 ohne a, 9 ohne d, 10–14 eigene Zeichen, 15 dunkel
const SEG47=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7c,0x07,0x7f,0x67,0x58,0x4c,0x62,0x69,0x78,0x00];
def("7447 7448",{i:L("A,B,C,D,~LT,~RBI"),f:(I,S,Re,F,id)=>{const v=bin(I,L("A,B,C,D")),lo=id==="7447";
  const names=(lo?"~a,~b,~c,~d,~e,~f,~g":"a,b,c,d,e,f,g").split(",");
  if(!I["~LT"])return seg({"~BI/RBO":1},names,8,lo?0:1,false,SEG47);
  const bl=!I["~RBI"]&&v===0;return seg({"~BI/RBO":bl?0:1},names,v,lo?0:1,bl,SEG47)}});
def("4511",{i:L("A,B,C,D,LE,~LT,~BL"),f:(I,S)=>{if(!I.LE)S.v=bin(I,L("A,B,C,D"));const v=S.v||0,n=L("a,b,c,d,e,f,g");
  if(!I["~LT"])return seg({},n,8,1,false);return seg({},n,v,1,!I["~BL"]||v>9)}});

// 74367/74368: 4 + 2 Tri-State-Treiber, Freigabe low-aktiv
def("74367 74368",{i:L("~1OE,1A1,1A2,1A3,1A4,~2OE,2A1,2A2"),f:(I,S,R,F,id)=>{const o={},n=id==="74368";
  for(const[g,k]of[[1,4],[2,2]])for(let j=1;j<=k;j++)o[`${g}Y${j}`]=I[`~${g}OE`]?"z":(n?+!I[`${g}A${j}`]:I[`${g}A${j}`]);return o}});
// ── Rechnen und Vergleichen
def("7483 74283",{i:L("A1,A2,A3,A4,B1,B2,B3,B4,C0"),f:I=>{const s=bin(I,L("A1,A2,A3,A4"))+bin(I,L("B1,B2,B3,B4"))+I.C0;
  return put({C4:s>>4&1},L("Σ1,Σ2,Σ3,Σ4"),s)}});
def("7485",{i:L("A0,A1,A2,A3,B0,B1,B2,B3,A<Bin,A=Bin,A>Bin"),f:I=>{const a=bin(I,L("A0,A1,A2,A3")),b=bin(I,L("B0,B1,B2,B3"));
  if(a>b)return {"A>Bout":1,"A=Bout":0,"A<Bout":0};if(a<b)return {"A>Bout":0,"A=Bout":0,"A<Bout":1};
  if(I["A=Bin"])return {"A>Bout":0,"A=Bout":1,"A<Bout":0};
  return {"A>Bout":I["A<Bin"]?0:1,"A=Bout":0,"A<Bout":I["A>Bin"]?0:1}}});
def("74688",{i:[..."01234567"].flatMap(k=>["P"+k,"Q"+k]).concat("~G"),f:I=>{let eq=1;for(let k=0;k<8;k++)if(I["P"+k]!==I["Q"+k])eq=0;
  return {"~P=Q":!I["~G"]&&eq?0:1}}});
def("74280",{i:L("A,B,C,D,E,F,G,H,I"),f:I=>{const n=L("A,B,C,D,E,F,G,H,I").filter(k=>I[k]).length;return {"ΣEVEN":n%2?0:1,"ΣODD":n%2}}});

// ── Analogschalter (als Digitalsignal betrachtet: Y → Z, wenn E = 1)
def("4016 4066",{i:L("1Y,1E,2Y,2E,3Y,3E,4Y,4E"),f:I=>{const o={};for(let k=1;k<=4;k++)o[k+"Z"]=I[k+"E"]?I[k+"Y"]:"z";return o}});

// Live-Simulation an ein Schaltbild hängen
// Gatterbausteine, die als Blöcke gezeichnet werden (Gatter über beide Gehäuseseiten, z. B. 7410, 7411, 7427):
// Simulation direkt aus g, damit sie genauso bedienbar sind wie die verdrahtet gezeichneten Gatter
CHIPS.forEach(c=>{if(!c.g||SIM[c.id]||wired(c,pinNames(c).length)||c.g.some(x=>x[0]==="opamp"||x[0]==="cmp"))return;
  const nm=pinNames(c),ins=[...new Set(c.g.flatMap(([,a,,o={}])=>[...a,...(o.en?[o.en]:[])]))].map(p=>nm[p-1]);
  SIM[c.id]={gate:true,i:ins,f:I=>{const o={};c.g.forEach(([t,a,out,op={}])=>{let en=true;if(op.en)en=op.low?!I[nm[op.en-1]]:!!I[nm[op.en-1]];
    let r=evalGate(t,a.map(p=>I[nm[p-1]]),en);if(t==="inv"&&op.tri&&!op.en)r=+!I[nm[a[0]-1]];o[nm[out-1]]=r});return o}}});
function makeSim(svg,chip,n,d){
  const names=pinNames(chip),pin={};names.forEach((s,i)=>{if(!(s in pin))pin[s]=i+1});
  const lv=new Array(n+1).fill(0),S={};
  d.i.forEach(k=>lv[pin[k]]=k.startsWith("~")?1:0);
  let prev={};
  const run=()=>{const I={};d.i.forEach(k=>I[k]=lv[pin[k]]);
    const Re=k=>I[k]&&!prev[k],Fe=k=>!I[k]&&prev[k];
    const o=d.f(I,S,Re,Fe,chip.id)||{};
    for(const k in o)if(pin[k])lv[pin[k]]=o[k];
    prev=I;
    svg.querySelectorAll("[data-n]").forEach(e=>{const v=lv[+e.dataset.n];e.classList.toggle("hi",v===1);e.classList.toggle("z",v==="z")})};
  prev=Object.fromEntries(d.i.map(k=>[k,lv[pin[k]]]));
  svg.classList.add("live");
  svg.addEventListener("click",ev=>{const t=ev.target.closest("[data-p]");if(!t)return;const p=+t.dataset.p;lv[p]=lv[p]?0:1;run()});
  // für den globalen Takt: Takteingänge (Präfix ">" im Block oder typische Taktnamen) von außen setzen
  svg._clk=clockPins(chip,d);svg._set=(p,v)=>{if(lv[p]===v)return;lv[p]=v;run()};
  run()}
function clockPins(chip,d){const nm=pinNames(chip),mt=pinMatcher(nm),ps=new Set();
  (chip.e||[]).forEach(([,ins])=>ins.filter(x=>/^!?>/.test(x)).forEach(x=>mt(x).forEach(p=>ps.add(p))));
  d.i.forEach(k=>{if(/^(\d?(CLK|CP)\d?|CLK[AB]|CK[AB]|φI)$/.test(k))ps.add(nm.indexOf(k)+1)});
  const inp=new Set(d.i.map(k=>nm.indexOf(k)+1));let l=[...ps].filter(p=>inp.has(p));
  if(l.some(p=>nm[p-1]==="UP"))l=l.filter(p=>nm[p-1]!=="DOWN");   // Vor-/Rückwärtszähler: nur aufwärts takten
  return l}
const simInputs=chip=>{const d=SIM[chip.id];if(!d)return new Set();const nm=pinNames(chip);
  return new Set(d.i.map(k=>nm.indexOf(k)+1).filter(p=>p>0))};
