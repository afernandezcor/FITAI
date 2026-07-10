import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Flame, Dumbbell, User, LayoutDashboard, Plus, X, Trash2, Sparkles, Check, ChevronDown, ChevronUp, Timer, TrendingDown, Activity, Coffee, Sun, Sunset, Moon, LogOut, BookOpen, Camera, Link, FileText, ChevronRight, Zap, Trophy, Star } from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS = [
  { id:"dashboard", label:"Resumen",   Icon:LayoutDashboard },
  { id:"nutrition", label:"Nutrición", Icon:Flame },
  { id:"exercise",  label:"Ejercicio", Icon:Dumbbell },
  { id:"evolution", label:"Evolución", Icon:TrendingDown },
  { id:"recipes",   label:"Recetas",   Icon:BookOpen },
  { id:"profile",   label:"Perfil",    Icon:User },
];

const MACRO_COLORS = { protein:"#B5703B", carbs:"#7C9070", fat:"#C9A23F" };

const DISHES = [
  { name:"Pechuga de pollo + boniato",    kcal:420, protein:45, carbs:38, fat:9,  tag:"proteína" },
  { name:"Bowl de atún, arroz y aguacate",  kcal:480, protein:32, carbs:50, fat:15, tag:"equilibrado" },
  { name:"Tortilla de claras con avena", kcal:320, protein:28, carbs:30, fat:10, tag:"liviano" },
  { name:"Salmón al horno con brócoli",  kcal:450, protein:38, carbs:12, fat:26, tag:"bajo carbos" },
  { name:"Yogur griego con frutos rojos",kcal:280, protein:22, carbs:24, fat:10, tag:"snack" },
  { name:"Lentejas con arroz integral",  kcal:410, protein:18, carbs:65, fat:6,  tag:"veggie" },
  { name:"Tofu salteado con quinoa",     kcal:390, protein:24, carbs:42, fat:13, tag:"veggie" },
  { name:"Claras + tostadas integrales", kcal:260, protein:24, carbs:28, fat:6,  tag:"desayuno" },
  { name:"Pavo molido con vegetales",    kcal:380, protein:40, carbs:18, fat:14, tag:"proteína" },
  { name:"Batido de proteína con avena", kcal:320, protein:30, carbs:38, fat:6,  tag:"snack" },
  { name:"Merluza con puré de calabaza", kcal:340, protein:32, carbs:28, fat:9,  tag:"liviano" },
  { name:"Wrap de pollo con hummus",     kcal:410, protein:30, carbs:40, fat:14, tag:"equilibrado" },
  { name:"Huevos revueltos con aguacate",   kcal:350, protein:20, carbs:14, fat:24, tag:"bajo carbos" },
  { name:"Garbanzos al curry con arroz", kcal:430, protein:16, carbs:60, fat:12, tag:"veggie" },
  { name:"Milanesa de pollo al horno",   kcal:400, protein:36, carbs:20, fat:16, tag:"proteína" },
];

const WEEKLY_PLAN = [
  { day:"Lunes",     focus:"Pecho + Tríceps",      type:"Fuerza",        duration:60, kcalBurn:320,
    exercises:[
      { name:"Press de banca plano",         sets:4, reps:"8-10",  rest:"90s",  muscle:"Pecho" },
      { name:"Press de banca inclinado",     sets:3, reps:"10-12", rest:"75s",  muscle:"Pecho" },
      { name:"Aperturas en máquina",         sets:3, reps:"12-15", rest:"60s",  muscle:"Pecho" },
      { name:"Press francés con barra",      sets:3, reps:"10-12", rest:"75s",  muscle:"Tríceps" },
      { name:"Extensión de tríceps polea",   sets:3, reps:"12-15", rest:"60s",  muscle:"Tríceps" },
    ]},
  { day:"Martes",    focus:"Espalda + Bíceps",      type:"Fuerza",        duration:60, kcalBurn:300,
    exercises:[
      { name:"Dominadas (o jalón al pecho)", sets:4, reps:"6-10",  rest:"90s",  muscle:"Espalda" },
      { name:"Remo con barra",               sets:4, reps:"8-10",  rest:"90s",  muscle:"Espalda" },
      { name:"Remo en polea baja",           sets:3, reps:"10-12", rest:"75s",  muscle:"Espalda" },
      { name:"Curl de bíceps con barra",     sets:3, reps:"10-12", rest:"75s",  muscle:"Bíceps" },
      { name:"Curl martillo con mancuernas", sets:3, reps:"12-15", rest:"60s",  muscle:"Bíceps" },
    ]},
  { day:"Miércoles", focus:"Descanso activo",        type:"Cardio / Clase", duration:45, kcalBurn:280, optional:true,
    exercises:[
      { name:"Caminata o cinta inclinada",   sets:1, reps:"30 min", rest:"-",   muscle:"Cardio" },
      { name:"Clase de spinning",            sets:1, reps:"45 min", rest:"-",   muscle:"Cardio" },
      { name:"Stretching / movilidad",       sets:1, reps:"15 min", rest:"-",   muscle:"Full body" },
    ]},
  { day:"Jueves",    focus:"Piernas",                type:"Fuerza",        duration:70, kcalBurn:380,
    exercises:[
      { name:"Sentadilla con barra",         sets:4, reps:"8-10",  rest:"120s", muscle:"Cuádriceps" },
      { name:"Prensa de piernas",            sets:3, reps:"10-12", rest:"90s",  muscle:"Cuádriceps" },
      { name:"Peso muerto rumano",           sets:4, reps:"8-10",  rest:"90s",  muscle:"Isquiotibiales" },
      { name:"Extensión de cuádriceps",      sets:3, reps:"12-15", rest:"60s",  muscle:"Cuádriceps" },
      { name:"Curl de isquiotibiales",       sets:3, reps:"12-15", rest:"60s",  muscle:"Isquiotibiales" },
      { name:"Elevación de gemelos",         sets:4, reps:"15-20", rest:"45s",  muscle:"Gemelos" },
    ]},
  { day:"Viernes",   focus:"Hombros + Core",         type:"Fuerza",        duration:60, kcalBurn:310,
    exercises:[
      { name:"Press militar con barra",      sets:4, reps:"8-10",  rest:"90s",  muscle:"Hombros" },
      { name:"Elevaciones laterales",        sets:4, reps:"12-15", rest:"60s",  muscle:"Hombros" },
      { name:"Pájaros en máquina",           sets:3, reps:"12-15", rest:"60s",  muscle:"Hombros" },
      { name:"Plancha",                      sets:4, reps:"45s",   rest:"30s",  muscle:"Core" },
      { name:"Crunch en polea",              sets:3, reps:"15-20", rest:"45s",  muscle:"Core" },
      { name:"Elevación de piernas colgado", sets:3, reps:"12-15", rest:"60s",  muscle:"Core" },
    ]},
  { day:"Sábado",    focus:"Full Body o Clase",      type:"Clase / Mixto", duration:60, kcalBurn:400, optional:true,
    exercises:[
      { name:"Clase de CrossFit",            sets:1, reps:"60 min", rest:"-",   muscle:"Full body" },
      { name:"Clase de Body Pump",           sets:1, reps:"60 min", rest:"-",   muscle:"Full body" },
      { name:"Entrenamiento funcional",      sets:1, reps:"45 min", rest:"-",   muscle:"Full body" },
    ]},
  { day:"Domingo",   focus:"Descanso",               type:"Descanso",      duration:0,  kcalBurn:0, rest:true, exercises:[] },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};

const DAY_NAMES = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

function calcTargets({ sex, age, weightKg, heightCm, activity, goal }) {
  const bmr = sex==="male"
    ? 10*weightKg + 6.25*heightCm - 5*age + 5
    : 10*weightKg + 6.25*heightCm - 5*age - 161;
  const af = { sedentary:1.2, light:1.375, moderate:1.55, active:1.725, very_active:1.9 };
  let cal = bmr * (af[activity] || 1.375);
  if (goal==="lose") cal -= 500;
  if (goal==="gain") cal += 300;
  cal = Math.max(1200, Math.round(cal));
  const proteinG = Math.round((goal==="lose"?2.0:goal==="gain"?1.8:1.6) * weightKg);
  const fatG     = Math.round(cal * 0.28 / 9);
  const carbsG   = Math.round(Math.max(0, cal - proteinG*4 - fatG*9) / 4);
  return { calories:cal, proteinG, carbsG, fatG };
}

function suggestDishes(rem, savedRecipes=[]) {
  if (rem.calories <= 80) return [];
  const recipeItems = savedRecipes.map(r=>({name:r.name,kcal:r.kcal,protein:r.protein,carbs:r.carbs,fat:r.fat,tag:"receta"}));
  const all = [...DISHES, ...recipeItems];
  return all.map(d => ({
    ...d,
    score:
      (1 - Math.min(1, Math.abs(d.kcal-rem.calories) / Math.max(rem.calories,1))) * 0.4 +
      (rem.protein>0 ? Math.min(1, d.protein/Math.max(rem.protein,1)) : 0.5) * 0.45 +
      (d.kcal <= rem.calories+60 ? 1 : 0.3) * 0.15
  })).sort((a,b) => b.score-a.score).slice(0,6);
}

// ─── Storage ──────────────────────────────────────────────────────────────────

const STORAGE_KEYS = { profile:"nf_profile", meals:"nf_meals", exercise:"nf_exercise", evolution:"nf_evolution", recipes:"nf_recipes", streak:"nf_streak" };

async function storageGet(key) {
  try { const r = await window.storage.get(key); return r ? JSON.parse(r.value) : null; }
  catch { return null; }
}
async function storageSet(key, value) {
  try { await window.storage.set(key, JSON.stringify(value)); } catch {}
}

// ─── Shared UI atoms ──────────────────────────────────────────────────────────

const C = {
  bg: "#F7F2E9", card: "#FFFDF8", border: "#ECE2CC",
  brown: "#B5703B", dark: "#3A332A", mid: "#6B5F4D", muted: "#9C8E78",
  light: "#ECE2CC", lightBg: "#FBF1E4",
};

function MacroBar({ label, current, target, unit, color }) {
  const pct = target>0 ? Math.min(100,(current/target)*100) : 0;
  const over = current > target;
  return (
    <div style={{marginBottom:12}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
        <span style={{fontSize:12.5,fontWeight:600,color:C.mid}}>{label}</span>
        <span style={{fontSize:12.5}}>
          <strong style={{color:over?"#C24E3A":color}}>{Math.round(current)}</strong>
          <span style={{color:C.muted}}> / {Math.round(target)}{unit}</span>
        </span>
      </div>
      <div style={{height:7,background:"#F0E8D6",borderRadius:100,overflow:"hidden"}}>
        <div style={{height:"100%",borderRadius:100,width:`${pct}%`,background:over?"#C24E3A":color,transition:"width 0.5s ease"}}/>
      </div>
    </div>
  );
}

function Ring({ current, target, size=160 }) {
  const r = size*0.4, circ = 2*Math.PI*r;
  const pct = target>0 ? Math.min(1,current/target) : 0;
  const remaining = Math.abs(target - current);
  const over = current > target;
  const cx = size/2;
  return (
    <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="#EAE2D4" strokeWidth={size*0.072}/>
        <circle cx={cx} cy={cx} r={r} fill="none"
          stroke={over?"#C24E3A":C.brown} strokeWidth={size*0.072}
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ - pct*circ}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cx})`}
          style={{transition:"stroke-dashoffset 0.6s ease"}}/>
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3}}>
        <span style={{fontFamily:"Georgia,serif",fontSize:size*0.19,fontWeight:600,color:C.dark,lineHeight:1}}>{Math.round(remaining)}</span>
        <span style={{fontSize:size*0.068,color:C.muted,textAlign:"center",maxWidth:"72%",lineHeight:1.2}}>{over?"kcal de más":"kcal restantes"}</span>
      </div>
    </div>
  );
}

function Card({ children, style={} }) {
  return <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:"16px 18px",...style}}>{children}</div>;
}

function Pill({ children, color=C.brown, bg=C.lightBg }) {
  return <span style={{fontSize:11,fontWeight:600,color,background:bg,padding:"2px 8px",borderRadius:100,whiteSpace:"nowrap"}}>{children}</span>;
}

function PrimaryBtn({ children, onClick, disabled, style={} }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{background:disabled?"#DCD2BC":C.brown,color:"white",border:"none",padding:"12px 18px",borderRadius:12,fontSize:15,fontWeight:700,cursor:disabled?"not-allowed":"pointer",...style}}>
      {children}
    </button>
  );
}

function DarkBtn({ children, onClick, style={} }) {
  return (
    <button onClick={onClick} style={{background:C.dark,color:"#F7F2E9",border:"none",padding:"12px 18px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,...style}}>
      {children}
    </button>
  );
}

// ─── Sheet modal ──────────────────────────────────────────────────────────────

function Sheet({ onClose, title, children }) {
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(58,51,42,0.5)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:200}} onClick={onClose}>
      <div style={{background:C.bg,width:"100%",maxWidth:520,borderRadius:"24px 24px 0 0",padding:"24px 22px 36px",maxHeight:"88vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
          <h2 style={{fontFamily:"Georgia,serif",fontSize:20,margin:0,color:C.dark}}>{title}</h2>
          <button onClick={onClose} style={{background:C.light,border:"none",borderRadius:"50%",width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:C.mid}}><X size={16}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{display:"flex",flexDirection:"column",gap:5,marginBottom:13}}>
      <span style={{fontSize:12,fontWeight:600,color:C.mid}}>{label}</span>
      {children}
    </label>
  );
}

const inputStyle = {border:`1.5px solid #DCD2BC`,background:C.card,borderRadius:10,padding:"9px 12px",fontSize:15,color:C.dark,outline:"none",width:"100%"};

// ─── Modals ───────────────────────────────────────────────────────────────────

function AddMealModal({ onClose, onAdd, prefill }) {
  const [f,setF] = useState({ name:prefill?.name||"", kcal:prefill?.kcal?.toString()||"", protein:prefill?.protein?.toString()||"", carbs:prefill?.carbs?.toString()||"", fat:prefill?.fat?.toString()||"" });
  const set = (k,v) => setF(x=>({...x,[k]:v}));
  const valid = f.name.trim() && f.kcal;
  return (
    <Sheet onClose={onClose} title="Añadir comida">
      <Field label="Nombre"><input autoFocus style={inputStyle} placeholder="Ej: Pollo con arroz" value={f.name} onChange={e=>set("name",e.target.value)}/></Field>
      <Field label="Calorías"><input style={inputStyle} type="number" inputMode="numeric" placeholder="450" value={f.kcal} onChange={e=>set("kcal",e.target.value)}/></Field>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
        <Field label="Proteína (g)"><input style={inputStyle} type="number" inputMode="numeric" placeholder="30" value={f.protein} onChange={e=>set("protein",e.target.value)}/></Field>
        <Field label="Carbos (g)"><input style={inputStyle} type="number" inputMode="numeric" placeholder="40" value={f.carbs} onChange={e=>set("carbs",e.target.value)}/></Field>
        <Field label="Grasas (g)"><input style={inputStyle} type="number" inputMode="numeric" placeholder="15" value={f.fat} onChange={e=>set("fat",e.target.value)}/></Field>
      </div>
      <PrimaryBtn style={{width:"100%",marginTop:4}} disabled={!valid} onClick={()=>{ onAdd({id:Date.now().toString(),name:f.name.trim(),kcal:+f.kcal||0,protein:+f.protein||0,carbs:+f.carbs||0,fat:+f.fat||0,time:new Date().toISOString()}); onClose(); }}>
        Añadir al día
      </PrimaryBtn>
    </Sheet>
  );
}

