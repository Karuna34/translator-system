interface StatItem   { label: string; value: string; change: string; icon: string; color: string; glow: string; bar: string; }

export function ProfilePage({ STATS }: { STATS: StatItem[] }): React.JSX.Element {
  return (
    <div className="db-content page-enter">
      <div className="db-welcome" style={{flexDirection:"column",alignItems:"flex-start",gap:16}}>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <div style={{width:64,height:64,borderRadius:"50%",background:"linear-gradient(135deg,#8b5cf6,#06b6d4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,fontWeight:700,color:"white"}}>KA</div>
          <div>
            <div style={{fontSize:20,fontWeight:700,color:"#f0edf8"}}>Karuna</div>
            <div style={{fontSize:12,color:"rgba(255,255,255,0.4)",marginTop:4}}>karuna@example.com</div>
            <div style={{fontSize:11,color:"#a78bfa",marginTop:4,fontWeight:600}}>Pro Member · Since 2024</div>
          </div>
        </div>
      </div>
      <div className="db-stats">
        {STATS.map((s,i)=>(
          <div className="db-stat" key={i}>
            <div className="db-stat-glow" style={{background:s.glow}}/>
            <div className="db-stat-icon" style={{background:`${s.color}20`}}>{s.icon}</div>
            <div className="db-stat-label">{s.label}</div>
            <div className="db-stat-value">{s.value}</div>
            <div className="db-stat-change">{s.change}</div>
            <div className="db-stat-bar" style={{background:s.bar}}/>
          </div>
        ))}
      </div>
      <div className="db-panel" style={{borderRadius:16}}>
        <div className="db-panel-head"><div className="db-panel-title">Preferences</div></div>
        {[{label:"Default Language",val:"Nepali → English"},{label:"Translation Tone",val:"Formal"},{label:"Auto-speak",val:"Off"},{label:"Theme",val:"Dark"}].map((item,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 20px",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
            <span style={{fontSize:13,color:"rgba(255,255,255,0.55)"}}>{item.label}</span>
            <span style={{fontSize:12,color:"#a78bfa",fontWeight:600}}>{item.val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
