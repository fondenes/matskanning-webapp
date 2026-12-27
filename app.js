// Nøkkelen varene lagres under i nettleseren
const LAGRINGSNOKKEL = "matskanning-varer";
 
const skjema = document.getElementById("vare-skjema");
const navnFelt = document.getElementById("navn");
const datoFelt = document.getElementById("dato");
const vareliste = document.getElementById("vareliste");
const tomListe = document.getElementById("tom-liste");
const vareMal = document.getElementById("vare-mal");
 
// Hver vare er et objekt: { navn: "Melk", dato: "2026-12-31" }
let varer = hentVarer();
 
 
// ---------- Lagring ----------
 
function hentVarer() {
  try {
    return JSON.parse(localStorage.getItem(LAGRINGSNOKKEL)) ?? [];
  } catch (feil) {
    console.error("Kunne ikke lese lagrede varer:", feil);
    return [];
  }
}
 
function lagreVarer() {
  try {
    localStorage.setItem(LAGRINGSNOKKEL, JSON.stringify(varer));
  } catch (feil) {
    console.error("Kunne ikke lagre varene:", feil);
    alert("Varene kunne ikke lagres i nettleseren.");
  }
}
 
function leggTilVare(navn, dato) {
  varer.push({ navn, dato });
  lagreVarer();
  visVarer();
}
 
function fjernVare(vare) {
  varer = varer.filter((v) => v !== vare);
  lagreVarer();
  visVarer();
}
 
 
// ---------- Datoer ----------
 
function dagerIgjen(dato) {
  const [aar, maaned, dag] = dato.split("-").map(Number);
  const naa = new Date();
 
  // Date.UTC gjør at alle døgn er 24 timer, også når klokka stilles.
  // Måneder telles fra 0 i JavaScript, derfor maaned - 1.
  const utlop = Date.UTC(aar, maaned - 1, dag);
  const iDag = Date.UTC(naa.getFullYear(), naa.getMonth(), naa.getDate());
 
  return (utlop - iDag) / (1000 * 60 * 60 * 24);
}
 
function dagerTekst(dager) {
  if (dager < 0) return "Utgått";
  if (dager === 0) return "I dag";
  if (dager === 1) return "1 dag";
  return `${dager} dager`;
}
 
function statusKlasse(dager) {
  if (dager < 0) return "utgatt";
  if (dager === 0) return "i-dag";
  if (dager < 3) return "snart";
  return "ok";
}
 
function formaterDato(dato) {
  const [aar, maaned, dag] = dato.split("-");
  return `${dag}.${maaned}.${aar}`;
}
 
 
// ---------- Visning ----------
 
function visVarer() {
  // Datoer på formen åååå-mm-dd kan sorteres som vanlig tekst
  varer.sort((a, b) => a.dato.localeCompare(b.dato));
 
  vareliste.replaceChildren();
  for (const vare of varer) {
    vareliste.append(lagVareElement(vare));
  }
 
  tomListe.hidden = varer.length > 0;
}
 
function lagVareElement(vare) {
  const element = vareMal.content.cloneNode(true).querySelector(".vare");
  const dager = dagerIgjen(vare.dato);
 
  element.classList.add(statusKlasse(dager));
  element.querySelector(".vare-dager").textContent = dagerTekst(dager);
  element.querySelector(".vare-navn").textContent = vare.navn;
 
  const datoElement = element.querySelector(".vare-dato");
  datoElement.textContent = formaterDato(vare.dato);
  datoElement.dateTime = vare.dato;
 
  const fjernKnapp = element.querySelector(".fjern-knapp");
  fjernKnapp.setAttribute("aria-label", `Fjern ${vare.navn}`);
  fjernKnapp.addEventListener("click", () => fjernVare(vare));
 
  return element;
}
 
 
// ---------- Hendelser ----------
 
skjema.addEventListener("submit", (hendelse) => {
  hendelse.preventDefault(); // Ellers laster nettleseren siden på nytt
 
  const navn = navnFelt.value.trim();
  if (navn === "") return;
 
  leggTilVare(navn, datoFelt.value);
  skjema.reset();
  navnFelt.focus();
});
 
// Oppdater antall dager når brukeren kommer tilbake til appen, f.eks. neste dag
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) visVarer();
});
 
visVarer();
 