function SuggestModal({ remaining, recipes, onPick, onClose }) {
  const suggestions = useMemo(() => suggestDishes(remaining, recipes||[]), []);
  return (
    <Sheet onClose={onClose} title="Sugerencias para ti">
      <p style={{fontSize:13.5,color:C.mid,margin:"0 0 16px",lineHeight:1.5}}>
        Te quedan <strong>{Math.round(remaining.calories)} kcal</strong> y <strong>{Math.round(remaining.protein)}g proteína</strong>.
      </p>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {suggestions.length===0 && <p style={{textAlign:"center",color:C.muted,padding:"16px 0"}}>¡Ya cubriste tus calorías hoy!</p>}
        {suggestions.map(d=>(
          <button key={d.name} onClick={()=>onPick(d)} style={{background:C.card,border:`1.5px solid ${C.border}`,borderRadius:14,padding:"14px 16px",textAlign:"left",cursor:"pointer",width:"100%"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
              <span style={{fontWeight:700,fontSize:14,color:C.dark}}>{d.name}</span>
              <Pill>{d.tag}</Pill>
            </div>
            <div style={{display:"flex",gap:10,fontSize:12,color:C.muted,flexWrap:"wrap"}}>
              <span style={{display:"flex",alignItems:"center",gap:3}}><Flame size={12}/>{d.kcal} kcal</span>
              <span>P {d.protein}g</span><span>C {d.carbs}g</span><span>G {d.fat}g</span>
            </div>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

function AddExerciseModal({ onClose, onAdd, prefill }) {
  const [f,setF] = useState({ name:prefill?.name||"", duration:prefill?.duration||45, kcalBurn:prefill?.kcalBurn||300, type:prefill?.type||"Fuerza", notes:"" });
  const set = (k,v) => setF(x=>({...x,[k]:v}));
  return (
    <Sheet onClose={onClose} title="Registrar entrenamiento">
      <Field label="Nombre del ejercicio / clase">
        <input autoFocus style={inputStyle} placeholder="Ej: Día de piernas..." value={f.name} onChange={e=>set("name",e.target.value)}/>
      </Field>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <Field label="Duración (min)"><input style={inputStyle} type="number" value={f.duration} onChange={e=>set("duration",+e.target.value)}/></Field>
        <Field label="Calorías quemadas"><input style={inputStyle} type="number" value={f.kcalBurn} onChange={e=>set("kcalBurn",+e.target.value)}/></Field>
      </div>
      <Field label="Tipo">
        <select value={f.type} onChange={e=>set("type",e.target.value)} style={{...inputStyle}}>
          {["Fuerza","Cardio","Clase","HIIT","Flexibilidad","Otro"].map(t=><option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="Notas (opcional)">
        <textarea value={f.notes} onChange={e=>set("notes",e.target.value)} placeholder="Peeres usados, sensaciones..." rows={2} style={{...inputStyle,resize:"vertical",fontFamily:"inherit"}}/>
      </Field>
      <button onClick={()=>{ onAdd({id:Date.now().toString(),name:f.name||prefill?.name||"Entrenamiento",duration:f.duration,kcalBurn:f.kcalBurn,type:f.type,notes:f.notes,time:new Date().toISOString()}); onClose(); }} style={{width:"100%",marginTop:4,background:C.dark,color:"white",border:"none",padding:"12px 18px",borderRadius:12,fontSize:15,fontWeight:700,cursor:"pointer"}}>
        Registrar entrenamiento
      </button>
    </Sheet>
  );
}

// ─── Onboarding ───────────────────────────────────────────────────────────────

function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ sex:"female", age:"28", weightKg:"65", heightCm:"168", activity:"light", goal:"lose" });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const getTargets = () => calcTargets({
    sex: form.sex,
    age: +form.age || 28,
    weightKg: +form.weightKg || 65,
    heightCm: +form.heightCm || 168,
    activity: form.activity,
    goal: form.goal,
  });

  const canNext = step===1 ? (+form.age>0 && +form.weightKg>0 && +form.heightCm>0) : true;

  const summaryT = step >= 2 ? getTargets() : null;

  const finish = () => {
    const targets = getTargets();
    const profile = {
      sex: form.sex,
      age: +form.age,
      weightKg: +form.weightKg,
      heightCm: +form.heightCm,
      activity: form.activity,
      goal: form.goal,
      ...targets,
    };
    onComplete(profile);
  };

  return (
    <div style={{display:"flex",flexDirection:"column",minHeight:"100vh",padding:"32px 22px 40px",maxWidth:520,margin:"0 auto",background:C.bg}}>
      {/* Progress */}
      <div style={{display:"flex",gap:6,marginBottom:36}}>
        {[0,1,2].map(i=>(
          <div key={i} style={{height:4,flex:1,borderRadius:100,background:i<=step?C.brown:C.light}}/>
        ))}
      </div>

      <div style={{flex:1}}>

        {/* Step 0 — Goal */}
        {step===0 && (
          <>
            <span style={{fontSize:12,textTransform:"uppercase",letterSpacing:"0.09em",color:C.brown,fontWeight:700}}>Empecemos</span>
            <h1 style={{fontFamily:"Georgia,serif",fontSize:26,margin:"6px 0 8px",color:C.dark}}>¿Cuál es tu objetivo?</h1>
            <p style={{fontSize:14,color:C.mid,margin:"0 0 24px",lineHeight:1.5}}>Calculamos tus calorías y macros diarios a partir de esto.</p>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {[
                {v:"lose",     label:"Bajar de peso",  d:"Déficit calórico moderado"},
                {v:"maintain", label:"Mantener peso",  d:"Calorías de mantenimiento"},
                {v:"gain",     label:"Ganar músculo",  d:"Superávit calórico leve"},
              ].map(o=>(
                <button key={o.v} onClick={()=>set("goal",o.v)} style={{background:form.goal===o.v?C.lightBg:C.card,border:`1.5px solid ${form.goal===o.v?C.brown:"#DCD2BC"}`,borderRadius:14,padding:"15px 18px",textAlign:"left",cursor:"pointer",display:"flex",flexDirection:"column",gap:3}}>
                  <span style={{fontWeight:700,fontSize:15,color:C.dark}}>{o.label}</span>
                  <span style={{fontSize:13,color:C.muted}}>{o.d}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Step 1 — Data */}
        {step===1 && (
          <>
            <span style={{fontSize:12,textTransform:"uppercase",letterSpacing:"0.09em",color:C.brown,fontWeight:700}}>Tus datos</span>
            <h1 style={{fontFamily:"Georgia,serif",fontSize:26,margin:"6px 0 8px",color:C.dark}}>Cuéntanos sobre ti</h1>
            <p style={{fontSize:14,color:C.mid,margin:"0 0 20px",lineHeight:1.5}}>Fórmula Mifflin-St Jeor para tu gasto energético.</p>

            <div style={{display:"flex",background:C.light,borderRadius:12,padding:4,marginBottom:20}}>
              {[{v:"female",l:"Mujer"},{v:"male",l:"Hombre"}].map(o=>(
                <button key={o.v} onClick={()=>set("sex",o.v)} style={{flex:1,border:"none",background:form.sex===o.v?C.card:"none",padding:9,borderRadius:9,fontSize:14,fontWeight:600,color:form.sex===o.v?C.dark:C.mid,cursor:"pointer"}}>{o.l}</button>
              ))}
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              <Field label="Edad"><input style={inputStyle} type="number" inputMode="numeric" placeholder="28" value={form.age} onChange={e=>set("age",e.target.value)}/></Field>
              <Field label="Peso (kg)"><input style={inputStyle} type="number" inputMode="decimal" placeholder="65" value={form.weightKg} onChange={e=>set("weightKg",e.target.value)}/></Field>
              <Field label="Altura (cm)"><input style={inputStyle} type="number" inputMode="numeric" placeholder="168" value={form.heightCm} onChange={e=>set("heightCm",e.target.value)}/></Field>
            </div>

            <span style={{display:"block",fontSize:12,fontWeight:600,color:C.mid,margin:"8px 0 10px"}}>Nivel de actividad</span>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {[
                {v:"sedentary",  l:"Sedentario",  d:"Poco ejercicio"},
                {v:"light",      l:"Liviano",     d:"1-3 días/sem"},
                {v:"moderate",   l:"Moderado",    d:"3-5 días/sem"},
                {v:"active",     l:"Activo",      d:"6-7 días/sem"},
                {v:"very_active",l:"Muy activo",  d:"Entreno intenso diario"},
              ].map(o=>(
                <button key={o.v} onClick={()=>set("activity",o.v)} style={{background:form.activity===o.v?C.lightBg:C.card,border:`1.5px solid ${form.activity===o.v?C.brown:"#DCD2BC"}`,borderRadius:12,padding:"11px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",width:"100%",textAlign:"left"}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:14,color:C.dark}}>{o.l}</div>
                    <div style={{fontSize:12,color:C.muted}}>{o.d}</div>
                  </div>
                  {form.activity===o.v && <Check size={17} strokeWidth={2.5} color={C.brown}/>}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Step 2 — Summary */}
        {step===2 && summaryT && (
          <>
            <span style={{fontSize:12,textTransform:"uppercase",letterSpacing:"0.09em",color:C.brown,fontWeight:700}}>¡Listo!</span>
            <h1 style={{fontFamily:"Georgia,serif",fontSize:26,margin:"6px 0 8px",color:C.dark}}>Tus objetivos diarios</h1>
            <p style={{fontSize:14,color:C.mid,margin:"0 0 20px",lineHeight:1.5}}>Puedes ajustarlos desde el perfil en cualquier momento.</p>
            <Card>
              <div style={{textAlign:"center",marginBottom:20}}>
                <div style={{fontFamily:"Georgia,serif",fontSize:52,fontWeight:700,color:C.brown,lineHeight:1}}>{summaryT.calories}</div>
                <div style={{fontSize:12,color:C.muted,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:4}}>kcal / día</div>
              </div>
              {[
                {l:"Proteína",      g:summaryT.proteinG, c:MACRO_COLORS.protein},
                {l:"Carbohidratos", g:summaryT.carbsG,   c:MACRO_COLORS.carbs},
                {l:"Grasas",        g:summaryT.fatG,     c:MACRO_COLORS.fat},
              ].map(m=>(
                <div key={m.l} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                  <span style={{width:9,height:9,borderRadius:"50%",background:m.c,flexShrink:0}}/>
                  <span style={{fontSize:14,color:C.mid,flex:1}}>{m.l}</span>
                  <strong style={{fontSize:14,color:C.dark}}>{m.g}g</strong>
                </div>
              ))}
            </Card>
            <div style={{marginTop:16,padding:14,background:"#F0EDE6",borderRadius:14,fontSize:13.5,color:C.mid,lineHeight:1.5}}>
              <strong style={{color:C.dark,display:"block",marginBottom:4}}>Plan de gimnasio 4-5 días incluido</strong>
              Tu rutina semanal completa está en la tab Ejercicio. Puedes registrar cada sesión y ver tu progreso.
            </div>
          </>
        )}
      </div>

      {/* Navigation */}
      <div style={{display:"flex",gap:10,marginTop:28,alignItems:"center"}}>
        {step>0 && (
          <button onClick={()=>setStep(s=>s-1)} style={{background:"none",border:"none",color:C.mid,fontSize:14,fontWeight:600,cursor:"pointer",padding:"12px 8px"}}>
            Atrás
          </button>
        )}
        {step<2 ? (
          <PrimaryBtn style={{flex:1}} disabled={!canNext} onClick={()=>setStep(s=>s+1)}>
            Continuar
          </PrimaryBtn>
        ) : (
          <PrimaryBtn style={{flex:1}} onClick={finish}>
            Empezar a registrar
          </PrimaryBtn>
        )}
      </div>
    </div>
  );
}


// ─── Streak Logic ─────────────────────────────────────────────────────────────

function calcStreak(streakData, mealLogs, exerciseLogs, profile) {
  // A day is "completed" if:
  // 1. At least one meal logged AND calories within 80% of target
  // 2. OR at least one workout logged
  const today = todayKey();

  function dayCompleted(dateKey) {
    const meals    = mealLogs[dateKey]    || [];
    const workouts = exerciseLogs[dateKey] || [];
    const kcal     = meals.reduce((a,m)=>a+m.kcal, 0);
    const hitCalories  = meals.length > 0 && kcal >= profile.calories * 0.75;
    const hitWorkout   = workouts.length > 0;
    return hitCalories || hitWorkout;
  }

  // Build streak counting backwards from yesterday
  // (today counts only if already completed)
  let streak = 0;
  const todayDone = dayCompleted(today);
  if (todayDone) streak = 1;

  // Check previous days
  let d = new Date();
  d.setDate(d.getDate() - 1);
  while (streak < 365) {
    const key = d.toISOString().split("T")[0];
    if (dayCompleted(key)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }

  // Best streak from stored data
  const best = Math.max(streak, streakData?.best || 0);

  // Last 7 days status for the dots
  const last7 = Array.from({length:7}, (_,i) => {
    const dd = new Date();
    dd.setDate(dd.getDate() - (6-i));
    const k = dd.toISOString().split("T")[0];
    return { date:k, done: dayCompleted(k), isToday: k===today };
  });

  return { current: streak, best, todayDone, last7 };
}

function StreakCard({ streak }) {
  if (!streak) return null;
  const { current, best, todayDone, last7 } = streak;

  const flameColor = current >= 7 ? "#C24E3A" : current >= 3 ? C.brown : C.muted;
  const flameSize  = current >= 14 ? 36 : current >= 7 ? 32 : 28;

  // Motivational message
  const msg = current === 0
    ? "¡Empieza hoy tu racha!"
    : current === 1
    ? "¡Primer día! Vuelve mañana."
    : current < 7
    ? `¡${current} días seguidos! Sigue así.`
    : current < 14
    ? `🔥 ¡Una semana entera! Increíble.`
    : current < 30
    ? `🏆 ¡${current} días! Eres imparable.`
    : `🌟 ¡${current} días! Leyenda absoluta.`;

  return (
    <Card style={{marginBottom:12,background: current>=7 ? "linear-gradient(135deg,#FBF1E4,#FEF3E2)" : C.card, border: current>=7 ? `1.5px solid ${C.brown}66` : `1px solid ${C.border}`}}>
      <div style={{display:"flex",alignItems:"center",gap:14}}>
        {/* Flame */}
        <div style={{position:"relative",flexShrink:0}}>
          <div style={{fontSize:flameSize,lineHeight:1,filter:current>0?"drop-shadow(0 2px 4px rgba(181,112,59,0.4))":"none"}}>
            🔥
          </div>
          {current >= 3 && (
            <div style={{position:"absolute",bottom:-4,right:-6,background:flameColor,color:"white",fontSize:9,fontWeight:800,padding:"1px 5px",borderRadius:100,minWidth:18,textAlign:"center"}}>
              {current}
            </div>
          )}
        </div>

        {/* Text */}
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"baseline",gap:6}}>
            <span style={{fontFamily:"Georgia,serif",fontSize:26,fontWeight:700,color:flameColor,lineHeight:1}}>{current}</span>
            <span style={{fontSize:13,color:C.mid,fontWeight:600}}>días de racha</span>
          </div>
          <div style={{fontSize:12.5,color:C.mid,marginTop:3}}>{msg}</div>
        </div>

        {/* Best */}
        {best > 0 && (
          <div style={{textAlign:"center",flexShrink:0}}>
            <Trophy size={14} color="#C9A23F" style={{marginBottom:2}}/>
            <div style={{fontSize:16,fontWeight:700,fontFamily:"Georgia,serif",color:"#C9A23F"}}>{best}</div>
            <div style={{fontSize:10,color:C.muted}}>récord</div>
          </div>
        )}
      </div>

      {/* Last 7 days dots */}
      <div style={{display:"flex",gap:5,marginTop:14,justifyContent:"space-between"}}>
        {last7.map((d,i) => {
          const dayName = ["D","L","M","X","J","V","S"][new Date(d.date+"T12:00:00").getDay()];
          return (
            <div key={i} style={{flex:1,textAlign:"center"}}>
              <div style={{fontSize:9.5,fontWeight:600,color:d.isToday?C.brown:C.muted,marginBottom:4}}>{dayName}</div>
              <div style={{
                width:"100%",aspectRatio:"1",borderRadius:"50%",
                background: d.done ? flameColor : d.isToday ? C.lightBg : "#F0E8D6",
                border: d.isToday ? `2px solid ${C.brown}` : "2px solid transparent",
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:10,
              }}>
                {d.done && <Check size={10} color="white" strokeWidth={3}/>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Today status */}
      {!todayDone && (
        <div style={{marginTop:10,padding:"8px 12px",background:"#F0E8D6",borderRadius:10,fontSize:12,color:C.mid,textAlign:"center"}}>
          Registra una comida o entreno hoy para mantener la racha 🎯
        </div>
      )}
    </Card>
  );
}

// ─── Tab: Dashboard ───────────────────────────────────────────────────────────

function TabDashboard({ profile, mealLogs, exerciseLogs, streak, onOpenAddMeal, onOpenAddExercise, onOpenSuggest }) {
  const key      = todayKey();
  const meals    = mealLogs[key]    || [];
  const workouts = exerciseLogs[key] || [];

  const mTotals = meals.reduce((a,m)=>({kcal:a.kcal+m.kcal,protein:a.protein+m.protein,carbs:a.carbs+m.carbs,fat:a.fat+m.fat}),{kcal:0,protein:0,carbs:0,fat:0});
  const eBurn   = workouts.reduce((a,w)=>a+w.kcalBurn,0);
  const netKcal = mTotals.kcal - eBurn;

  const todayIdx  = new Date().getDay(); // 0=Sun
  const todayPlan = WEEKLY_PLAN[todayIdx===0?6:todayIdx-1];

  const weekDays = Array.from({length:7},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-d.getDay()+i); return d.toISOString().split("T")[0]; });
  const weekWorkouts = weekDays.filter(d=>(exerciseLogs[d]||[]).length>0).length;

  return (
    <div>
      <div style={{marginBottom:20}}>
        <span style={{fontSize:11.5,textTransform:"uppercase",letterSpacing:"0.09em",color:C.brown,fontWeight:700}}>
          {new Date().toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"})}
        </span>
        <h1 style={{fontFamily:"Georgia,serif",fontSize:28,margin:"4px 0 0",color:C.dark}}>Resumen del día</h1>
      </div>

      <StreakCard streak={streak}/>

      <div style={{display:"flex",gap:16,alignItems:"flex-start",marginBottom:14,flexWrap:"wrap"}}>
        <Ring current={netKcal} target={profile.calories} size={150}/>
        <div style={{flex:1,minWidth:150,display:"flex",flexDirection:"column",gap:8}}>
          {[
            {label:"Consumido",    val:`${Math.round(mTotals.kcal)} kcal`, Icon:Coffee,      color:C.brown},
            {label:"Quemado",      val:`${Math.round(eBurn)} kcal`,        Icon:Activity,    color:"#7C9070"},
            {label:"Balance neto", val:`${Math.round(netKcal)} kcal`,      Icon:TrendingDown,color:netKcal<=profile.calories?"#7C9070":"#C24E3A"},
          ].map(r=>(
            <Card key={r.label} style={{padding:"10px 13px",display:"flex",alignItems:"center",gap:10}}>
              <r.Icon size={14} color={r.color}/>
              <div>
                <div style={{fontSize:10.5,color:C.muted,fontWeight:600}}>{r.label}</div>
                <div style={{fontSize:14,fontWeight:700,color:C.dark}}>{r.val}</div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Card style={{marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <span style={{fontSize:13,fontWeight:700,color:C.dark}}>Macros de hoy</span>
          <span style={{fontSize:11.5,color:C.muted}}>{Math.round(mTotals.kcal)} / {profile.calories} kcal</span>
        </div>
        <MacroBar label="Proteína"      current={mTotals.protein} target={profile.proteinG} unit="g" color={MACRO_COLORS.protein}/>
        <MacroBar label="Carbohidratos" current={mTotals.carbs}   target={profile.carbsG}   unit="g" color={MACRO_COLORS.carbs}/>
        <MacroBar label="Grasas"        current={mTotals.fat}     target={profile.fatG}     unit="g" color={MACRO_COLORS.fat}/>
      </Card>

      <Card style={{marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <span style={{fontSize:13,fontWeight:700,color:C.dark}}>Semana de entrenos</span>
          <Pill color="#7C9070" bg="#EDF2EB">{weekWorkouts} / 5 días</Pill>
        </div>
        <div style={{display:"flex",gap:5}}>
          {weekDays.map((d,i)=>{
            const done    = (exerciseLogs[d]||[]).length>0;
            const isToday = d===key;
            return (
              <div key={d} style={{flex:1,textAlign:"center"}}>
                <div style={{fontSize:10,fontWeight:600,color:isToday?C.brown:C.muted,marginBottom:3}}>{DAY_NAMES[i]}</div>
                <div style={{height:28,borderRadius:7,background:done?"#7C9070":isToday?C.lightBg:"#F0E8D6",border:isToday?`1.5px solid ${C.brown}`:"1.5px solid transparent",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  {done && <Check size={13} color="white" strokeWidth={3}/>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {todayPlan && !todayPlan.rest && (
        <Card style={{marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div>
              <div style={{fontSize:10.5,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",color:C.brown}}>Plan de hoy</div>
              <div style={{fontSize:14.5,fontWeight:700,color:C.dark,marginTop:2}}>{todayPlan.focus}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <Pill color={C.mid} bg={C.light}>{todayPlan.type}</Pill>
              <div style={{fontSize:11,color:C.muted,marginTop:4}}>~{todayPlan.duration}min · {todayPlan.kcalBurn} kcal</div>
            </div>
          </div>
          <button onClick={()=>onOpenAddExercise({name:todayPlan.focus,duration:todayPlan.duration,kcalBurn:todayPlan.kcalBurn,type:todayPlan.type})} style={{width:"100%",background:C.dark,color:"white",border:"none",padding:"10px 14px",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:7}}>
            <Check size={14}/> Marcar como completado
          </button>
        </Card>
      )}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <DarkBtn onClick={onOpenSuggest}><Sparkles size={15}/>Sugiéreme qué comer</DarkBtn>
        <PrimaryBtn style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}} onClick={()=>onOpenAddMeal(null)}><Plus size={15}/>Añadir comida</PrimaryBtn>
      </div>
    </div>
  );
}

// ─── Tab: Nutrition ───────────────────────────────────────────────────────────

function TabNutrition({ profile, mealLogs, onOpenAddMeal, onRemoveMeal, onOpenSuggest }) {
  const key    = todayKey();
  const meals  = mealLogs[key] || [];
  const totals = meals.reduce((a,m)=>({kcal:a.kcal+m.kcal,protein:a.protein+m.protein,carbs:a.carbs+m.carbs,fat:a.fat+m.fat}),{kcal:0,protein:0,carbs:0,fat:0});

  const groups = useMemo(()=>{
    const g = {Desayuno:[],Almuerzo:[],Merienda:[],Cena:[],Otro:[]};
    meals.forEach(m=>{
      const h = new Date(m.time).getHours();
      if (h<11) g.Desayuno.push(m);
      else if (h<15) g.Almuerzo.push(m);
      else if (h<18) g.Merienda.push(m);
      else if (h<22) g.Cena.push(m);
      else g.Otro.push(m);
    });
    return g;
  },[meals]);

  const groupIcons = { Desayuno:<Sun size={13}/>, Almuerzo:<Flame size={13}/>, Merienda:<Coffee size={13}/>, Cena:<Sunset size={13}/>, Otro:<Moon size={13}/> };

  return (
    <div>
      <h2 style={{fontFamily:"Georgia,serif",fontSize:20,margin:"0 0 16px",color:C.dark}}>Nutrición</h2>

      <div style={{display:"flex",gap:14,alignItems:"flex-start",marginBottom:14}}>
        <Ring current={totals.kcal} target={profile.calories} size={140}/>
        <div style={{flex:1}}>
          <div style={{fontSize:12,color:C.muted,marginBottom:10}}><strong style={{color:C.dark}}>{Math.round(totals.kcal)}</strong> / {profile.calories} kcal</div>
          <MacroBar label="Proteína"      current={totals.protein} target={profile.proteinG} unit="g" color={MACRO_COLORS.protein}/>
          <MacroBar label="Carbohidratos" current={totals.carbs}   target={profile.carbsG}   unit="g" color={MACRO_COLORS.carbs}/>
          <MacroBar label="Grasas"        current={totals.fat}     target={profile.fatG}     unit="g" color={MACRO_COLORS.fat}/>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
        <DarkBtn onClick={onOpenSuggest}><Sparkles size={14}/>Sugerencias</DarkBtn>
        <PrimaryBtn style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}} onClick={()=>onOpenAddMeal(null)}><Plus size={14}/>Añadir</PrimaryBtn>
      </div>

      {meals.length===0 ? (
        <div style={{background:C.card,border:`1.5px dashed #DCD2BC`,borderRadius:16,padding:"28px 20px",textAlign:"center"}}>
          <p style={{fontWeight:600,color:C.dark,marginBottom:4}}>Aún no has registrado nada hoy.</p>
          <span style={{fontSize:13,color:C.muted}}>Añade tu primera comida o pedí una sugerencia.</span>
        </div>
      ) : (
        Object.entries(groups).map(([g,items])=>items.length===0?null:(
          <div key={g} style={{marginBottom:14}}>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}>
              <span style={{color:C.muted}}>{groupIcons[g]}</span>
              <span style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:"0.06em"}}>{g}</span>
              <span style={{fontSize:11.5,color:C.muted}}>· {Math.round(items.reduce((a,m)=>a+m.kcal,0))} kcal</span>
            </div>
            {items.map(m=>(
              <Card key={m.id} style={{marginBottom:8,padding:"12px 14px",display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:13.5,color:C.dark,marginBottom:5}}>{m.name}</div>
                  <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                    <span style={{fontSize:11.5,fontWeight:600,color:C.brown,background:C.lightBg,padding:"2px 7px",borderRadius:100,display:"flex",alignItems:"center",gap:3}}><Flame size={11}/>{m.kcal}</span>
                    <span style={{fontSize:11.5,color:"#5C7A54",background:"#EDF2EB",padding:"2px 7px",borderRadius:100}}>P {m.protein}g</span>
                    <span style={{fontSize:11.5,color:"#8A7040",background:"#F5F0E0",padding:"2px 7px",borderRadius:100}}>C {m.carbs}g</span>
                    <span style={{fontSize:11.5,color:"#8A7040",background:"#FEF8E7",padding:"2px 7px",borderRadius:100}}>G {m.fat}g</span>
                  </div>
                </div>
                <button onClick={()=>onRemoveMeal(m.id)} style={{background:"none",border:"none",color:"#C2B59A",cursor:"pointer",padding:4,borderRadius:8,marginLeft:8,flexShrink:0}}><Trash2 size={15}/></button>
              </Card>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

// ─── Tab: Exercise ────────────────────────────────────────────────────────────

function TabExercise({ exerciseLogs, onOpenAddExercise, onRemoveExercise }) {
  const [view,     setView]     = useState("today");
  const [expanded, setExpanded] = useState(null);

  const key      = todayKey();
  const workouts = exerciseLogs[key] || [];
  const todayIdx = new Date().getDay();
  const planIdx  = todayIdx===0?6:todayIdx-1;

  const weekDays     = Array.from({length:7},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-d.getDay()+i); return d.toISOString().split("T")[0]; });
  const weekDone     = weekDays.filter(d=>(exerciseLogs[d]||[]).length>0).length;
  const weekKcal     = weekDays.reduce((a,d)=>a+(exerciseLogs[d]||[]).reduce((b,w)=>b+w.kcalBurn,0),0);

  const typeColors = {
    Fuerza:       [C.brown,     C.lightBg],
    Cardio:       ["#5C7A54",   "#EDF2EB"],
    "Clase / Mixto": ["#6B5F9C","#F0EDF7"],
    "Cardio / Clase":["#5C7A54","#EDF2EB"],
    HIIT:         ["#C24E3A",   "#FAEAE7"],
    Descanso:     [C.muted,     "#F7F2E9"],
  };

  return (
    <div>
      <h2 style={{fontFamily:"Georgia,serif",fontSize:20,margin:"0 0 14px",color:C.dark}}>Ejercicio</h2>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
        {[
          {label:"Días esta semana", val:weekDone,                    sub:"de 5 objetivo"},
          {label:"Kcal quemadas",    val:Math.round(weekKcal),        sub:"esta semana"},
          {label:"Sesiones hoy",     val:workouts.length,             sub:workouts.length===1?"sesión":"sesiones"},
        ].map(s=>(
          <Card key={s.label} style={{padding:"11px 13px",textAlign:"center"}}>
            <div style={{fontSize:22,fontWeight:700,fontFamily:"Georgia,serif",color:C.dark}}>{s.val}</div>
            <div style={{fontSize:11,fontWeight:600,color:C.mid,marginTop:2,lineHeight:1.3}}>{s.label}</div>
            <div style={{fontSize:10.5,color:C.muted}}>{s.sub}</div>
          </Card>
        ))}
      </div>

      <div style={{display:"flex",background:C.light,borderRadius:12,padding:4,marginBottom:14}}>
        {[{v:"today",l:"Hoy"},{v:"plan",l:"Plan semanal"}].map(o=>(
          <button key={o.v} onClick={()=>setView(o.v)} style={{flex:1,border:"none",background:view===o.v?C.card:"none",padding:9,borderRadius:9,fontSize:14,fontWeight:600,color:view===o.v?C.dark:C.mid,cursor:"pointer"}}>{o.l}</button>
        ))}
      </div>

      {view==="today" && (
        <>
          <DarkBtn onClick={()=>onOpenAddExercise(null)} style={{width:"100%",marginBottom:14}}><Plus size={15}/>Registrar entrenamiento</DarkBtn>

          {workouts.length===0 ? (
            <div style={{background:C.card,border:`1.5px dashed #DCD2BC`,borderRadius:16,padding:"28px 20px",textAlign:"center"}}>
              <p style={{fontWeight:600,color:C.dark,marginBottom:4}}>No hay entrenamientos hoy.</p>
              <span style={{fontSize:13,color:C.muted}}>Registra tu sesión o marcá el plan del día como completado.</span>
            </div>
          ) : workouts.map(w=>{
            const tc = typeColors[w.type] || [C.mid, C.light];
            return (
              <Card key={w.id} style={{marginBottom:10,padding:"14px 16px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:700,fontSize:14,color:C.dark,marginBottom:6}}>{w.name}</div>
                    <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                      <Pill color={tc[0]} bg={tc[1]}>{w.type}</Pill>
                      <Pill color={C.mid} bg={C.light}><span style={{display:"inline-flex",alignItems:"center",gap:3}}><Timer size={11}/>{w.duration} min</span></Pill>
                      <Pill color="#C24E3A" bg="#FAEAE7"><span style={{display:"inline-flex",alignItems:"center",gap:3}}><Flame size={11}/>{w.kcalBurn} kcal</span></Pill>
                    </div>
                    {w.notes && <p style={{fontSize:12.5,color:C.muted,margin:"7px 0 0",lineHeight:1.4}}>{w.notes}</p>}
                  </div>
                  <button onClick={()=>onRemoveExercise(w.id)} style={{background:"none",border:"none",color:"#C2B59A",cursor:"pointer",padding:4,borderRadius:8,marginLeft:8}}><Trash2 size={15}/></button>
                </div>
              </Card>
            );
          })}

          {WEEKLY_PLAN[planIdx] && !WEEKLY_PLAN[planIdx].rest && (
            <div style={{marginTop:14,padding:14,background:"#F0EDE6",borderRadius:14}}>
              <div style={{fontSize:11.5,fontWeight:700,color:C.brown,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Plan de hoy · {WEEKLY_PLAN[planIdx].focus}</div>
              <button onClick={()=>onOpenAddExercise({name:WEEKLY_PLAN[planIdx].focus,duration:WEEKLY_PLAN[planIdx].duration,kcalBurn:WEEKLY_PLAN[planIdx].kcalBurn,type:WEEKLY_PLAN[planIdx].type})} style={{background:C.dark,color:"white",border:"none",padding:"9px 14px",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",gap:7}}>
                <Check size={14}/> Marcar como hecho
              </button>
            </div>
          )}
        </>
      )}

      {view==="plan" && (
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {WEEKLY_PLAN.map((day,i)=>{
            const isToday = i===planIdx;
            const dayKey  = weekDays[i];
            const done    = (exerciseLogs[dayKey]||[]).length>0;
            const tc      = typeColors[day.type] || [C.mid, C.light];
            const isOpen  = expanded===i;
            return (
              <div key={day.day} onClick={()=>!day.rest&&setExpanded(isOpen?null:i)} style={{background:C.card,border:`1px solid ${C.border}`,borderLeft:`3px solid ${isToday?C.brown:done?"#7C9070":"#DCD2BC"}`,borderRadius:"0 14px 14px 0",padding:"14px 16px",cursor:day.rest?"default":"pointer"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:36,height:36,borderRadius:10,background:done?"#7C9070":isToday?C.lightBg:"#F0E8D6",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      {done ? <Check size={18} color="white" strokeWidth={2.5}/> : <Dumbbell size={16} color={isToday?C.brown:C.muted}/>}
                    </div>
                    <div>
                      <div style={{fontSize:10.5,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",color:isToday?C.brown:C.muted}}>{day.day}{isToday?" · Hoy":""}</div>
                      <div style={{fontSize:14,fontWeight:700,color:C.dark}}>{day.focus}</div>
                    </div>
                  </div>
                  {!day.rest && (
                    <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
                      <Pill color={tc[0]} bg={tc[1]}>{day.type}</Pill>
                      {isOpen ? <ChevronUp size={15} color={C.muted}/> : <ChevronDown size={15} color={C.muted}/>}
                    </div>
                  )}
                </div>

                {!day.rest && isOpen && (
                  <div style={{marginTop:14,borderTop:`1px solid ${C.border}`,paddingTop:14}} onClick={e=>e.stopPropagation()}>
                    <div style={{display:"flex",gap:14,marginBottom:12,fontSize:12.5,color:C.muted}}>
                      <span style={{display:"flex",alignItems:"center",gap:4}}><Timer size={13}/>{day.duration} min</span>
                      <span style={{display:"flex",alignItems:"center",gap:4}}><Flame size={13}/>{day.kcalBurn} kcal aprox.</span>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:7}}>
                      {day.exercises.map((ex,j)=>(
                        <div key={j} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",background:C.bg,borderRadius:10}}>
                          <div>
                            <div style={{fontSize:13.5,fontWeight:600,color:C.dark}}>{ex.name}</div>
                            <div style={{fontSize:11.5,color:C.muted,marginTop:2}}>{ex.muscle}</div>
                          </div>
                          <div style={{textAlign:"right",fontSize:12,color:C.mid}}>
                            <div style={{fontWeight:700}}>{ex.sets} × {ex.reps}</div>
                            <div style={{color:C.muted}}>descanso {ex.rest}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button onClick={()=>onOpenAddExercise({name:day.focus,duration:day.duration,kcalBurn:day.kcalBurn,type:day.type})} style={{width:"100%",marginTop:12,background:C.dark,color:"white",border:"none",padding:"10px 16px",borderRadius:10,fontSize:13.5,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:7}}>
                      <Check size={14}/> Registrar esta sesión
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


// ─── Body Composition ─────────────────────────────────────────────────────────

function estimateBodyComp(profile, bmi) {
  const { sex, age, weightKg } = profile;
  const b = parseFloat(bmi);
  if (!b || !weightKg) return null;

  // Deurenberg formula for body fat % from BMI
  const fatPct = (1.2 * b) + (0.23 * age) - (10.8 * (sex==="male"?1:0)) - 5.4;
  const fatKg  = Math.max(0, (fatPct/100) * weightKg);
  const leanKg = weightKg - fatKg;

  // Subdivide lean mass (approximate ratios from DEXA studies)
  const muscleKg = leanKg * 0.65;
  const boneKg   = leanKg * 0.18;
  const waterKg  = leanKg * 0.17;

  // BMI category
  let bmiCat, bmiColor;
  if (b < 18.5)      { bmiCat="Bajo peso";     bmiColor="#7C9070"; }
  else if (b < 25)   { bmiCat="Normopeso";      bmiColor="#7C9070"; }
  else if (b < 30)   { bmiCat="Sobrepeso";      bmiColor="#C9A23F"; }
  else if (b < 35)   { bmiCat="Obesidad I";     bmiColor="#C24E3A"; }
  else               { bmiCat="Obesidad II+";   bmiColor="#C24E3A"; }

  // Fat % category
  const fatRanges = sex==="male"
    ? [{max:6,l:"Esencial"},{max:13,l:"Atlético"},{max:17,l:"Buena forma"},{max:24,l:"Aceptable"},{max:999,l:"Exceso"}]
    : [{max:14,l:"Esencial"},{max:20,l:"Atlético"},{max:24,l:"Buena forma"},{max:31,l:"Aceptable"},{max:999,l:"Exceso"}];
  const fatCat = fatRanges.find(r=>fatPct<=r.max)?.l || "Exceso";

  return {
    fatPct: Math.max(0, Math.round(fatPct*10)/10),
    fatKg:  Math.round(fatKg*10)/10,
    leanKg: Math.round(leanKg*10)/10,
    muscleKg: Math.round(muscleKg*10)/10,
    boneKg: Math.round(boneKg*10)/10,
    waterKg: Math.round(waterKg*10)/10,
    bmiCat, bmiColor, fatCat,
    leanPct: Math.round((leanKg/weightKg)*1000)/10,
  };
}

function BodyComposition({ profile, bmi }) {
  const comp = estimateBodyComp(profile, bmi);
  if (!comp || !profile.weightKg) return null;

  const weightKg = +profile.weightKg;

  // Segments for the body silhouette fill
  const segments = [
    { label:"Grasa",    kg:comp.fatKg,    pct:comp.fatPct,              color:"#C9A23F", lightColor:"#FEF8E7" },
    { label:"Músculo",  kg:comp.muscleKg, pct:Math.round(comp.muscleKg/weightKg*100), color:"#B5703B", lightColor:"#FBF1E4" },
    { label:"Agua",     kg:comp.waterKg,  pct:Math.round(comp.waterKg/weightKg*100),  color:"#7C9070", lightColor:"#EDF2EB" },
    { label:"Hueso",    kg:comp.boneKg,   pct:Math.round(comp.boneKg/weightKg*100),   color:"#9C8E78", lightColor:"#F7F2E9" },
  ];

  // SVG body figure: simple stylized silhouette with stacked fill
  const figW=90, figH=200;
  // Cumulative fill heights from bottom
  let cumPct = 0;
  const fills = [...segments].reverse().map(s => {
    const start = cumPct;
    cumPct += s.pct;
    return { ...s, yStart: start, yEnd: cumPct };
  }).reverse();

  return (
    <Card style={{marginBottom:14}}>
      <div style={{fontSize:13.5,fontWeight:700,color:C.dark,marginBottom:4}}>Composición corporal estimada</div>
      <div style={{fontSize:11.5,color:C.muted,marginBottom:16,lineHeight:1.4}}>
        Estimación basada en el IMC (fórmula Deurenberg). No sustituye una medición DEXA.
      </div>

      <div style={{display:"flex",gap:16,alignItems:"flex-start"}}>

        {/* Silhouette */}
        <div style={{flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
          <svg width={figW} height={figH} viewBox={`0 0 ${figW} ${figH}`} style={{overflow:"visible"}}>
            <defs>
              <clipPath id="bodyclip">
                {/* Head */}
                <ellipse cx="45" cy="18" rx="14" ry="16"/>
                {/* Neck */}
                <rect x="38" y="30" width="14" height="10" rx="4"/>
                {/* Torso */}
                <path d="M22 40 Q18 60 20 100 Q22 115 30 118 L60 118 Q68 115 70 100 Q72 60 68 40 Q58 36 45 36 Q32 36 22 40Z"/>
                {/* Left arm */}
                <path d="M22 42 Q10 55 8 90 Q10 98 16 96 Q22 95 24 82 Q26 65 28 52Z"/>
                {/* Right arm */}
                <path d="M68 42 Q80 55 82 90 Q80 98 74 96 Q68 95 66 82 Q64 65 62 52Z"/>
                {/* Left leg */}
                <path d="M30 118 Q24 135 22 165 Q21 185 28 188 Q35 190 38 175 Q40 155 42 135 L45 118Z"/>
                {/* Right leg */}
                <path d="M60 118 Q66 135 68 165 Q69 185 62 188 Q55 190 52 175 Q50 155 48 135 L45 118Z"/>
              </clipPath>
              {fills.map((s,i) => (
                <linearGradient key={i} id={`grad${i}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={s.color} stopOpacity="0.85"/>
                  <stop offset="100%" stopColor={s.color} stopOpacity="0.65"/>
                </linearGradient>
              ))}
            </defs>

            {/* Stacked fill rectangles, clipped to silhouette */}
            <g clipPath="url(#bodyclip)">
              {fills.map((s,i) => {
                const y     = figH * (1 - s.yEnd/100);
                const h     = figH * (s.pct/100);
                return <rect key={i} x="0" y={y} width={figW} height={h+1} fill={`url(#grad${i})`}/>;
              })}
            </g>

            {/* Silhouette outline */}
            <g clipPath="url(#bodyclip)" style={{pointerEvents:"none"}}>
              <rect x="0" y="0" width={figW} height={figH} fill="none"/>
            </g>
            <g fill="none" stroke="rgba(58,51,42,0.12)" strokeWidth="1">
              <ellipse cx="45" cy="18" rx="14" ry="16"/>
              <path d="M22 40 Q18 60 20 100 Q22 115 30 118 L60 118 Q68 115 70 100 Q72 60 68 40 Q58 36 45 36 Q32 36 22 40Z"/>
              <path d="M22 42 Q10 55 8 90 Q10 98 16 96 Q22 95 24 82 Q26 65 28 52Z"/>
              <path d="M68 42 Q80 55 82 90 Q80 98 74 96 Q68 95 66 82 Q64 65 62 52Z"/>
              <path d="M30 118 Q24 135 22 165 Q21 185 28 188 Q35 190 38 175 Q40 155 42 135 L45 118Z"/>
              <path d="M60 118 Q66 135 68 165 Q69 185 62 188 Q55 190 52 175 Q50 155 48 135 L45 118Z"/>
            </g>
          </svg>

          {/* BMI badge */}
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:700,fontFamily:"Georgia,serif",color:comp.bmiColor}}>{bmi}</div>
            <div style={{fontSize:10.5,fontWeight:600,color:comp.bmiColor,background:comp.bmiColor+"22",padding:"2px 8px",borderRadius:100,marginTop:2}}>{comp.bmiCat}</div>
          </div>
        </div>

        {/* Stats */}
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:8}}>
          {segments.map(s=>(
            <div key={s.label}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:3}}>
                <div style={{display:"flex",alignItems:"center",gap:6}}>
                  <span style={{width:8,height:8,borderRadius:"50%",background:s.color,flexShrink:0,display:"inline-block"}}/>
                  <span style={{fontSize:12.5,fontWeight:600,color:C.mid}}>{s.label}</span>
                </div>
                <div style={{textAlign:"right"}}>
                  <span style={{fontSize:13,fontWeight:700,color:C.dark}}>{s.kg} kg</span>
                  <span style={{fontSize:11,color:C.muted,marginLeft:4}}>{s.pct}%</span>
                </div>
              </div>
              <div style={{height:5,background:"#F0E8D6",borderRadius:100,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${Math.min(100,s.pct*2)}%`,background:s.color,borderRadius:100,opacity:0.8}}/>
              </div>
            </div>
          ))}

          <div style={{marginTop:4,padding:"10px 12px",background:C.bg,borderRadius:10,fontSize:12,color:C.mid,lineHeight:1.5}}>
            <strong style={{color:C.dark,display:"block",marginBottom:2}}>Grasa corporal: {comp.fatCat}</strong>
            {comp.fatPct}% · objetivo saludable {profile.sex==="male"?"10–20%":"18–28%"}
          </div>
        </div>
      </div>
    </Card>
  );
}

// ─── Tab: Profile ─────────────────────────────────────────────────────────────

function TabProfile({ profile, onSave, onLogout }) {
  const [form,  setForm]  = useState({...profile});
  const [saved, setSaved] = useState(false);
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const recalc = () => {
    const t = calcTargets({...form, age:+form.age, weightKg:+form.weightKg, heightCm:+form.heightCm});
    const updated = {...form, ...t};
    setForm(updated); onSave(updated);
    setSaved(true); setTimeout(()=>setSaved(false),2000);
  };
  const saveManual = () => { onSave(form); setSaved(true); setTimeout(()=>setSaved(false),2000); };

  const bmi = (+form.weightKg / ((+form.heightCm/100)**2)).toFixed(1);

  return (
    <div>
      <h2 style={{fontFamily:"Georgia,serif",fontSize:20,margin:"0 0 16px",color:C.dark}}>Perfil</h2>

      <BodyComposition profile={form} bmi={bmi}/>

      <Card style={{marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:16}}>
          <div style={{width:52,height:52,borderRadius:"50%",background:C.lightBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontFamily:"Georgia,serif",fontWeight:700,color:C.brown,flexShrink:0}}>
            {form.sex==="male"?"♂":"♀"}
          </div>
          <div>
            <div style={{fontSize:15,fontWeight:700,color:C.dark}}>{form.weightKg} kg · {form.heightCm} cm</div>
            <div style={{fontSize:13,color:C.muted}}>IMC: {bmi} · Edad: {form.age} años</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {[
            {label:"Objetivo", val:`${profile.calories} kcal`, c:C.brown, bg:C.lightBg},
            {label:"Proteína", val:`${profile.proteinG}g`,     c:C.brown, bg:C.lightBg},
            {label:"Carbos",   val:`${profile.carbsG}g`,       c:"#5C7A54", bg:"#EDF2EB"},
            {label:"Grasas",   val:`${profile.fatG}g`,         c:"#8A7040", bg:"#F5F0E0"},
          ].map(m=>(
            <div key={m.label} style={{flex:1,minWidth:60,background:m.bg,borderRadius:12,padding:"10px 10px",textAlign:"center"}}>
              <div style={{fontSize:15,fontWeight:700,fontFamily:"Georgia,serif",color:m.c}}>{m.val}</div>
              <div style={{fontSize:10.5,color:C.muted,marginTop:2}}>{m.label}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card style={{marginBottom:14}}>
        <div style={{fontSize:13.5,fontWeight:700,color:C.dark,marginBottom:14}}>Actualizar datos</div>
        <div style={{display:"flex",background:C.light,borderRadius:12,padding:4,marginBottom:14}}>
          {[{v:"female",l:"Mujer"},{v:"male",l:"Hombre"}].map(o=>(
            <button key={o.v} onClick={()=>set("sex",o.v)} style={{flex:1,border:"none",background:form.sex===o.v?C.card:"none",padding:8,borderRadius:9,fontSize:14,fontWeight:600,color:form.sex===o.v?C.dark:C.mid,cursor:"pointer"}}>{o.l}</button>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:10}}>
          <Field label="Edad"><input style={inputStyle} type="number" value={form.age} onChange={e=>set("age",e.target.value)}/></Field>
          <Field label="Peso (kg)"><input style={inputStyle} type="number" value={form.weightKg} onChange={e=>set("weightKg",e.target.value)}/></Field>
          <Field label="Altura (cm)"><input style={inputStyle} type="number" value={form.heightCm} onChange={e=>set("heightCm",e.target.value)}/></Field>
        </div>
        <Field label="Objetivo">
          <div style={{display:"flex",gap:8}}>
            {[{v:"lose",l:"Bajar"},{v:"maintain",l:"Mantener"},{v:"gain",l:"Ganar"}].map(o=>(
              <button key={o.v} onClick={()=>set("goal",o.v)} style={{flex:1,padding:"9px 4px",border:`1.5px solid ${form.goal===o.v?C.brown:"#DCD2BC"}`,background:form.goal===o.v?C.lightBg:C.card,borderRadius:10,fontSize:13,fontWeight:600,color:C.dark,cursor:"pointer"}}>{o.l}</button>
            ))}
          </div>
        </Field>
        <button onClick={recalc} style={{width:"100%",background:C.light,color:C.dark,border:"none",padding:"11px 16px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer"}}>
          Recalcular objetivos automáticamente
        </button>
      </Card>

      <Card>
        <div style={{fontSize:13.5,fontWeight:700,color:C.dark,marginBottom:14}}>Ajuste manual de objetivos</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Field label="Calorías / día"><input style={inputStyle} type="number" value={form.calories} onChange={e=>set("calories",+e.target.value)}/></Field>
          <Field label="Proteína (g)"><input style={inputStyle} type="number" value={form.proteinG} onChange={e=>set("proteinG",+e.target.value)}/></Field>
          <Field label="Carbos (g)"><input style={inputStyle} type="number" value={form.carbsG} onChange={e=>set("carbsG",+e.target.value)}/></Field>
          <Field label="Grasas (g)"><input style={inputStyle} type="number" value={form.fatG} onChange={e=>set("fatG",+e.target.value)}/></Field>
        </div>
        <PrimaryBtn style={{width:"100%",marginTop:6,display:"flex",alignItems:"center",justifyContent:"center",gap:8}} onClick={saveManual}>
          {saved ? <><Check size={16}/>Guardado</> : "Guardar cambios"}
        </PrimaryBtn>
      </Card>

      <div style={{marginTop:24,paddingTop:20,borderTop:`1px solid ${C.border}`}}>
        <button onClick={onLogout} style={{width:"100%",background:"none",border:`1.5px solid #DCD2BC`,borderRadius:12,padding:"12px 16px",fontSize:14,fontWeight:600,color:"#C24E3A",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          <LogOut size={16}/> Cerrar sesión
        </button>
        <p style={{fontSize:11.5,color:C.muted,textAlign:"center",marginTop:8,lineHeight:1.4}}>
          Esto borrará tu perfil y todos tus datos del dispositivo.
        </p>
      </div>
    </div>
  );
}


// ─── Mini SVG Line Chart ──────────────────────────────────────────────────────

function LineChart({ data, color, width=280, height=80, unit="" }) {
  if (data.length < 2) return (
    <div style={{height,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,fontSize:12}}>
      Registra al menos 2 entradas para ver el gráfico
    </div>
  );
  const vals = data.map(d=>d.value);
  const min  = Math.min(...vals), max = Math.max(...vals);
  const range = max - min || 1;
  const pad   = 10;
  const W = width - pad*2, H = height - pad*2;
  const px = (i) => pad + (i/(data.length-1))*W;
  const py = (v) => pad + H - ((v-min)/range)*H;
  const pts = data.map((d,i)=>`${px(i)},${py(d.value)}`).join(" ");
  const areaBot = `${px(0)},${pad+H} ${pts} ${px(data.length-1)},${pad+H}`;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} style={{overflow:"visible"}}>
      <defs>
        <linearGradient id={`g${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.01"/>
        </linearGradient>
      </defs>
      <polygon points={areaBot} fill={`url(#g${color.replace("#","")})`}/>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      {data.map((d,i)=>(
        <g key={i}>
          <circle cx={px(i)} cy={py(d.value)} r={4} fill={color} stroke={C.card} strokeWidth={1.5}/>
          {(i===0||i===data.length-1||data.length<=6) && (
            <text x={px(i)} y={py(d.value)-8} textAnchor="middle" fontSize={9} fill={C.muted}>{d.value}{unit}</text>
          )}
        </g>
      ))}
      {/* X axis labels */}
      {data.filter((_,i)=>i===0||i===data.length-1||(data.length<=5)).map((d,i,arr)=>{
        const origIdx = data.indexOf(d);
        const label = d.date.slice(5); // MM-DD
        return <text key={i} x={px(origIdx)} y={height-1} textAnchor="middle" fontSize={8} fill={C.muted}>{label}</text>;
      })}
    </svg>
  );
}


// ─── Diagnosis Section ────────────────────────────────────────────────────────

async function analyzePhysique(images, profile, mode) {
  const contentParts = [];

  images.forEach(b64 => {
    contentParts.push({
      type: "image",
      source: { type: "base64", media_type: "image/jpeg", data: b64 }
    });
  });

  const profileContext = profile
    ? `Datos del usuario: ${profile.sex==="male"?"Hombre":"Mujer"}, ${profile.age} años, ${profile.weightKg}kg, ${profile.heightCm}cm, IMC estimado ${(+profile.weightKg/((+profile.heightCm/100)**2)).toFixed(1)}, objetivo: ${profile.goal==="lose"?"bajar peso":profile.goal==="gain"?"ganar músculo":"mantenimiento"}.`
    : "";

  let prompt = "";

  if (mode === "single") {
    prompt = `Eres un entrenador personal experto en análisis de composición corporal visual. Analiza esta foto física con rigor y honestidad.

${profileContext}

Devuelve SOLO un JSON con esta estructura exacta, sin texto adicional ni backticks:
{
  "fatRangeEstimate": "rango estimado de % grasa (ej: 18-22%)",
  "bodyType": "ectomorfo | mesomorfo | endomorfo | mixto",
  "bodyTypeDescription": "descripción breve del somatotipo observado",
  "muscleGroups": {
    "strong": ["grupos musculares visualmente más desarrollados"],
    "weak": ["grupos musculares visualmente menos desarrollados o con déficit"]
  },
  "posture": "observación breve sobre postura si es visible",
  "overallAssessment": "valoración general honesta en 2-3 frases",
  "recommendations": {
    "training": ["recomendación 1 de entrenamiento", "recomendación 2", "recomendación 3"],
    "nutrition": ["recomendación 1 nutricional", "recomendación 2"]
  },
  "disclaimer": "recordatorio breve de que es una estimación visual"
}`;
  } else if (mode === "compare") {
    prompt = `Eres un entrenador personal experto. Compara estas DOS fotos de progreso físico (la primera es el ANTES, la segunda es el DESPUÉS).

${profileContext}

Devuelve SOLO un JSON con esta estructura exacta, sin texto adicional ni backticks:
{
  "visibleChanges": ["cambio visible 1", "cambio visible 2", "cambio visible 3"],
  "muscleGains": ["mejora muscular 1 si la hay", "mejora muscular 2"],
  "fatLoss": "descripción de si se aprecia pérdida de grasa y dónde",
  "overallProgress": "valoración general del progreso visible en 2-3 frases",
  "continueWorking": ["aspecto a seguir trabajando 1", "aspecto 2"],
  "motivationalNote": "nota motivacional personalizada y honesta",
  "disclaimer": "recordatorio breve de limitaciones del análisis visual"
}`;
  } else if (mode === "goal") {
    prompt = `Eres un entrenador personal y nutricionista experto. El usuario quiere conseguir un físico similar al de la foto que se adjunta.

${profileContext}

Analiza el físico objetivo y crea un plan detallado y realista para que el usuario lo alcance. Devuelve SOLO un JSON con esta estructura exacta, sin texto adicional ni backticks:
{
  "physiqueSummary": {
    "bodyType": "somatotipo estimado del físico objetivo",
    "estimatedFatPct": "rango estimado de % grasa del físico objetivo",
    "dominantMuscles": ["grupo muscular destacado 1", "grupo muscular destacado 2", "grupo muscular destacado 3"],
    "overallStyle": "descripción del estilo físico en 1 frase (atlético, estético, funcional, etc.)"
  },
  "realism": {
    "timeEstimate": "estimación honesta del tiempo necesario (ej: 8-14 meses con constancia)",
    "difficulty": "fácil | moderado | exigente | muy exigente",
    "keyFactors": ["factor clave 1 para lograrlo", "factor clave 2", "factor clave 3"]
  },
  "trainingPlan": {
    "daysPerWeek": número de días recomendados,
    "focus": "descripción del enfoque principal del entrenamiento",
    "weeklyStructure": [
      {"day": "Lunes", "focus": "qué trabajar", "keyExercises": ["ejercicio 1", "ejercicio 2", "ejercicio 3"]},
      {"day": "Martes", "focus": "qué trabajar", "keyExercises": ["ejercicio 1", "ejercicio 2"]},
      {"day": "Miércoles", "focus": "qué trabajar", "keyExercises": ["ejercicio 1"]},
      {"day": "Jueves", "focus": "qué trabajar", "keyExercises": ["ejercicio 1", "ejercicio 2", "ejercicio 3"]},
      {"day": "Viernes", "focus": "qué trabajar", "keyExercises": ["ejercicio 1", "ejercicio 2"]}
    ],
    "trainingTips": ["consejo de entrenamiento específico 1", "consejo 2", "consejo 3"]
  },
  "nutritionPlan": {
    "calorieAdjustment": "descripción de si necesita déficit, superávit o mantenimiento y cuánto",
    "proteinTarget": "objetivo de proteína diaria recomendado (ej: 1.8-2.2g/kg)",
    "keyFoods": ["alimento clave 1", "alimento clave 2", "alimento clave 3", "alimento clave 4"],
    "mealTiming": "recomendación sobre timing de comidas pre/post entreno",
    "nutritionTips": ["consejo nutricional 1", "consejo 2", "consejo 3"]
  },
  "priorityMuscles": [
    {"muscle": "nombre del grupo muscular", "why": "por qué es clave para este físico", "topExercises": ["ejercicio 1", "ejercicio 2"]}
  ],
  "lifestyleHabits": ["hábito clave 1 (sueño, estrés, etc.)", "hábito clave 2", "hábito clave 3"],
  "disclaimer": "recordatorio de que los resultados dependen de genética, constancia y punto de partida individual"
}`;
  }

  contentParts.push({ type: "text", text: prompt });

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      messages: [{ role: "user", content: contentParts }]
    })
  });

  const data = await response.json();
  const raw = data.content?.find(b => b.type === "text")?.text || "";
  const clean = raw.replace(/```+json/g, "").replace(/```+/g, "").trim();
  return JSON.parse(clean);
}

function DiagnosisSection({ profile }) {
  const [mode,    setMode]    = useState("single");
  const [photos,  setPhotos]  = useState({});
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [result,  setResult]  = useState(null);


  const handlePhoto = (e, index) => {
    const file = e.target.files[0];
    if (!file) return;
    // Reset input value so same file can be re-selected
    e.target.value = "";
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target.result;
      // Compress if too large (>1.5MB) to avoid payload issues on mobile
      const img = new Image();
      img.onload = () => {
        const MAX = 1200;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/jpeg", 0.82);
        const b64 = compressed.split(",")[1];
        setPhotos(prev => ({ ...prev, [index]: { preview: compressed, b64 } }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const slots = mode === "single" ? [0] : [0, 1];
  const canAnalyze = mode === "compare"
    ? (photos[0]?.b64 && photos[1]?.b64)
    : photos[0]?.b64;

  const analyze = async () => {
    setLoading(true); setError(""); setResult(null);
    try {
      const b64s = slots.map(i => photos[i]?.b64).filter(Boolean);
      const res = await analyzePhysique(b64s, profile, mode);
      setResult(res);
    } catch(e) {
      setError("No he podido analizar la foto. Prueba con una imagen más clara o de menor tamaño.");
    }
    setLoading(false);
  };

  const reset = () => { setPhotos({}); setResult(null); setError(""); };

  const slotLabel = (idx) => {
    if (mode === "compare") return idx === 0 ? "Antes" : "Después";
    if (mode === "goal")    return idx === 0 ? "Físico objetivo" : "Tu foto (opcional)";
    return "";
  };

  return (
    <div>
      {/* Disclaimer */}
      <div style={{padding:"12px 14px",background:"#FEF8E7",border:"1px solid #E8D48A",borderRadius:12,marginBottom:16,fontSize:12.5,color:"#7A6020",lineHeight:1.5}}>
        <strong style={{display:"block",marginBottom:2}}>⚠️ Análisis orientativo</strong>
        Esta herramienta usa visión artificial para dar una estimación visual. No sustituye la valoración de un médico o entrenador profesional.
      </div>

      {/* Mode toggle */}
      <div style={{display:"flex",gap:6,marginBottom:16,overflowX:"auto",paddingBottom:2,WebkitOverflowScrolling:"touch"}}>
        {[{v:"single",l:"Mi físico"},{v:"compare",l:"Antes/después"},{v:"goal",l:"Físico objetivo"}].map(m=>(
          <button key={m.v} onClick={()=>{setMode(m.v);reset();}} style={{flexShrink:0,padding:"8px 14px",borderRadius:100,border:`1.5px solid ${mode===m.v?C.brown:C.border}`,background:mode===m.v?C.lightBg:C.card,color:mode===m.v?C.brown:C.mid,fontWeight:600,fontSize:13,cursor:"pointer"}}>
            {m.l}
          </button>
        ))}
      </div>

      {/* Photo upload(s) */}
      {!result && (
        <>
          <div style={{display:"grid",gridTemplateColumns:slots.length>1?"1fr 1fr":"1fr",gap:12,marginBottom:16}}>
            {slots.map(idx => (
              <div key={`${mode}-${idx}`}>
                {slots.length > 1 && (
                  <div style={{fontSize:11,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6,textAlign:"center"}}>
                    {slotLabel(idx)}
                  </div>
                )}
                <div style={{border:`1.5px dashed ${photos[idx]?C.brown:C.border}`,borderRadius:14,background:photos[idx]?"#000":C.card,aspectRatio:"3/4",position:"relative",overflow:"hidden"}}>
                  {photos[idx] ? (
                    <>
                      <img src={photos[idx].preview} alt="" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                      <button
                        onClick={()=>setPhotos(prev=>{const n={...prev};delete n[idx];return n;})}
                        style={{position:"absolute",top:8,right:8,background:"rgba(58,51,42,0.75)",border:"none",borderRadius:"50%",width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"white",zIndex:2}}
                      ><X size={14}/></button>
                    </>
                  ) : (
                    <label style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,position:"absolute",inset:0,cursor:"pointer"}}>
                      <Camera size={28} color={C.muted}/>
                      <span style={{fontSize:13,fontWeight:600,color:C.brown,pointerEvents:"none"}}>Seleccionar foto</span>
                      <span style={{fontSize:11,color:C.muted,lineHeight:1.4,pointerEvents:"none"}}>Galería o cámara</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e=>handlePhoto(e,idx)}
                        style={{position:"absolute",inset:0,opacity:0,width:"100%",height:"100%",cursor:"pointer",fontSize:"100px"}}
                      />
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Tips */}
          <div style={{padding:"10px 14px",background:C.bg,borderRadius:10,marginBottom:16,fontSize:12,color:C.mid,lineHeight:1.6}}>
            {mode==="goal"
              ? <><strong style={{color:C.dark}}>Físico objetivo:</strong> sube la foto del físico que quieres alcanzar. Puedes añadir también una foto tuya para un plan más personalizado.</>
              : <><strong style={{color:C.dark}}>Mejor resultado:</strong> ropa ajustada, buena luz, fondo neutro. Tanto galería como cámara funcionan.</>
            }
          </div>

          {error && <div style={{marginBottom:12,padding:"10px 14px",background:"#FAEAE7",border:"1px solid #F5C6C0",borderRadius:10,fontSize:13,color:"#C24E3A"}}>{error}</div>}

          <button
            onClick={analyze}
            disabled={!canAnalyze || loading}
            style={{width:"100%",background:canAnalyze&&!loading?C.dark:"#DCD2BC",color:"white",border:"none",padding:"13px 18px",borderRadius:12,fontSize:15,fontWeight:700,cursor:canAnalyze&&!loading?"pointer":"not-allowed",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}
          >
            {loading
              ? <><span style={{display:"inline-block",animation:"spin 1s linear infinite",fontSize:18}}>⟳</span> Analizando con IA...</>
              : <><Sparkles size={16}/>{mode==="single"?"Analizar físico":mode==="compare"?"Comparar progreso":"Crear plan personalizado"}</>
            }
          </button>
          <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        </>
      )}

      {/* ── SINGLE RESULT ── */}
      {result && mode==="single" && (
        <div>
          {/* Header */}
          <div style={{padding:"12px 14px",background:"#EDF2EB",border:"1px solid #7C9070",borderRadius:12,marginBottom:14,fontSize:13,color:"#3A5C38"}}>
            <strong>✓ Análisis completado</strong>
          </div>

          {/* Body type + fat */}
          <Card style={{marginBottom:12}}>
            <div style={{display:"flex",gap:12,alignItems:"flex-start",marginBottom:12}}>
              <div style={{flex:1}}>
                <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",color:C.muted,marginBottom:4}}>Somatotipo</div>
                <div style={{fontSize:18,fontWeight:700,fontFamily:"Georgia,serif",color:C.dark,textTransform:"capitalize"}}>{result.bodyType}</div>
                <div style={{fontSize:13,color:C.mid,marginTop:3,lineHeight:1.4}}>{result.bodyTypeDescription}</div>
              </div>
              <div style={{textAlign:"center",background:C.lightBg,borderRadius:12,padding:"10px 14px",flexShrink:0}}>
                <div style={{fontSize:20,fontWeight:700,fontFamily:"Georgia,serif",color:C.brown}}>{result.fatRangeEstimate}</div>
                <div style={{fontSize:10.5,color:C.muted,marginTop:2}}>% grasa est.</div>
              </div>
            </div>
            {result.posture && (
              <div style={{fontSize:13,color:C.mid,padding:"8px 10px",background:C.bg,borderRadius:8,lineHeight:1.5}}>
                <strong style={{color:C.dark}}>Postura: </strong>{result.posture}
              </div>
            )}
          </Card>

          {/* Muscle groups */}
          <Card style={{marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:12}}>Grupos musculares</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <div>
                <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",color:"#5C7A54",marginBottom:8}}>✓ Más desarrollados</div>
                {(result.muscleGroups?.strong||[]).map((m,i)=>(
                  <div key={i} style={{fontSize:13,color:C.dark,padding:"5px 0",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:6}}>
                    <span style={{width:6,height:6,borderRadius:"50%",background:"#7C9070",flexShrink:0}}/>
                    {m}
                  </div>
                ))}
              </div>
              <div>
                <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",color:"#C24E3A",marginBottom:8}}>↑ A reforzar</div>
                {(result.muscleGroups?.weak||[]).map((m,i)=>(
                  <div key={i} style={{fontSize:13,color:C.dark,padding:"5px 0",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:6}}>
                    <span style={{width:6,height:6,borderRadius:"50%",background:"#C9A23F",flexShrink:0}}/>
                    {m}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Overall assessment */}
          <Card style={{marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:8}}>Valoración general</div>
            <p style={{fontSize:13.5,color:C.mid,lineHeight:1.6,margin:0}}>{result.overallAssessment}</p>
          </Card>

          {/* Recommendations */}
          <Card style={{marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:12}}>Recomendaciones</div>
            <div style={{fontSize:11.5,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",color:C.brown,marginBottom:8}}>Entrenamiento</div>
            {(result.recommendations?.training||[]).map((r,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:8}}>
                <span style={{width:20,height:20,borderRadius:"50%",background:C.lightBg,color:C.brown,fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</span>
                <span style={{fontSize:13.5,color:C.dark,lineHeight:1.5}}>{r}</span>
              </div>
            ))}
            <div style={{fontSize:11.5,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",color:"#7C9070",marginTop:12,marginBottom:8}}>Nutrición</div>
            {(result.recommendations?.nutrition||[]).map((r,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:8}}>
                <span style={{width:20,height:20,borderRadius:"50%",background:"#EDF2EB",color:"#5C7A54",fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</span>
                <span style={{fontSize:13.5,color:C.dark,lineHeight:1.5}}>{r}</span>
              </div>
            ))}
          </Card>

          {result.disclaimer && (
            <div style={{fontSize:12,color:C.muted,padding:"10px 14px",background:C.bg,borderRadius:10,lineHeight:1.5,marginBottom:12}}>
              {result.disclaimer}
            </div>
          )}

          <button onClick={reset} style={{width:"100%",background:C.light,color:C.dark,border:"none",padding:"12px 16px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer"}}>
            Nuevo análisis
          </button>
        </div>
      )}

      {/* ── COMPARE RESULT ── */}
      {result && mode==="compare" && (
        <div>
          <div style={{padding:"12px 14px",background:"#EDF2EB",border:"1px solid #7C9070",borderRadius:12,marginBottom:14,fontSize:13,color:"#3A5C38"}}>
            <strong>✓ Comparativa completada</strong>
          </div>

          {/* Photo comparison */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
            {[0,1].map(idx=>(
              <div key={idx} style={{position:"relative"}}>
                <img src={photos[idx]?.preview} alt="" style={{width:"100%",aspectRatio:"3/4",objectFit:"cover",borderRadius:12}}/>
                <div style={{position:"absolute",bottom:0,left:0,right:0,background:"linear-gradient(transparent,rgba(58,51,42,0.7))",borderRadius:"0 0 12px 12px",padding:"16px 8px 8px",textAlign:"center",color:"white",fontSize:12,fontWeight:700}}>
                  {idx===0?"Antes":"Después"}
                </div>
              </div>
            ))}
          </div>

          {/* Cambios visibles */}
          <Card style={{marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:10}}>Cambios visibles</div>
            {(result.visibleChanges||[]).map((c,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:8,alignItems:"flex-start"}}>
                <Check size={15} color="#7C9070" style={{flexShrink:0,marginTop:2}}/>
                <span style={{fontSize:13.5,color:C.dark,lineHeight:1.5}}>{c}</span>
              </div>
            ))}
          </Card>

          {/* Fat loss */}
          {result.fatLoss && (
            <Card style={{marginBottom:12}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:6}}>Pérdida de grasa</div>
              <p style={{fontSize:13.5,color:C.mid,lineHeight:1.5,margin:0}}>{result.fatLoss}</p>
            </Card>
          )}

          {/* Muscle gains */}
          {(result.muscleGains||[]).length>0 && (
            <Card style={{marginBottom:12}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:8}}>Mejoras musculares</div>
              {result.muscleGains.map((m,i)=>(
                <div key={i} style={{display:"flex",gap:8,marginBottom:6}}>
                  <span style={{width:6,height:6,borderRadius:"50%",background:C.brown,flexShrink:0,marginTop:6}}/>
                  <span style={{fontSize:13.5,color:C.dark,lineHeight:1.5}}>{m}</span>
                </div>
              ))}
            </Card>
          )}

          {/* Overall progress */}
          <Card style={{marginBottom:12,background:"#FBF1E4",border:`1px solid ${C.brown}33`}}>
            <div style={{fontSize:13,fontWeight:700,color:C.brown,marginBottom:8}}>Progreso general</div>
            <p style={{fontSize:13.5,color:C.dark,lineHeight:1.6,margin:0}}>{result.overallProgress}</p>
          </Card>

          {/* Continue working */}
          {(result.continueWorking||[]).length>0 && (
            <Card style={{marginBottom:12}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:8}}>Seguir trabajando en</div>
              {result.continueWorking.map((c,i)=>(
                <div key={i} style={{display:"flex",gap:8,marginBottom:6}}>
                  <span style={{fontSize:12,color:C.muted}}>→</span>
                  <span style={{fontSize:13.5,color:C.dark,lineHeight:1.5}}>{c}</span>
                </div>
              ))}
            </Card>
          )}

          {/* Motivational note */}
          {result.motivationalNote && (
            <div style={{padding:"14px 16px",background:C.bg,borderRadius:12,marginBottom:12,fontSize:13.5,color:C.mid,lineHeight:1.6,fontStyle:"italic",borderLeft:`3px solid ${C.brown}`}}>
              {result.motivationalNote}
            </div>
          )}

          {result.disclaimer && (
            <div style={{fontSize:12,color:C.muted,padding:"10px 14px",background:C.bg,borderRadius:10,lineHeight:1.5,marginBottom:12}}>
              {result.disclaimer}
            </div>
          )}

          <button onClick={reset} style={{width:"100%",background:C.light,color:C.dark,border:"none",padding:"12px 16px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer"}}>
            Nueva comparativa
          </button>
        </div>
      )}

      {/* ── GOAL RESULT ── */}
      {result && mode==="goal" && (
        <div>
          <div style={{padding:"12px 14px",background:"#EDF2EB",border:"1px solid #7C9070",borderRadius:12,marginBottom:14,fontSize:13,color:"#3A5C38"}}>
            <strong>✓ Plan personalizado generado</strong>
          </div>

          {/* Physique summary */}
          <Card style={{marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:12}}>Físico objetivo analizado</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
              <div style={{background:C.bg,borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontSize:10.5,color:C.muted,marginBottom:3}}>Somatotipo</div>
                <div style={{fontSize:14,fontWeight:700,color:C.dark,textTransform:"capitalize"}}>{result.physiqueSummary?.bodyType}</div>
              </div>
              <div style={{background:C.bg,borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontSize:10.5,color:C.muted,marginBottom:3}}>% grasa estimado</div>
                <div style={{fontSize:14,fontWeight:700,color:C.brown}}>{result.physiqueSummary?.estimatedFatPct}</div>
              </div>
            </div>
            <div style={{fontSize:13,color:C.mid,lineHeight:1.5,marginBottom:10}}>{result.physiqueSummary?.overallStyle}</div>
            <div style={{fontSize:11.5,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",color:C.mid,marginBottom:6}}>Músculos dominantes</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {(result.physiqueSummary?.dominantMuscles||[]).map((m,i)=>(
                <span key={i} style={{fontSize:12,fontWeight:600,color:C.brown,background:C.lightBg,padding:"3px 10px",borderRadius:100}}>{m}</span>
              ))}
            </div>
          </Card>

          {/* Realism */}
          <Card style={{marginBottom:12,background:"#FBF1E4",border:`1px solid ${C.brown}44`}}>
            <div style={{fontSize:13,fontWeight:700,color:C.brown,marginBottom:10}}>¿Es alcanzable para mí?</div>
            <div style={{display:"flex",gap:10,marginBottom:10}}>
              <div style={{flex:1,background:"white",borderRadius:10,padding:"10px 12px",textAlign:"center"}}>
                <div style={{fontSize:10.5,color:C.muted,marginBottom:3}}>Tiempo estimado</div>
                <div style={{fontSize:13,fontWeight:700,color:C.dark}}>{result.realism?.timeEstimate}</div>
              </div>
              <div style={{flex:1,background:"white",borderRadius:10,padding:"10px 12px",textAlign:"center"}}>
                <div style={{fontSize:10.5,color:C.muted,marginBottom:3}}>Dificultad</div>
                <div style={{fontSize:13,fontWeight:700,color:C.dark,textTransform:"capitalize"}}>{result.realism?.difficulty}</div>
              </div>
            </div>
            {(result.realism?.keyFactors||[]).map((f,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:6,alignItems:"flex-start"}}>
                <span style={{color:C.brown,fontSize:14,flexShrink:0}}>→</span>
                <span style={{fontSize:13,color:C.dark,lineHeight:1.5}}>{f}</span>
              </div>
            ))}
          </Card>

          {/* Priority muscles */}
          {(result.priorityMuscles||[]).length>0 && (
            <Card style={{marginBottom:12}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:12}}>Músculos prioritarios a desarrollar</div>
              {result.priorityMuscles.map((p,i)=>(
                <div key={i} style={{marginBottom:12,paddingBottom:12,borderBottom:i<result.priorityMuscles.length-1?`1px solid ${C.border}`:"none"}}>
                  <div style={{fontWeight:700,fontSize:14,color:C.dark,marginBottom:3}}>{p.muscle}</div>
                  <div style={{fontSize:12.5,color:C.mid,lineHeight:1.4,marginBottom:6}}>{p.why}</div>
                  <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                    {(p.topExercises||[]).map((ex,j)=>(
                      <span key={j} style={{fontSize:11.5,fontWeight:600,color:C.mid,background:C.bg,padding:"3px 9px",borderRadius:100}}>{ex}</span>
                    ))}
                  </div>
                </div>
              ))}
            </Card>
          )}

          {/* Training plan */}
          <Card style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark}}>Plan de entrenamiento</div>
              <span style={{fontSize:12,fontWeight:600,color:C.brown,background:C.lightBg,padding:"3px 10px",borderRadius:100}}>{result.trainingPlan?.daysPerWeek} días/semana</span>
            </div>
            <div style={{fontSize:13,color:C.mid,lineHeight:1.5,marginBottom:12}}>{result.trainingPlan?.focus}</div>
            {(result.trainingPlan?.weeklyStructure||[]).map((day,i)=>(
              <div key={i} style={{marginBottom:10,padding:"10px 12px",background:C.bg,borderRadius:10}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <span style={{fontWeight:700,fontSize:13.5,color:C.dark}}>{day.day}</span>
                  <span style={{fontSize:12,fontWeight:600,color:C.brown}}>{day.focus}</span>
                </div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {(day.keyExercises||[]).map((ex,j)=>(
                    <span key={j} style={{fontSize:11.5,color:C.mid,background:C.card,border:`1px solid ${C.border}`,padding:"2px 8px",borderRadius:100}}>{ex}</span>
                  ))}
                </div>
              </div>
            ))}
            {(result.trainingPlan?.trainingTips||[]).length>0 && (
              <div style={{marginTop:10,paddingTop:10,borderTop:`1px solid ${C.border}`}}>
                <div style={{fontSize:11.5,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",color:C.muted,marginBottom:8}}>Consejos clave</div>
                {result.trainingPlan.trainingTips.map((t,i)=>(
                  <div key={i} style={{display:"flex",gap:8,marginBottom:6}}>
                    <span style={{width:20,height:20,borderRadius:"50%",background:C.lightBg,color:C.brown,fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</span>
                    <span style={{fontSize:13,color:C.dark,lineHeight:1.5}}>{t}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Nutrition plan */}
          <Card style={{marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:12}}>Plan nutricional</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
              <div style={{background:C.bg,borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontSize:10.5,color:C.muted,marginBottom:3}}>Calorías</div>
                <div style={{fontSize:12.5,fontWeight:700,color:C.dark,lineHeight:1.3}}>{result.nutritionPlan?.calorieAdjustment}</div>
              </div>
              <div style={{background:C.bg,borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontSize:10.5,color:C.muted,marginBottom:3}}>Proteína objetivo</div>
                <div style={{fontSize:13,fontWeight:700,color:C.brown}}>{result.nutritionPlan?.proteinTarget}</div>
              </div>
            </div>
            <div style={{fontSize:11.5,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",color:C.muted,marginBottom:6}}>Alimentos clave</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
              {(result.nutritionPlan?.keyFoods||[]).map((f,i)=>(
                <span key={i} style={{fontSize:12,fontWeight:600,color:"#5C7A54",background:"#EDF2EB",padding:"3px 10px",borderRadius:100}}>{f}</span>
              ))}
            </div>
            {result.nutritionPlan?.mealTiming && (
              <div style={{fontSize:13,color:C.mid,lineHeight:1.5,padding:"8px 10px",background:C.bg,borderRadius:8,marginBottom:10}}>
                <strong style={{color:C.dark}}>Timing: </strong>{result.nutritionPlan.mealTiming}
              </div>
            )}
            {(result.nutritionPlan?.nutritionTips||[]).map((t,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:6}}>
                <span style={{width:6,height:6,borderRadius:"50%",background:"#7C9070",flexShrink:0,marginTop:6}}/>
                <span style={{fontSize:13,color:C.dark,lineHeight:1.5}}>{t}</span>
              </div>
            ))}
          </Card>

          {/* Lifestyle habits */}
          {(result.lifestyleHabits||[]).length>0 && (
            <Card style={{marginBottom:12}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:8}}>Hábitos de vida esenciales</div>
              {result.lifestyleHabits.map((h,i)=>(
                <div key={i} style={{display:"flex",gap:8,marginBottom:7,alignItems:"flex-start"}}>
                  <Check size={14} color="#7C9070" style={{flexShrink:0,marginTop:2}}/>
                  <span style={{fontSize:13.5,color:C.dark,lineHeight:1.5}}>{h}</span>
                </div>
              ))}
            </Card>
          )}

          {result.disclaimer && (
            <div style={{fontSize:12,color:C.muted,padding:"10px 14px",background:C.bg,borderRadius:10,lineHeight:1.5,marginBottom:12}}>
              {result.disclaimer}
            </div>
          )}

          <button onClick={reset} style={{width:"100%",background:C.light,color:C.dark,border:"none",padding:"12px 16px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer"}}>
            Nuevo físico objetivo
          </button>
        </div>
      )}

    </div>
  );
}

// ─── Tab: Evolution ───────────────────────────────────────────────────────────

function TabEvolution({ evolutionData, onSaveEvolution, profile }) {
  const [section,   setSection]   = useState("weight");   // weight | measures | performance | photos | diagnosis
  const [showForm,  setShowForm]  = useState(false);
  const [photoView, setPhotoView] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  // ── Weight ──
  const [wForm, setWForm] = useState({ date:today, value:"", notes:"" });
  const weightEntries = (evolutionData.weight || []).slice().sort((a,b)=>a.date.localeCompare(b.date));
  const latestWeight  = weightEntries[weightEntries.length-1];
  const firstWeight   = weightEntries[0];
  const weightDelta   = latestWeight && firstWeight && latestWeight!==firstWeight
    ? (latestWeight.value - firstWeight.value).toFixed(1) : null;
  const bmi = latestWeight ? (latestWeight.value / ((profile.heightCm/100)**2)).toFixed(1) : null;

  const addWeight = () => {
    if (!wForm.value) return;
    const entry = { id:Date.now().toString(), date:wForm.date, value:+wForm.value, notes:wForm.notes };
    const updated = { ...evolutionData, weight:[...(evolutionData.weight||[]).filter(e=>e.date!==wForm.date), entry].sort((a,b)=>a.date.localeCompare(b.date)) };
    onSaveEvolution(updated);
    setShowForm(false);
    setWForm({ date:today, value:"", notes:"" });
  };

  // ── Measures ──
  const MEASURE_FIELDS = [
    { key:"waist",  label:"Cintura (cm)" },
    { key:"hip",    label:"Cadera (cm)" },
    { key:"chest",  label:"Pecho (cm)" },
    { key:"arm",    label:"Brazo (cm)" },
    { key:"thigh",  label:"Muslo (cm)" },
  ];
  const [mForm, setMForm] = useState({ date:today, waist:"", hip:"", chest:"", arm:"", thigh:"", notes:"" });
  const measureEntries = (evolutionData.measures || []).slice().sort((a,b)=>a.date.localeCompare(b.date));
  const latestM  = measureEntries[measureEntries.length-1];
  const firstM   = measureEntries[0];

  const addMeasure = () => {
    const hasVal = MEASURE_FIELDS.some(f=>mForm[f.key]);
    if (!hasVal) return;
    const entry = { id:Date.now().toString(), date:mForm.date, notes:mForm.notes };
    MEASURE_FIELDS.forEach(f=>{ if(mForm[f.key]) entry[f.key]=+mForm[f.key]; });
    const updated = { ...evolutionData, measures:[...(evolutionData.measures||[]).filter(e=>e.date!==mForm.date), entry].sort((a,b)=>a.date.localeCompare(b.date)) };
    onSaveEvolution(updated);
    setShowForm(false);
    setMForm({ date:today, waist:"", hip:"", chest:"", arm:"", thigh:"", notes:"" });
  };

  // ── Performance ──
  const EXERCISES_LIST = ["Sentadilla","Press de banca","Peso muerto","Dominadas","Press militar","Remo con barra","Curl de bíceps","Hip thrust"];
  const [pForm, setPForm] = useState({ date:today, exercise:EXERCISES_LIST[0], weight:"", reps:"", sets:"", notes:"" });
  const perfEntries = evolutionData.performance || [];
  const perfByEx    = {};
  perfEntries.forEach(e=>{ if(!perfByEx[e.exercise]) perfByEx[e.exercise]=[]; perfByEx[e.exercise].push(e); });
  Object.values(perfByEx).forEach(arr=>arr.sort((a,b)=>a.date.localeCompare(b.date)));
  const [selEx, setSelEx] = useState(Object.keys(perfByEx)[0] || EXERCISES_LIST[0]);

  const addPerf = () => {
    if (!pForm.weight) return;
    const entry = { id:Date.now().toString(), date:pForm.date, exercise:pForm.exercise, weight:+pForm.weight, reps:+pForm.reps||1, sets:+pForm.sets||1, notes:pForm.notes };
    const updated = { ...evolutionData, performance:[...(evolutionData.performance||[]), entry] };
    onSaveEvolution(updated);
    setShowForm(false);
    setPForm({ date:today, exercise:EXERCISES_LIST[0], weight:"", reps:"", sets:"", notes:"" });
    setSelEx(pForm.exercise);
  };

  // ── Photos ──
  const [photoDate, setPhotoDate] = useState(today);
  const [photoNote, setPhotoNote] = useState("");
  const photos = (evolutionData.photos || []).slice().sort((a,b)=>b.date.localeCompare(a.date));

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const entry = { id:Date.now().toString(), date:photoDate, note:photoNote, dataUrl:ev.target.result };
      const updated = { ...evolutionData, photos:[entry,...(evolutionData.photos||[])] };
      onSaveEvolution(updated);
      setShowForm(false);
      setPhotoNote("");
    };
    reader.readAsDataURL(file);
  };

  const removeEntry = (section, id) => {
    const updated = { ...evolutionData, [section]:(evolutionData[section]||[]).filter(e=>e.id!==id) };
    onSaveEvolution(updated);
  };

  const SECTIONS = [
    { id:"weight",      label:"Peso" },
    { id:"measures",    label:"Medidas" },
    { id:"performance", label:"Rendimiento" },
    { id:"photos",      label:"Fotos" },
    { id:"diagnosis",   label:"Diagnóstico IA" },
  ];

  return (
    <div>
      <h2 style={{fontFamily:"Georgia,serif",fontSize:20,margin:"0 0 14px",color:C.dark}}>Evolución</h2>

      {/* Section tabs */}
      <div style={{display:"flex",gap:6,marginBottom:16,overflowX:"auto",paddingBottom:2}}>
        {SECTIONS.map(s=>(
          <button key={s.id} onClick={()=>{setSection(s.id);setShowForm(false);}} style={{flexShrink:0,padding:"8px 14px",borderRadius:100,border:`1.5px solid ${section===s.id?C.brown:C.border}`,background:section===s.id?C.lightBg:C.card,color:section===s.id?C.brown:C.mid,fontWeight:600,fontSize:13,cursor:"pointer"}}>
            {s.label}
          </button>
        ))}
      </div>

      {/* ── WEIGHT ── */}
      {section==="weight" && (
        <div>
          {/* Summary stats */}
          {weightEntries.length>0 && (
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
              <Card style={{padding:"11px 13px",textAlign:"center"}}>
                <div style={{fontSize:22,fontWeight:700,fontFamily:"Georgia,serif",color:C.brown}}>{latestWeight?.value}</div>
                <div style={{fontSize:11,color:C.muted,marginTop:2}}>kg actuales</div>
              </Card>
              <Card style={{padding:"11px 13px",textAlign:"center"}}>
                <div style={{fontSize:22,fontWeight:700,fontFamily:"Georgia,serif",color:weightDelta&&+weightDelta<0?"#7C9070":"#C24E3A"}}>
                  {weightDelta ? (weightDelta>0?"+":"")+weightDelta : "—"}
                </div>
                <div style={{fontSize:11,color:C.muted,marginTop:2}}>kg vs. inicio</div>
              </Card>
              <Card style={{padding:"11px 13px",textAlign:"center"}}>
                <div style={{fontSize:22,fontWeight:700,fontFamily:"Georgia,serif",color:C.dark}}>{bmi}</div>
                <div style={{fontSize:11,color:C.muted,marginTop:2}}>IMC actual</div>
              </Card>
            </div>
          )}

          {/* Chart */}
          {weightEntries.length>=2 && (
            <Card style={{marginBottom:14,padding:"14px 16px"}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:10}}>Progreso de peso</div>
              <LineChart data={weightEntries.map(e=>({date:e.date,value:e.value}))} color={C.brown} unit=" kg"/>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11.5,color:C.muted,marginTop:8}}>
                <span>Inicio: <strong style={{color:C.dark}}>{firstWeight?.value} kg</strong> ({firstWeight?.date})</span>
                <span>Hoy: <strong style={{color:C.dark}}>{latestWeight?.value} kg</strong></span>
              </div>
            </Card>
          )}

          {/* Form */}
          {showForm ? (
            <Card style={{marginBottom:14}}>
              <div style={{fontSize:13.5,fontWeight:700,color:C.dark,marginBottom:12}}>Registrar peso</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <Field label="Fecha"><input style={inputStyle} type="date" value={wForm.date} onChange={e=>setWForm(f=>({...f,date:e.target.value}))}/></Field>
                <Field label="Peso (kg)"><input autoFocus style={inputStyle} type="number" inputMode="decimal" step="0.1" placeholder="68.5" value={wForm.value} onChange={e=>setWForm(f=>({...f,value:e.target.value}))}/></Field>
              </div>
              <Field label="Notas (opcional)">
                <input style={inputStyle} placeholder="En ayuno, tras el entrenamiento..." value={wForm.notes} onChange={e=>setWForm(f=>({...f,notes:e.target.value}))}/>
              </Field>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <PrimaryBtn style={{flex:1}} disabled={!wForm.value} onClick={addWeight}>Guardar</PrimaryBtn>
                <button onClick={()=>setShowForm(false)} style={{padding:"12px 16px",background:C.light,border:"none",borderRadius:12,fontSize:14,fontWeight:600,color:C.mid,cursor:"pointer"}}>Cancelar</button>
              </div>
            </Card>
          ) : (
            <DarkBtn onClick={()=>setShowForm(true)} style={{width:"100%",marginBottom:14}}><Plus size={15}/>Registrar peso hoy</DarkBtn>
          )}

          {/* History */}
          {weightEntries.length===0 ? (
            <div style={{background:C.card,border:`1.5px dashed #DCD2BC`,borderRadius:16,padding:"28px 20px",textAlign:"center"}}>
              <p style={{fontWeight:600,color:C.dark,marginBottom:4}}>Aún no has registrado tu peso.</p>
              <span style={{fontSize:13,color:C.muted}}>Regístralo regularmente para ver tu progreso.</span>
            </div>
          ) : (
            <div>
              <div style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8}}>Historial</div>
              {weightEntries.slice().reverse().map(e=>(
                <Card key={e.id} style={{marginBottom:8,padding:"11px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <span style={{fontWeight:700,fontSize:14.5,color:C.dark}}>{e.value} kg</span>
                    <span style={{fontSize:12,color:C.muted,marginLeft:10}}>{e.date}</span>
                    {e.notes && <div style={{fontSize:12,color:C.muted,marginTop:2}}>{e.notes}</div>}
                  </div>
                  <button onClick={()=>removeEntry("weight",e.id)} style={{background:"none",border:"none",color:"#C2B59A",cursor:"pointer",padding:4}}><Trash2 size={14}/></button>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── MEASURES ── */}
      {section==="measures" && (
        <div>
          {measureEntries.length>=2 && (
            <Card style={{marginBottom:14}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:12}}>Comparativa</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {MEASURE_FIELDS.filter(f=>latestM?.[f.key]||firstM?.[f.key]).map(f=>{
                  const cur  = latestM?.[f.key];
                  const prev = firstM?.[f.key];
                  const diff = cur && prev ? (cur - prev).toFixed(1) : null;
                  return (
                    <div key={f.key} style={{background:C.bg,borderRadius:10,padding:"10px 12px"}}>
                      <div style={{fontSize:11,color:C.muted,marginBottom:3}}>{f.label}</div>
                      <div style={{fontSize:16,fontWeight:700,color:C.dark}}>{cur||"—"}<span style={{fontSize:11,fontWeight:400,color:C.muted}}> cm</span></div>
                      {diff && <div style={{fontSize:11.5,color:+diff<0?"#7C9070":"#C24E3A",fontWeight:600}}>{diff>0?"+":""}{diff} cm vs. inicio</div>}
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Chart for waist */}
          {measureEntries.filter(e=>e.waist).length>=2 && (
            <Card style={{marginBottom:14}}>
              <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:10}}>Cintura</div>
              <LineChart data={measureEntries.filter(e=>e.waist).map(e=>({date:e.date,value:e.waist}))} color="#7C9070" unit=" cm"/>
            </Card>
          )}

          {showForm ? (
            <Card style={{marginBottom:14}}>
              <div style={{fontSize:13.5,fontWeight:700,color:C.dark,marginBottom:12}}>Registrar medidas</div>
              <Field label="Fecha"><input style={inputStyle} type="date" value={mForm.date} onChange={e=>setMForm(f=>({...f,date:e.target.value}))}/></Field>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {MEASURE_FIELDS.map(f=>(
                  <Field key={f.key} label={f.label}><input style={inputStyle} type="number" inputMode="decimal" step="0.1" placeholder="—" value={mForm[f.key]} onChange={e=>setMForm(fm=>({...fm,[f.key]:e.target.value}))}/></Field>
                ))}
              </div>
              <Field label="Notas (opcional)"><input style={inputStyle} placeholder="..." value={mForm.notes} onChange={e=>setMForm(f=>({...f,notes:e.target.value}))}/></Field>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <PrimaryBtn style={{flex:1}} onClick={addMeasure}>Guardar</PrimaryBtn>
                <button onClick={()=>setShowForm(false)} style={{padding:"12px 16px",background:C.light,border:"none",borderRadius:12,fontSize:14,fontWeight:600,color:C.mid,cursor:"pointer"}}>Cancelar</button>
              </div>
            </Card>
          ) : (
            <DarkBtn onClick={()=>setShowForm(true)} style={{width:"100%",marginBottom:14}}><Plus size={15}/>Registrar medidas hoy</DarkBtn>
          )}

          {measureEntries.length===0 ? (
            <div style={{background:C.card,border:`1.5px dashed #DCD2BC`,borderRadius:16,padding:"28px 20px",textAlign:"center"}}>
              <p style={{fontWeight:600,color:C.dark,marginBottom:4}}>Aún no has registrado medidas.</p>
              <span style={{fontSize:13,color:C.muted}}>Registra tus medidas cada 2 semanas para ver cambios.</span>
            </div>
          ) : (
            <div>
              <div style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8}}>Historial</div>
              {measureEntries.slice().reverse().map(e=>(
                <Card key={e.id} style={{marginBottom:8,padding:"12px 14px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                    <span style={{fontSize:13,fontWeight:700,color:C.dark}}>{e.date}</span>
                    <button onClick={()=>removeEntry("measures",e.id)} style={{background:"none",border:"none",color:"#C2B59A",cursor:"pointer",padding:2}}><Trash2 size={13}/></button>
                  </div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                    {MEASURE_FIELDS.filter(f=>e[f.key]).map(f=>(
                      <span key={f.key} style={{fontSize:12,background:C.bg,borderRadius:8,padding:"4px 10px",color:C.mid}}>
                        <strong style={{color:C.dark}}>{e[f.key]}</strong> cm {f.label.split(" ")[0].toLowerCase()}
                      </span>
                    ))}
                  </div>
                  {e.notes && <div style={{fontSize:12,color:C.muted,marginTop:6}}>{e.notes}</div>}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── PERFORMANCE ── */}
      {section==="performance" && (
        <div>
          {showForm ? (
            <Card style={{marginBottom:14}}>
              <div style={{fontSize:13.5,fontWeight:700,color:C.dark,marginBottom:12}}>Registrar rendimiento</div>
              <Field label="Fecha"><input style={inputStyle} type="date" value={pForm.date} onChange={e=>setPForm(f=>({...f,date:e.target.value}))}/></Field>
              <Field label="Ejercicio">
                <select style={{...inputStyle}} value={pForm.exercise} onChange={e=>setPForm(f=>({...f,exercise:e.target.value}))}>
                  {EXERCISES_LIST.map(ex=><option key={ex}>{ex}</option>)}
                </select>
              </Field>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                <Field label="Peso (kg)"><input autoFocus style={inputStyle} type="number" inputMode="decimal" step="0.5" placeholder="60" value={pForm.weight} onChange={e=>setPForm(f=>({...f,weight:e.target.value}))}/></Field>
                <Field label="Series"><input style={inputStyle} type="number" inputMode="numeric" placeholder="4" value={pForm.sets} onChange={e=>setPForm(f=>({...f,sets:e.target.value}))}/></Field>
                <Field label="Reps"><input style={inputStyle} type="number" inputMode="numeric" placeholder="8" value={pForm.reps} onChange={e=>setPForm(f=>({...f,reps:e.target.value}))}/></Field>
              </div>
              <Field label="Notas"><input style={inputStyle} placeholder="Sensaciones, técnica..." value={pForm.notes} onChange={e=>setPForm(f=>({...f,notes:e.target.value}))}/></Field>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <PrimaryBtn style={{flex:1}} disabled={!pForm.weight} onClick={addPerf}>Guardar</PrimaryBtn>
                <button onClick={()=>setShowForm(false)} style={{padding:"12px 16px",background:C.light,border:"none",borderRadius:12,fontSize:14,fontWeight:600,color:C.mid,cursor:"pointer"}}>Cancelar</button>
              </div>
            </Card>
          ) : (
            <DarkBtn onClick={()=>setShowForm(true)} style={{width:"100%",marginBottom:14}}><Plus size={15}/>Registrar levantamiento</DarkBtn>
          )}

          {/* Exercise selector */}
          {Object.keys(perfByEx).length>0 && (
            <>
              <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:4,marginBottom:14}}>
                {Object.keys(perfByEx).map(ex=>(
                  <button key={ex} onClick={()=>setSelEx(ex)} style={{flexShrink:0,padding:"6px 12px",borderRadius:100,border:`1.5px solid ${selEx===ex?C.brown:C.border}`,background:selEx===ex?C.lightBg:C.card,color:selEx===ex?C.brown:C.mid,fontWeight:600,fontSize:12,cursor:"pointer"}}>{ex}</button>
                ))}
              </div>

              {perfByEx[selEx] && (
                <>
                  {/* PR card */}
                  {(() => {
                    const entries = perfByEx[selEx];
                    const pr = entries.reduce((best,e)=>e.weight>best.weight?e:best, entries[0]);
                    const first = entries[0], last = entries[entries.length-1];
                    const delta = last.weight - first.weight;
                    return (
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                        <Card style={{padding:"12px 13px",textAlign:"center"}}>
                          <div style={{fontSize:22,fontWeight:700,fontFamily:"Georgia,serif",color:C.brown}}>{pr.weight}<span style={{fontSize:13,fontWeight:400}}> kg</span></div>
                          <div style={{fontSize:11,color:C.muted,marginTop:2}}>Récord personal</div>
                          <div style={{fontSize:10.5,color:C.muted}}>{pr.date}</div>
                        </Card>
                        <Card style={{padding:"12px 13px",textAlign:"center"}}>
                          <div style={{fontSize:22,fontWeight:700,fontFamily:"Georgia,serif",color:delta>=0?"#7C9070":"#C24E3A"}}>{delta>=0?"+":""}{delta.toFixed(1)}<span style={{fontSize:13,fontWeight:400}}> kg</span></div>
                          <div style={{fontSize:11,color:C.muted,marginTop:2}}>vs. primera vez</div>
                          <div style={{fontSize:10.5,color:C.muted}}>{entries.length} sesiones</div>
                        </Card>
                      </div>
                    );
                  })()}

                  {/* Chart */}
                  {perfByEx[selEx].length>=2 && (
                    <Card style={{marginBottom:14}}>
                      <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:10}}>Progresión de peso — {selEx}</div>
                      <LineChart data={perfByEx[selEx].map(e=>({date:e.date,value:e.weight}))} color="#6B5F9C" unit=" kg"/>
                    </Card>
                  )}

                  {/* History */}
                  <div style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8}}>Historial</div>
                  {perfByEx[selEx].slice().reverse().map(e=>(
                    <Card key={e.id} style={{marginBottom:8,padding:"11px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div>
                        <span style={{fontWeight:700,fontSize:14,color:C.dark}}>{e.weight} kg</span>
                        <span style={{fontSize:12,color:C.muted,marginLeft:8}}>{e.sets}×{e.reps} · {e.date}</span>
                        {e.notes && <div style={{fontSize:12,color:C.muted,marginTop:2}}>{e.notes}</div>}
                      </div>
                      <button onClick={()=>removeEntry("performance",e.id)} style={{background:"none",border:"none",color:"#C2B59A",cursor:"pointer",padding:4}}><Trash2 size={14}/></button>
                    </Card>
                  ))}
                </>
              )}
            </>
          )}

          {Object.keys(perfByEx).length===0 && (
            <div style={{background:C.card,border:`1.5px dashed #DCD2BC`,borderRadius:16,padding:"28px 20px",textAlign:"center"}}>
              <p style={{fontWeight:600,color:C.dark,marginBottom:4}}>Aún no has registrado levantamientos.</p>
              <span style={{fontSize:13,color:C.muted}}>Registra tus peeres para ver tu progresión de fuerza.</span>
            </div>
          )}
        </div>
      )}

      {/* ── PHOTOS ── */}
      {section==="photos" && (
        <div>
          {showForm ? (
            <Card style={{marginBottom:14}}>
              <div style={{fontSize:13.5,fontWeight:700,color:C.dark,marginBottom:12}}>Añadir foto de progreso</div>
              <Field label="Fecha"><input style={inputStyle} type="date" value={photoDate} onChange={e=>setPhotoDate(e.target.value)}/></Field>
              <Field label="Nota (opcional)"><input style={inputStyle} placeholder="Semana 4, después de 3 meses..." value={photoNote} onChange={e=>setPhotoNote(e.target.value)}/></Field>
              <div style={{marginBottom:14}}>
                <label style={{display:"flex",flexDirection:"column",gap:6}}>
                  <span style={{fontSize:12,fontWeight:600,color:C.mid}}>Foto</span>
                  <div style={{border:`1.5px dashed ${C.border}`,borderRadius:12,padding:"20px",textAlign:"center",cursor:"pointer",background:C.card}}>
                    <input type="file" accept="image/*" onChange={handlePhoto} style={{display:"none"}} id="photo-input"/>
                    <label htmlFor="photo-input" style={{cursor:"pointer",color:C.brown,fontWeight:600,fontSize:14}}>
                      Toca para seleccionar foto
                    </label>
                    <div style={{fontSize:12,color:C.muted,marginTop:4}}>JPG, PNG — se guarda en tu dispositivo</div>
                  </div>
                </label>
              </div>
              <button onClick={()=>setShowForm(false)} style={{width:"100%",padding:"12px 16px",background:C.light,border:"none",borderRadius:12,fontSize:14,fontWeight:600,color:C.mid,cursor:"pointer"}}>Cancelar</button>
            </Card>
          ) : (
            <DarkBtn onClick={()=>setShowForm(true)} style={{width:"100%",marginBottom:14}}><Plus size={15}/>Añadir foto de progreso</DarkBtn>
          )}

          {photos.length===0 ? (
            <div style={{background:C.card,border:`1.5px dashed #DCD2BC`,borderRadius:16,padding:"28px 20px",textAlign:"center"}}>
              <p style={{fontWeight:600,color:C.dark,marginBottom:4}}>Aún no has añadido fotos.</p>
              <span style={{fontSize:13,color:C.muted}}>Las fotos de progreso son la mejor forma de ver tu cambio.</span>
            </div>
          ) : (
            <div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {photos.map(p=>(
                  <div key={p.id} style={{position:"relative",cursor:"pointer"}} onClick={()=>setPhotoView(p)}>
                    <img src={p.dataUrl} alt={p.note||p.date} style={{width:"100%",aspectRatio:"3/4",objectFit:"cover",borderRadius:14,display:"block"}}/>
                    <div style={{position:"absolute",bottom:0,left:0,right:0,background:"linear-gradient(transparent,rgba(58,51,42,0.7))",borderRadius:"0 0 14px 14px",padding:"20px 10px 8px"}}>
                      <div style={{fontSize:11.5,fontWeight:600,color:"white"}}>{p.date}</div>
                      {p.note && <div style={{fontSize:11,color:"rgba(255,255,255,0.8)",marginTop:1}}>{p.note}</div>}
                    </div>
                    <button onClick={e=>{e.stopPropagation();removeEntry("photos",p.id);}} style={{position:"absolute",top:8,right:8,background:"rgba(58,51,42,0.6)",border:"none",borderRadius:"50%",width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"white"}}>
                      <X size={13}/>
                    </button>
                  </div>
                ))}
              </div>

              {/* Lightbox */}
              {photoView && (
                <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",zIndex:300,padding:20}} onClick={()=>setPhotoView(null)}>
                  <img src={photoView.dataUrl} alt="" style={{maxWidth:"100%",maxHeight:"80vh",borderRadius:14,objectFit:"contain"}}/>
                  <div style={{color:"white",marginTop:12,textAlign:"center"}}>
                    <div style={{fontWeight:600}}>{photoView.date}</div>
                    {photoView.note && <div style={{fontSize:13,opacity:.7,marginTop:2}}>{photoView.note}</div>}
                  </div>
                  <button onClick={()=>setPhotoView(null)} style={{marginTop:16,background:"rgba(255,255,255,0.15)",border:"none",borderRadius:100,padding:"10px 24px",color:"white",fontWeight:600,cursor:"pointer",fontSize:14}}>
                    Cerrar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── DIAGNOSIS ── */}
      {section==="diagnosis" && (
        <DiagnosisSection profile={profile}/>
      )}
    </div>
  );
}


// ─── Tab: Recipes ─────────────────────────────────────────────────────────────

async function analyzeRecipeWithAI({ text, imageBase64, url }) {
  const contentParts = [];

  if (imageBase64) {
    contentParts.push({
      type: "image",
      source: { type: "base64", media_type: "image/jpeg", data: imageBase64 }
    });
  }

  let prompt = "";
  if (url) {
    prompt = `Analiza esta receta de Cookidoo/Thermomix o cualquier web de cocina.\nURL: ${url}\n\n`;
  } else if (text) {
    prompt = `Analiza esta receta:\n\n${text}\n\n`;
  } else if (imageBase64) {
    prompt = "Analiza la receta que aparece en esta imagen.\n\n";
  }

  prompt += `Extrae la información nutricional POR RACIÓN y devuelve SOLO un JSON con exactamente esta estructura, sin texto adicional ni backticks:
{
  "name": "nombre del plato",
  "servings": número de raciones totales,
  "kcal": calorías por ración,
  "protein": gramos de proteína por ración,
  "carbs": gramos de carbohidratos por ración,
  "fat": gramos de grasa por ración,
  "ingredients": ["ingrediente 1 con cantidad", "ingrediente 2 con cantidad"],
  "steps": ["paso 1 resumido", "paso 2 resumido"],
  "tags": ["tag1","tag2"],
  "notes": "notas sobre la receta o estimación nutricional"
}

Si no puedes calcular las macros exactas, estímalas a partir de los ingredientes.
Si es una receta Thermomix, menciona los pasos de velocidad/temperatura en steps.`;

  contentParts.push({ type: "text", text: prompt });

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: contentParts }]
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error);
  const raw = data.content?.find(b => b.type === "text")?.text || "";
  const clean = raw.replace(/```+json/g, "").replace(/```+/g, "").trim();
  const jsonMatch = clean.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON found in response");
  return JSON.parse(jsonMatch[0]);
}

function TabRecipes({ recipes, onSaveRecipes, onAddToDay }) {
  const [view,      setView]      = useState("list");    // list | add | detail
  const [addMode,   setAddMode]   = useState("text");    // text | url | photo
  const [input,     setInput]     = useState("");
  const [photoB64,  setPhotoB64]  = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [preview,   setPreview]   = useState(null);      // recipe being confirmed
  const [selected,  setSelected]  = useState(null);      // recipe detail view
  const [servings,  setServings]  = useState(1);

  const today = new Date().toISOString().split("T")[0];

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const b64 = ev.target.result.split(",")[1];
      setPhotoB64(b64);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    setLoading(true); setError(""); setPreview(null);
    try {
      const result = await analyzeRecipeWithAI({
        text:        addMode==="text"  ? input   : undefined,
        url:         addMode==="url"   ? input   : undefined,
        imageBase64: addMode==="photo" ? photoB64 : undefined,
      });
      setPreview(result);
    } catch(e) {
      setError("No he podido analizar la receta. Prueba con más detalle o en otro formato.");
    }
    setLoading(false);
  };

  const saveRecipe = () => {
    if (!preview) return;
    const recipe = { ...preview, id: Date.now().toString(), savedAt: today };
    const updated = [...(recipes||[]), recipe];
    onSaveRecipes(updated);
    setPreview(null); setInput(""); setPhotoB64(null); setView("list");
  };

  const deleteRecipe = (id) => {
    onSaveRecipes((recipes||[]).filter(r=>r.id!==id));
    if (selected?.id===id) setSelected(null);
  };

  const addToDay = (recipe, srv=1) => {
    onAddToDay({
      name:    `${recipe.name}${srv>1?` (×${srv})`:""}`,
      kcal:    Math.round(recipe.kcal * srv),
      protein: Math.round(recipe.protein * srv),
      carbs:   Math.round(recipe.carbs * srv),
      fat:     Math.round(recipe.fat * srv),
    });
  };

  const TAG_COLORS = {
    "receta":       [C.brown,    C.lightBg],
    "thermomix":    ["#6B5F9C",  "#F0EDF7"],
    "vegetariano":  ["#5C7A54",  "#EDF2EB"],
    "postre":       ["#C9A23F",  "#FEF8E7"],
  };

  // ── Detail view ──
  if (selected) {
    return (
      <div>
        <button onClick={()=>setSelected(null)} style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:C.mid,fontWeight:600,fontSize:13.5,cursor:"pointer",marginBottom:16,padding:0}}>
          ← Volver a recetas
        </button>

        <div style={{marginBottom:16}}>
          <h2 style={{fontFamily:"Georgia,serif",fontSize:22,color:C.dark,marginBottom:6}}>{selected.name}</h2>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {(selected.tags||[]).map(t=>{
              const [color,bg] = TAG_COLORS[t.toLowerCase()]||[C.mid,C.light];
              return <span key={t} style={{fontSize:11,fontWeight:600,color,background:bg,padding:"2px 8px",borderRadius:100}}>{t}</span>;
            })}
          </div>
        </div>

        {/* Macros por ración */}
        <Card style={{marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:12}}>Macros por ración</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
            {[
              {l:"Calorías", v:selected.kcal,    u:"kcal", c:C.brown},
              {l:"Proteína", v:selected.protein,  u:"g",    c:MACRO_COLORS.protein},
              {l:"Carbos",   v:selected.carbs,    u:"g",    c:MACRO_COLORS.carbs},
              {l:"Grasas",   v:selected.fat,      u:"g",    c:MACRO_COLORS.fat},
            ].map(m=>(
              <div key={m.l} style={{background:C.bg,borderRadius:10,padding:"10px 8px",textAlign:"center"}}>
                <div style={{fontSize:18,fontWeight:700,fontFamily:"Georgia,serif",color:m.c}}>{m.v}</div>
                <div style={{fontSize:10,color:C.muted,marginTop:2}}>{m.u}</div>
                <div style={{fontSize:10.5,fontWeight:600,color:C.mid}}>{m.l}</div>
              </div>
            ))}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 14px",background:C.bg,borderRadius:12}}>
            <span style={{fontSize:13,color:C.mid}}>Raciones:</span>
            <button onClick={()=>setServings(s=>Math.max(1,s-1))} style={{width:28,height:28,borderRadius:"50%",border:`1.5px solid ${C.border}`,background:C.card,fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:C.dark}}>−</button>
            <span style={{fontSize:16,fontWeight:700,color:C.dark,minWidth:24,textAlign:"center"}}>{servings}</span>
            <button onClick={()=>setServings(s=>s+1)} style={{width:28,height:28,borderRadius:"50%",border:`1.5px solid ${C.border}`,background:C.card,fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:C.dark}}>+</button>
            {servings>1 && <span style={{fontSize:12,color:C.muted,marginLeft:4}}>= {Math.round(selected.kcal*servings)} kcal total</span>}
          </div>
          <button onClick={()=>{ addToDay(selected,servings); setServings(1); }} style={{width:"100%",marginTop:12,background:C.dark,color:"white",border:"none",padding:"11px 16px",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            <Plus size={15}/> Añadir al día de hoy
          </button>
        </Card>

        {/* Ingredientes */}
        {selected.ingredients?.length>0 && (
          <Card style={{marginBottom:14}}>
            <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:10}}>Ingredientes <span style={{fontWeight:400,color:C.muted,fontSize:12}}>({selected.servings} raciones)</span></div>
            {selected.ingredients.map((ing,i)=>(
              <div key={i} style={{display:"flex",alignItems:"flex-start",gap:8,padding:"6px 0",borderBottom:i<selected.ingredients.length-1?`1px solid ${C.border}`:"none"}}>
                <span style={{width:6,height:6,borderRadius:"50%",background:C.brown,flexShrink:0,marginTop:6}}/>
                <span style={{fontSize:13.5,color:C.dark}}>{ing}</span>
              </div>
            ))}
          </Card>
        )}

        {/* Pasos */}
        {selected.steps?.length>0 && (
          <Card style={{marginBottom:14}}>
            <div style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:10}}>Preparación</div>
            {selected.steps.map((step,i)=>(
              <div key={i} style={{display:"flex",gap:12,padding:"8px 0",borderBottom:i<selected.steps.length-1?`1px solid ${C.border}`:"none"}}>
                <span style={{width:22,height:22,borderRadius:"50%",background:C.lightBg,color:C.brown,fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</span>
                <span style={{fontSize:13.5,color:C.dark,lineHeight:1.5}}>{step}</span>
              </div>
            ))}
          </Card>
        )}

        {/* Notas IA */}
        {selected.notes && (
          <div style={{padding:14,background:"#F0EDE6",borderRadius:14,fontSize:13,color:C.mid,lineHeight:1.5,marginBottom:14}}>
            <strong style={{color:C.dark,display:"block",marginBottom:3}}>Nota sobre los macros</strong>
            {selected.notes}
          </div>
        )}

        <button onClick={()=>deleteRecipe(selected.id)} style={{width:"100%",background:"none",border:`1.5px solid #DCD2BC`,borderRadius:12,padding:"11px 16px",fontSize:14,fontWeight:600,color:"#C24E3A",cursor:"pointer"}}>
          Eliminar receta
        </button>
      </div>
    );
  }

  // ── Add view ──
  if (view==="add") {
    return (
      <div>
        <button onClick={()=>{setView("list");setPreview(null);setInput("");setPhotoB64(null);setError("");}} style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:C.mid,fontWeight:600,fontSize:13.5,cursor:"pointer",marginBottom:16,padding:0}}>
          ← Volver
        </button>
        <h2 style={{fontFamily:"Georgia,serif",fontSize:20,margin:"0 0 16px",color:C.dark}}>Añadir receta</h2>

        {/* Mode selector */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:20}}>
          {[
            {v:"text",  Icon:FileText, l:"Texto"},
            {v:"url",   Icon:Link,     l:"URL"},
            {v:"photo", Icon:Camera,   l:"Foto"},
          ].map(m=>(
            <button key={m.v} onClick={()=>{setAddMode(m.v);setInput("");setPhotoB64(null);setError("");setPreview(null);}} style={{padding:"12px 8px",borderRadius:12,border:`1.5px solid ${addMode===m.v?C.brown:C.border}`,background:addMode===m.v?C.lightBg:C.card,display:"flex",flexDirection:"column",alignItems:"center",gap:6,cursor:"pointer"}}>
              <m.Icon size={18} color={addMode===m.v?C.brown:C.mid}/>
              <span style={{fontSize:12.5,fontWeight:600,color:addMode===m.v?C.brown:C.mid}}>{m.l}</span>
            </button>
          ))}
        </div>

        {/* Input area */}
        {addMode==="text" && (
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,fontWeight:600,color:C.mid,display:"block",marginBottom:6}}>
              Pega el texto de la receta (ingredientes, cantidades, pasos...)
            </label>
            <textarea value={input} onChange={e=>setInput(e.target.value)} rows={8} placeholder={"Ejemplo:\n\nCrema de verduras Thermomix\nIngredientes (4 raciones):\n- 2 zanahorias (200g)\n- 1 patata (150g)\n- 1 puerro\n- 800ml caldo de verduras\n- 1 chorrito de nata\n\nPreparación:\n1. Trocea las verduras...\n2. Añade el caldo y programa 20 min/100°C/velocidad 1..."} style={{width:"100%",border:`1.5px solid ${C.border}`,background:C.card,borderRadius:12,padding:"12px 14px",fontSize:13.5,color:C.dark,outline:"none",resize:"vertical",fontFamily:"inherit",lineHeight:1.6}}/>
          </div>
        )}

        {addMode==="url" && (
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,fontWeight:600,color:C.mid,display:"block",marginBottom:6}}>
              URL de Cookidoo u otra web de recetas
            </label>
            <input value={input} onChange={e=>setInput(e.target.value)} placeholder="https://cookidoo.es/recipes/recipe/es-ES/r123456" style={{width:"100%",border:`1.5px solid ${C.border}`,background:C.card,borderRadius:10,padding:"10px 12px",fontSize:14,color:C.dark,outline:"none"}}/>
            <p style={{fontSize:12,color:C.muted,marginTop:8,lineHeight:1.5}}>
              ⚠️ Cookidoo requiere login para ver recetas completas. Si la IA no puede acceder, copia y pega el texto directamente.
            </p>
          </div>
        )}

        {addMode==="photo" && (
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,fontWeight:600,color:C.mid,display:"block",marginBottom:6}}>
              Foto de la receta (libro, pantalla, tarjeta...)
            </label>
            <div style={{border:`1.5px dashed ${photoB64?C.brown:C.border}`,borderRadius:12,padding:"24px 16px",textAlign:"center",background:photoB64?"#FBF1E4":C.card}}>
              {photoB64 ? (
                <div>
                  <Check size={24} color={C.brown} style={{marginBottom:8}}/>
                  <div style={{fontSize:13.5,fontWeight:600,color:C.brown}}>Foto lista para analizar</div>
                  <button onClick={()=>setPhotoB64(null)} style={{fontSize:12,color:C.muted,background:"none",border:"none",cursor:"pointer",marginTop:4,textDecoration:"underline"}}>Cambiar foto</button>
                </div>
              ) : (
                <>
                  <input type="file" accept="image/*" onChange={handlePhoto} style={{display:"none"}} id="recipe-photo"/>
                  <label htmlFor="recipe-photo" style={{cursor:"pointer"}}>
                    <Camera size={28} color={C.muted} style={{marginBottom:8}}/>
                    <div style={{fontSize:14,fontWeight:600,color:C.brown}}>Seleccionar foto</div>
                    <div style={{fontSize:12,color:C.muted,marginTop:4}}>Libro de cocina, pantalla, tarjeta de receta...</div>
                  </label>
                </>
              )}
            </div>
          </div>
        )}

        {error && <div style={{marginBottom:12,padding:"10px 14px",background:"#FAEAE7",border:"1px solid #F5C6C0",borderRadius:10,fontSize:13,color:"#C24E3A"}}>{error}</div>}

        {/* Analyze button */}
        {!preview && (
          <button
            onClick={analyze}
            disabled={loading || (addMode==="text"&&!input.trim()) || (addMode==="url"&&!input.trim()) || (addMode==="photo"&&!photoB64)}
            style={{width:"100%",background:C.dark,color:"white",border:"none",padding:"13px 18px",borderRadius:12,fontSize:15,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,opacity:loading?0.7:1}}
          >
            {loading ? (
              <><span style={{display:"inline-block",animation:"spin 1s linear infinite",fontSize:16}}>⟳</span> Analizando con IA...</>
            ) : (
              <><Sparkles size={16}/> Analizar y extraer macros</>
            )}
          </button>
        )}

        {/* Preview result */}
        {preview && (
          <div>
            <div style={{padding:"12px 14px",background:"#EDF2EB",border:"1px solid #7C9070",borderRadius:12,marginBottom:14,fontSize:13,color:"#3A5C38"}}>
              <strong>✓ Receta analizada correctamente</strong>
            </div>
            <Card style={{marginBottom:14}}>
              <div style={{fontFamily:"Georgia,serif",fontSize:18,fontWeight:700,color:C.dark,marginBottom:12}}>{preview.name}</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:10}}>
                {[
                  {l:"Calorías", v:preview.kcal,    u:"kcal"},
                  {l:"Proteína", v:preview.protein,  u:"g"},
                  {l:"Carbos",   v:preview.carbs,    u:"g"},
                  {l:"Grasas",   v:preview.fat,      u:"g"},
                ].map(m=>(
                  <div key={m.l} style={{background:C.bg,borderRadius:10,padding:"8px",textAlign:"center"}}>
                    <div style={{fontSize:17,fontWeight:700,fontFamily:"Georgia,serif",color:C.brown}}>{m.v}</div>
                    <div style={{fontSize:9.5,color:C.muted}}>{m.u}</div>
                    <div style={{fontSize:10,fontWeight:600,color:C.mid}}>{m.l}</div>
                  </div>
                ))}
              </div>
              <div style={{fontSize:12.5,color:C.muted}}>Por ración · {preview.servings} raciones en total</div>
              {preview.notes && <div style={{marginTop:10,fontSize:12.5,color:C.mid,lineHeight:1.5,padding:"8px 10px",background:"#F7F2E9",borderRadius:8}}>{preview.notes}</div>}
            </Card>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <button onClick={()=>{setPreview(null);}} style={{padding:"12px",background:C.light,border:"none",borderRadius:12,fontSize:14,fontWeight:600,color:C.mid,cursor:"pointer"}}>Volver a analizar</button>
              <button onClick={saveRecipe} style={{padding:"12px",background:C.brown,color:"white",border:"none",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:7}}><Check size={15}/> Guardar receta</button>
            </div>
          </div>
        )}
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  // ── List view ──
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <h2 style={{fontFamily:"Georgia,serif",fontSize:20,margin:0,color:C.dark}}>Mis recetas</h2>
        <button onClick={()=>setView("add")} style={{display:"flex",alignItems:"center",gap:6,background:C.dark,color:"white",border:"none",padding:"9px 14px",borderRadius:100,fontSize:13,fontWeight:700,cursor:"pointer"}}>
          <Plus size={14}/> Añadir
        </button>
      </div>

      {(!recipes||recipes.length===0) ? (
        <div style={{background:C.card,border:`1.5px dashed #DCD2BC`,borderRadius:16,padding:"36px 20px",textAlign:"center"}}>
          <BookOpen size={32} color={C.muted} style={{marginBottom:12}}/>
          <p style={{fontWeight:600,color:C.dark,marginBottom:6,fontSize:15}}>Aún no tienes recetas guardadas</p>
          <p style={{fontSize:13,color:C.muted,lineHeight:1.5,marginBottom:16}}>Añade recetas de Thermomix, Cookidoo, fotos de libros o escríbelas tú. La IA extrae los macros automáticamente.</p>
          <button onClick={()=>setView("add")} style={{background:C.brown,color:"white",border:"none",padding:"11px 20px",borderRadius:100,fontSize:14,fontWeight:700,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:7}}>
            <Plus size={15}/> Añadir primera receta
          </button>
        </div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {recipes.map(r=>(
            <div key={r.id} onClick={()=>{setSelected(r);setServings(1);}} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:"14px 16px",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,fontSize:14.5,color:C.dark,marginBottom:5}}>{r.name}</div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <span style={{fontSize:11.5,fontWeight:600,color:C.brown,background:C.lightBg,padding:"2px 7px",borderRadius:100,display:"flex",alignItems:"center",gap:3}}><Flame size={11}/>{r.kcal} kcal</span>
                  <span style={{fontSize:11.5,color:"#5C7A54",background:"#EDF2EB",padding:"2px 7px",borderRadius:100}}>P {r.protein}g</span>
                  <span style={{fontSize:11.5,color:"#8A7040",background:"#F5F0E0",padding:"2px 7px",borderRadius:100}}>C {r.carbs}g</span>
                  <span style={{fontSize:11.5,color:"#8A7040",background:"#FEF8E7",padding:"2px 7px",borderRadius:100}}>G {r.fat}g</span>
                </div>
              </div>
              <ChevronRight size={16} color={C.muted} style={{flexShrink:0,marginLeft:8}}/>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Root ──────────────────────────────────────────────────────────────────────

export default function App() {
  // Single source of truth: "screen" controls what's shown
  const [screen,       setScreen]       = useState("loading"); // loading | onboarding | app
  const [profile,      setProfile]      = useState(null);
  const [mealLogs,     setMealLogs]     = useState({});
  const [exerciseLogs,  setExerciseLogs]  = useState({});
  const [evolutionData, setEvolutionData] = useState({});
  const [recipes,       setRecipes]       = useState([]);
  const [streakData,    setStreakData]    = useState({});
  const [activeTab,    setActiveTab]    = useState("dashboard");

  // Modals
  const [modal,        setModal]        = useState(null); // null | "addMeal" | "addExercise" | "suggest"
  const [mealPrefill,  setMealPrefill]  = useState(null);
  const [exPrefill,    setExPrefill]    = useState(null);
  const [forceMobile,  setForceMobile]  = useState(false);

  useEffect(()=>{
    (async () => {
      const [p, ml, el, ev, rc, sk] = await Promise.all([
        storageGet(STORAGE_KEYS.profile),
        storageGet(STORAGE_KEYS.meals),
        storageGet(STORAGE_KEYS.exercise),
        storageGet(STORAGE_KEYS.evolution),
        storageGet(STORAGE_KEYS.recipes),
        storageGet(STORAGE_KEYS.streak),
      ]);
      setMealLogs(ml || {});
      setExerciseLogs(el || {});
      setEvolutionData(ev || {});
      setRecipes(rc || []);
      setStreakData(sk || {});
      if (p && p.calories) {
        setProfile(p);
        setScreen("app");
      } else {
        setScreen("onboarding");
      }
    })();
  }, []);

  const handleOnboardingComplete = useCallback((p) => {
    setProfile(p);
    storageSet(STORAGE_KEYS.profile, p);
    setScreen("app");
  }, []);

  const key = todayKey();

  const addMeal = useCallback((m) => {
    setMealLogs(prev => {
      const updated = {...prev, [key]: [...(prev[key]||[]), m]};
      storageSet(STORAGE_KEYS.meals, updated);
      return updated;
    });
  }, [key]);

  const removeMeal = useCallback((id) => {
    setMealLogs(prev => {
      const updated = {...prev, [key]: (prev[key]||[]).filter(m=>m.id!==id)};
      storageSet(STORAGE_KEYS.meals, updated);
      return updated;
    });
  }, [key]);

  const addExercise = useCallback((w) => {
    setExerciseLogs(prev => {
      const updated = {...prev, [key]: [...(prev[key]||[]), w]};
      storageSet(STORAGE_KEYS.exercise, updated);
      return updated;
    });
  }, [key]);

  const removeExercise = useCallback((id) => {
    setExerciseLogs(prev => {
      const updated = {...prev, [key]: (prev[key]||[]).filter(w=>w.id!==id)};
      storageSet(STORAGE_KEYS.exercise, updated);
      return updated;
    });
  }, [key]);

  const saveEvolution = useCallback((data) => {
    setEvolutionData(data);
    storageSet(STORAGE_KEYS.evolution, data);
  }, []);

  const saveRecipes = useCallback((data) => {
    setRecipes(data);
    storageSet(STORAGE_KEYS.recipes, data);
  }, []);

  const saveProfile = useCallback((p) => {
    setProfile(p);
    storageSet(STORAGE_KEYS.profile, p);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await Promise.all(Object.values(STORAGE_KEYS).map(k => window.storage.delete(k)));
    } catch {}
    setProfile(null);
    setMealLogs({});
    setExerciseLogs({});
    setEvolutionData({});
    setRecipes([]);
    setStreakData({});
    setActiveTab("dashboard");
    setScreen("onboarding");
  }, []);

  const mTotals  = useMemo(()=>(mealLogs[key]||[]).reduce((a,m)=>({kcal:a.kcal+m.kcal,protein:a.protein+m.protein}),{kcal:0,protein:0}), [mealLogs,key]);
  const remaining = profile ? {calories:Math.max(0,profile.calories-mTotals.kcal), protein:Math.max(0,profile.proteinG-mTotals.protein)} : {calories:0,protein:0};

  const streak = profile ? calcStreak(streakData, mealLogs, exerciseLogs, profile) : null;

  // Persist best streak
  useEffect(() => {
    if (streak && streak.best > (streakData?.best||0)) {
      const updated = { ...streakData, best: streak.best };
      setStreakData(updated);
      storageSet(STORAGE_KEYS.streak, updated);
    }
  }, [streak?.best]);

  const openAddMeal = (prefill) => { setMealPrefill(prefill); setModal("addMeal"); };
  const openAddEx   = (prefill) => { setExPrefill(prefill);   setModal("addExercise"); };

  if (screen==="loading") return <div style={{background:C.bg,minHeight:"100vh"}}/>;
  if (screen==="onboarding") return <Onboarding onComplete={handleOnboardingComplete}/>;

  return (
    <div style={{background:C.bg,minHeight:"100vh",fontFamily:"'Inter',-apple-system,BlinkMacSystemFont,sans-serif",color:C.dark}}>
      <style>{`* { box-sizing:border-box; margin:0; padding:0; } body { background:${C.bg}; } button:active { opacity:.85; } input[type=number]::-webkit-inner-spin-button { opacity:.5; }`}</style>

      {/* ── Desktop sidebar ── */}
      <div style={{display:forceMobile?"none":"block"}} className="dk">
        <div style={{display:"flex",minHeight:"100vh"}}>
          <aside style={{width:210,background:C.card,borderRight:`1px solid #E8DFC8`,padding:"28px 14px",display:"flex",flexDirection:"column",position:"sticky",top:0,height:"100vh",overflowY:"auto"}}>
            <div style={{marginBottom:28,padding:"0 8px"}}>
              <span style={{fontSize:13,fontWeight:700,color:C.brown,letterSpacing:"0.06em"}}>NutriFit</span>
            </div>
            {TABS.map(({id,label,Icon})=>(
              <button key={id} onClick={()=>setActiveTab(id)} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 12px",borderRadius:12,border:"none",background:activeTab===id?C.lightBg:"none",color:activeTab===id?C.brown:C.mid,fontWeight:600,fontSize:14,cursor:"pointer",marginBottom:4,textAlign:"left",width:"100%"}}>
                <Icon size={18}/>{label}
              </button>
            ))}
            <div style={{flex:1}}/>
            <div style={{padding:12,background:C.bg,borderRadius:12,fontSize:12,color:C.muted,lineHeight:1.5,marginBottom:10}}>
              <strong style={{color:C.dark,display:"block",marginBottom:3}}>Meta: {profile.calories} kcal/día</strong>
              {profile.proteinG}g prot · {profile.carbsG}g carbs · {profile.fatG}g grasa
            </div>
            <div style={{display:"flex",gap:6,paddingTop:10,borderTop:`1px solid ${C.border}`}}>
              <button onClick={()=>setForceMobile(false)} style={{flex:1,padding:"7px 4px",borderRadius:9,border:`1.5px solid ${!forceMobile?C.brown:C.border}`,background:!forceMobile?C.lightBg:C.card,color:!forceMobile?C.brown:C.muted,fontSize:11,fontWeight:700,cursor:"pointer"}}>🖥 PC</button>
              <button onClick={()=>setForceMobile(true)}  style={{flex:1,padding:"7px 4px",borderRadius:9,border:`1.5px solid ${forceMobile?C.brown:C.border}`,background:forceMobile?C.lightBg:C.card,color:forceMobile?C.brown:C.muted,fontSize:11,fontWeight:700,cursor:"pointer"}}>📱 Móvil</button>
            </div>
          </aside>
          <main style={{flex:1,padding:"32px 36px 48px",overflowY:"auto",maxWidth:720}}>
            {activeTab==="dashboard" && <TabDashboard profile={profile} mealLogs={mealLogs} exerciseLogs={exerciseLogs} streak={streak} onOpenAddMeal={openAddMeal} onOpenAddExercise={openAddEx} onOpenSuggest={()=>setModal("suggest")}/>}
            {activeTab==="nutrition" && <TabNutrition profile={profile} mealLogs={mealLogs} onOpenAddMeal={openAddMeal} onRemoveMeal={removeMeal} onOpenSuggest={()=>setModal("suggest")}/>}
            {activeTab==="exercise"  && <TabExercise exerciseLogs={exerciseLogs} onOpenAddExercise={openAddEx} onRemoveExercise={removeExercise}/>}
            {activeTab==="evolution" && <TabEvolution evolutionData={evolutionData} onSaveEvolution={saveEvolution} profile={profile}/>}
            {activeTab==="recipes"   && <TabRecipes recipes={recipes} onSaveRecipes={saveRecipes} onAddToDay={m=>{openAddMeal(m);}}/>}
            {activeTab==="profile"   && <TabProfile profile={profile} onSave={saveProfile} onLogout={handleLogout}/>}
          </main>
        </div>
      </div>

      {/* ── Mobile bottom nav ── */}
      <div className="mb" style={{paddingBottom:70,display:forceMobile?"block":undefined}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 18px 0",marginBottom:4}}>
          <span style={{fontFamily:"Georgia,serif",fontSize:16,fontWeight:700,color:C.brown}}>NutriFit</span>
          <div style={{display:"flex",gap:5}}>
            <button onClick={()=>setForceMobile(false)} style={{padding:"5px 10px",borderRadius:100,border:`1.5px solid ${!forceMobile?C.brown:C.border}`,background:!forceMobile?C.lightBg:C.card,color:!forceMobile?C.brown:C.muted,fontSize:11,fontWeight:700,cursor:"pointer"}}>🖥 PC</button>
            <button onClick={()=>setForceMobile(true)}  style={{padding:"5px 10px",borderRadius:100,border:`1.5px solid ${forceMobile?C.brown:C.border}`,background:forceMobile?C.lightBg:C.card,color:forceMobile?C.brown:C.muted,fontSize:11,fontWeight:700,cursor:"pointer"}}>📱 Móvil</button>
          </div>
        </div>
        <div style={{padding:"8px 18px 8px"}}>
          {activeTab==="dashboard" && <TabDashboard profile={profile} mealLogs={mealLogs} exerciseLogs={exerciseLogs} streak={streak} onOpenAddMeal={openAddMeal} onOpenAddExercise={openAddEx} onOpenSuggest={()=>setModal("suggest")}/>}
          {activeTab==="nutrition" && <TabNutrition profile={profile} mealLogs={mealLogs} onOpenAddMeal={openAddMeal} onRemoveMeal={removeMeal} onOpenSuggest={()=>setModal("suggest")}/>}
          {activeTab==="exercise"  && <TabExercise exerciseLogs={exerciseLogs} onOpenAddExercise={openAddEx} onRemoveExercise={removeExercise}/>}
          {activeTab==="evolution" && <TabEvolution evolutionData={evolutionData} onSaveEvolution={saveEvolution} profile={profile}/>}
          {activeTab==="recipes"   && <TabRecipes recipes={recipes} onSaveRecipes={saveRecipes} onAddToDay={m=>{openAddMeal(m);}}/>}
          {activeTab==="profile"   && <TabProfile profile={profile} onSave={saveProfile} onLogout={handleLogout}/>}
        </div>
        <nav style={{position:"fixed",bottom:0,left:0,right:0,background:C.card,borderTop:`1px solid #E8DFC8`,display:"flex",zIndex:50,paddingBottom:"env(safe-area-inset-bottom)"}}>
          {TABS.map(({id,label,Icon})=>(
            <button key={id} onClick={()=>setActiveTab(id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"10px 4px 8px",border:"none",background:"none",color:activeTab===id?C.brown:C.muted,cursor:"pointer",fontSize:10.5,fontWeight:activeTab===id?700:500}}>
              <Icon size={20} strokeWidth={activeTab===id?2.5:1.8}/>{label}
            </button>
          ))}
        </nav>
      </div>

      <style>{`.dk{display:none}.mb{display:block}@media(min-width:720px){.dk{display:block}.mb{display:none}}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#DCD2BC;border-radius:100px}`}</style>

      {modal==="addMeal"     && <AddMealModal     prefill={mealPrefill} onClose={()=>setModal(null)} onAdd={addMeal}/>}
      {modal==="addExercise" && <AddExerciseModal prefill={exPrefill}   onClose={()=>setModal(null)} onAdd={addExercise}/>}
      {modal==="suggest"     && <SuggestModal     remaining={remaining} recipes={recipes} onClose={()=>setModal(null)} onPick={d=>{setModal(null);openAddMeal(d);}}/>}
    </div>
  );
}