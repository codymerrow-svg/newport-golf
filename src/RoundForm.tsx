import type { ScorecardModel } from "./scorecard";

const groups = ["Eagle or better", "Birdie", "Par", "Bogey", "Double or worse"];
const colors = ["#ffdb85", "#85f4b6", "#f3f8f5", "#ffbc91", "#ffa8a8"];
const bucket = (d: number) => Math.min(4, Math.max(0, d + 2));
const sign = (d: number) => d === 0 ? "E" : d > 0 ? "+" + d : String(d);

export function scoring(model: ScorecardModel) {
  const played = [...model.holes].sort((a,b) => (a.playedOrder ?? 0) - (b.playedOrder ?? 0)).flatMap(h => h.score === null || h.toPar === null ? [] : [{ n:h.n, delta:h.toPar }]);
  const counts = groups.map(() => 0);
  for (const h of played) counts[bucket(h.delta)]++;
  const recent = played.slice(-3);
  const net = recent.reduce((sum, h) => sum + h.delta, 0);
  const title = recent.length === 1 ? "Last hole" : "Last " + recent.length + " holes";
  const form = net < 0 ? "Under par" : net > 0 ? "Over par" : "Even par";
  return { counts, recent, title, result: form + " (" + sign(net) + ")", net };
}

export function RoundForm({model}: {model: ScorecardModel}) {
  const {counts,recent,title,result,net} = scoring(model);
  if (!recent.length) return null;
  return <section aria-label="Scoring breakdown" style={{background:"#092e29",color:"#fff",padding:12,borderRadius:14,marginBlock:12}}>
    <strong>Scoring breakdown</strong>
    <div style={{display:"grid",gap:6,marginBlock:10}}>
      {groups.map((name,i) => <div key={name} style={{display:"grid",alignItems:"center",gridTemplateColumns:"minmax(0, 8rem) 1fr 2ch",gap:8,fontSize:14,color:colors[i]}}>
        <span>{name}</span>
        <span aria-hidden="true" style={{background:"#ffffff1c",height:6,borderRadius:6}}>
          <span style={{display:"block",background:colors[i],width:100*counts[i]/model.played+"%",height:"100%",borderRadius:6}} />
        </span>
        <b style={{textAlign:"right"}}>{counts[i]}</b>
      </div>)}
    </div>
    <div style={{borderTop:"1px solid #ffffff35",paddingTop:10,display:"flex",flexWrap:"wrap",justifyContent:"space-between",gap:4}}>
      <strong>{title}</strong><b style={{color:colors[bucket(net)]}}>{result}</b>
    </div>
    <div style={{display:"flex",gap:6,marginTop:8}}>
      {recent.map(h => <span key={h.n} style={{flex:1,textAlign:"center",padding:"7px 0",background:"#ffffff0d",borderRadius:8,fontSize:13}}>
        Hole {h.n}<b style={{display:"block",fontSize:18,color:colors[bucket(h.delta)]}}>{sign(h.delta)}</b>
      </span>)}
    </div>
  </section>;
}
