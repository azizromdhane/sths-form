import { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";
import logo from "./assets/logo-sths.png";

const URL_SHEET = (import.meta.env.VITE_SHEET_URL || "").trim();
const PRODUCTS = ["Extra virgin","Virgin","Organic","Pomace","Glass","PET","Metal tin","Private label","Samples"];
const SECTIONS = [
  ["Company", [["societe","Company name *"],["nom","Contact person"],["fonction","Job title"],["pays","Country"]]],
  ["Contact details", [["email","Email","email"],["tel","Phone / WhatsApp","tel"],["salon","Trade show / congress"],["langue","Language",["English","French","Arabic"]]]],
  ["Request", [["demande","Request","area"],["produits","Products and packaging","chips"],["notes","Notes","area"]]],
];
const FIELDS = SECTIONS.flatMap(([, f]) => f);
const EMPTY = Object.fromEntries(FIELDS.map(([k, , t]) => [k, Array.isArray(t) ? t[0] : ""]));
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export default function App() {
  const [list, setList] = useState(() => read("contacts", []));
  const [form, setForm] = useState(EMPTY);
  const [code, setCode] = useState(() => read("code", ""));
  const [msg, setMsg] = useState("");
  const ref = useRef(list), busy = useRef(false), codeRef = useRef(code);
  codeRef.current = code;

  const store = (next) => {
    ref.current = next; setList(next);
    try { localStorage.setItem("contacts", JSON.stringify(next)); }
    catch { setMsg("Could not save a copy on this device. Keep this page open."); }
  };

  async function sync() {
    if (busy.current) return;
    const pending = ref.current.filter((x) => !x.envoye);
    if (!pending.length) return;
    if (!URL_SHEET) return setMsg("The .env URL is not loaded.");
    if (!codeRef.current) return setMsg("Enter your access code.");
    busy.current = true;
    setMsg("Sending…");
    try {
      for (const c of pending) {
        const res = await fetch(URL_SHEET, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ code: codeRef.current.trim(), contact: c }),
          signal: AbortSignal.timeout(30000),
        });
        const text = await res.text();
        let out;
        try { out = JSON.parse(text); }
        catch { throw new Error(`Google returned an error page (${res.status}). Check Apps Script executions.`); }
        if (!out.ok) throw new Error(out.error);
        store(ref.current.map((x) => (x === c ? { ...c, envoye: true } : x)));
      }
      setMsg("");
    } catch (e) {
      setMsg(e.message === "code" ? "Wrong access code." : "Error: " + e.message);
    } finally {
      busy.current = false;
    }
  }

  useEffect(() => {
    sync();
    addEventListener("online", sync);
    const t = setInterval(sync, 20000);
    return () => { removeEventListener("online", sync); clearInterval(t); };
  }, []);

  function save(e) {
    e.preventDefault();
    const c = { ...form, id: form.id || crypto.randomUUID(), date: form.date || new Date().toISOString().slice(0, 10), envoye: false };
    store([c, ...ref.current.filter((x) => x.id !== c.id)]);
    setForm({ ...EMPTY, salon: c.salon });
    sync();
  }

  function excel() {
    const rows = ref.current.map((c) => Object.fromEntries([["Date", c.date], ...FIELDS.map(([k, l]) => [l.replace(" *", ""), c[k]])]));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = Array(FIELDS.length + 1).fill({ wch: 24 });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Contacts");
    XLSX.writeFile(wb, "STHS-contacts-salon.xlsx");
  }

  function changeCode(e) {
    setCode(e.target.value);
    try { localStorage.setItem("code", JSON.stringify(e.target.value)); } catch {}
  }

  const waiting = list.filter((c) => !c.envoye).length;

  const input = ([k, label, t]) => {
    if (t === "chips") {
      const on = form[k] ? form[k].split(", ") : [];
      return (
        <fieldset key={k} className="wide">
          <legend>{label}</legend>
          {PRODUCTS.map((o) => (
            <button type="button" key={o} className="chip" aria-pressed={on.includes(o)}
              onClick={() => setForm({ ...form, [k]: (on.includes(o) ? on.filter((x) => x !== o) : [...on, o]).join(", ") })}>
              {o}
            </button>
          ))}
        </fieldset>
      );
    }
    const p = { value: form[k] || "", required: k === "societe", onChange: (e) => setForm({ ...form, [k]: e.target.value }) };
    return (
      <label key={k} className={t === "area" ? "wide" : ""}>
        {label}
        {Array.isArray(t)
          ? <select {...p}>{t.map((o) => <option key={o}>{o}</option>)}</select>
          : t === "area" ? <textarea rows="3" {...p} /> : <input type={t || "text"} {...p} />}
      </label>
    );
  };

  return (
    <>
      <header>
        <img src={logo} alt="STHS" />
        <div>
          <h1>Trade Show Contacts</h1>
          <p>Société Tunisienne de Huile Super · El Jem, Tunisia</p>
        </div>
      </header>
      <main>
        <section>
          <label>Access code<input type="password" value={code} onChange={changeCode} onBlur={sync} /></label>
        </section>
        {waiting > 0 && (
          <div role="status" className="alert">
            {waiting} waiting to be sent. {msg}
            <button type="button" className="chip" onClick={sync}>Send now</button>
          </div>
        )}
        <form onSubmit={save}>
          {SECTIONS.map(([title, fields]) => (
            <section key={title}>
              <h2>{title}</h2>
              <div className="grid">{fields.map(input)}</div>
            </section>
          ))}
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