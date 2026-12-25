import re
s=open('src/App.jsx').read()
a=s.index('const FIELDS');b=s.index('const EMPTY')
s=s[:a]+'''const PRODUCTS = ["Extra virgin","Virgin","Organic","Pomace","Glass","PET","Metal tin","Private label","Samples"];
const SECTIONS = [
  ["Company", [["societe","Company name *"],["nom","Contact person"],["fonction","Job title"],["pays","Country"]]],
  ["Contact details", [["email","Email","email"],["tel","Phone / WhatsApp","tel"],["salon","Trade show / congress"],["langue","Language",["English","French","Arabic"]]]],
  ["Request", [["demande","Request","area"],["produits","Products and packaging","chips"],["notes","Notes","area"]]],
];
const FIELDS = SECTIONS.flatMap(([, f]) => f);
'''+s[b:]
a=s.index('  return (\n    <main>');s=s[:a]+'''  const input = ([k, label, t]) => {
    if (t === "chips") {
      const on = form[k] ? form[k].split(", ") : [];
      return (
        <fieldset key={k} className="wide"><legend>{label}</legend>
          {PRODUCTS.map((o) => <button type="button" key={o} className="chip" aria-pressed={on.includes(o)}
            onClick={() => setForm({ ...form, [k]: (on.includes(o) ? on.filter((x) => x !== o) : [...on, o]).join(", ") })}>{o}</button>)}
        </fieldset>
      );
    }
    const p = { value: form[k], required: k === "societe", onChange: (e) => setForm({ ...form, [k]: e.target.value }) };
    return (
      <label key={k} className={t === "area" ? "wide" : ""}>{label}
        {Array.isArray(t) ? <select {...p}>{t.map((o) => <option key={o}>{o}</option>)}</select> : t === "area" ? <textarea rows="3" {...p} /> : <input type={t || "text"} {...p} />}
      </label>
    );
  };

  return (
    <>
      <header><img src={logo} alt="STHS" /><div><h1>Trade Show Contacts</h1><p>Société Tunisienne de Huile Super · El Jem, Tunisia</p></div></header>
      <main>
        <section><label>Access code<input type="password" value={code} onChange={(e) => { setCode(e.target.value); try { localStorage.setItem("code", JSON.stringify(e.target.value)); } catch {} }} onBlur={sync} /></label></section>
        {(msg || waiting > 0) && <p role="status" className="alert">{waiting > 0 && `${waiting} waiting to be sent. `}{msg}</p>}
        <form onSubmit={save}>
          {SECTIONS.map(([title, fields]) => <section key={title}><h2>{title}</h2><div className="grid">{fields.map(input)}</div></section>)}
          <button className="primary">Save contact</button>
        </form>
        <button className="secondary" onClick={excel} disabled={!list.length}>Download Excel (this device)</button>
        {list.map((c) => (
          <article key={c.id}>
            <div><strong>{c.societe}</strong><span className={c.envoye ? "ok" : "wait"}>{c.envoye ? "Sent" : "Waiting"}</span></div>
            <p>{[c.nom, c.pays, c.tel, c.email].filter(Boolean).join(" · ")}</p>
            <button type="button" className="chip" onClick={() => { setForm(c); scrollTo(0, 0); }}>Edit</button>
          </article>
        ))}
      </main>
    </>
  );
}
'''
for x,y in [('"Attention : copie sur l’appareil impossible. Gardez la page ouverte."','"Could not save a copy on this device. Keep this page open."'),('"Code d’accès incorrect."','"Wrong access code."'),('"Envoi impossible pour le moment. Le contact reste sur cet appareil."','"Could not send right now. The contact stays on this device."'),('["Date", c.date]','["Date", c.date]'),('[l, c[k]]','[l.replace(" *", ""), c[k]]'),('import * as XLSX from "xlsx";','import * as XLSX from "xlsx";\nimport logo from "./assets/logo-sths.png";')]: s=s.replace(x,y)
s=s.replace('Array.isArray(t) ? t[0] : ""','Array.isArray(t) ? t[0] : ""')
open('src/App.jsx','w').write(s)
g=open('google-script.gs').read()
g=re.sub(r'const KEYS = .*','const KEYS = ["id","date","societe","nom","fonction","pays","email","tel","salon","langue","demande","produits","notes"];',g)
g=re.sub(r'const HEAD = .*','const HEAD = ["ID","Date","Company","Contact person","Job title","Country","Email","Phone","Trade show","Language","Request","Products","Notes"];',g)
open('google-script.gs','w').write(g)
h=open('index.html').read().replace('lang="fr"','lang="en"').replace('Contacts salon','Trade Show Contacts');open('index.html','w').write(h)
