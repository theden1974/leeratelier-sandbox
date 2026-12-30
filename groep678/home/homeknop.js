/* De Home-knop in de oefeningen en in de tuin is de avatar zelf, in een ring van glas in zijn eigen kleur (eigenaar, 28-12 16:22). Eén regel voor elk scherm: linksboven, en tikken brengt je naar Home.
   De brug (brug.js) laadt dit in de app. De knop van de app blijft de knop, met zijn eigen werking; alleen zijn inhoud wordt de avatar. Er is één avatar: hij verhuist mee als de app een nieuw scherm tekent, dus hij knippert niet. */
import { AVATARS } from "./schijf.js";
const KNOP = ".pl-backhome, .pl-wereldknop button", ik = document.createElement("av-schijf"), stijl = document.createElement("style");
ik.className = "thuis"; ik.setAttribute("aria-hidden", "true");
stijl.textContent = `
.thuisknop.thuisknop.thuisknop{--plek:var(--pl-plek,70px);display:block!important;position:relative;flex:none;width:var(--plek)!important;min-width:0;height:var(--plek)!important;min-height:0;margin:8px 8px 0 0!important;padding:0!important;border:0!important;border-radius:50%!important;background:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;font-size:0!important;color:transparent!important;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:scale .3s cubic-bezier(.3,1.5,.5,1)!important}
.thuisknop > :not(.thuis){display:none!important}
.thuisknop:active{scale:.94}
.thuisknop:focus-visible{outline:3px solid var(--licht);outline-offset:3px}
.thuis{position:absolute;inset:0;display:block;pointer-events:none}
.thuis::before{content:"";position:absolute;inset:9%;border-radius:50%;background:linear-gradient(color-mix(in srgb,var(--licht) 62%,var(--kom)),color-mix(in srgb,var(--licht) 18%,var(--kom)))}
.thuis i{position:absolute;inset:0;border-radius:50%;background:linear-gradient(160deg,color-mix(in srgb,var(--licht) 88%,transparent),color-mix(in srgb,color-mix(in srgb,var(--licht) 45%,var(--kom)) 78%,transparent) 55%,color-mix(in srgb,var(--licht) 80%,transparent));-webkit-backdrop-filter:blur(5px) brightness(1.2);backdrop-filter:blur(5px) brightness(1.2);-webkit-mask:radial-gradient(closest-side,transparent 79%,#000 81%);mask:radial-gradient(closest-side,transparent 79%,#000 81%)}
.thuis i::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side,#fff 80%,transparent 86%,transparent 93%,#fff 99%);opacity:.55}
.thuis canvas{position:absolute;pointer-events:none}
.onderweg .thuis{visibility:hidden} /* de avatar is nog onderweg van of naar Home (gang.js) */
.gang .thuisknop.thuisknop canvas{animation:none!important}
/* los van de ondergrond, zonder schaduw (eigenaar, 28-12 22:19 en 29-12): de avatar staat iets vóór zijn ring. Ring en avatar komen elk in hun eigen maat op, en bij aanraken komt alleen hij naar voren */
.thuis canvas{transform-origin:50% 86%;scale:1.07;transition:scale .45s cubic-bezier(.3,1.5,.5,1),translate .45s cubic-bezier(.3,1.5,.5,1)}
.thuis i,.thuis::before{transition:scale .45s cubic-bezier(.2,.7,.2,1)}
.thuisknop:active canvas,.thuisknop:focus-visible canvas{scale:1.15;translate:0 -2px}
.thuisknop:active :is(i),.thuisknop:active .thuis::before{scale:.95}
@media (hover:hover){.thuisknop:hover canvas{scale:1.15;translate:0 -2px}.thuisknop:hover i,.thuisknop:hover .thuis::before{scale:.95}}
@media (prefers-reduced-motion:no-preference){.thuisknop canvas{animation:naar-voren .7s .12s cubic-bezier(.3,1.4,.5,1) backwards}}
@media (prefers-reduced-motion:reduce){.thuis canvas,.thuis i,.thuis::before{transition:none}}
@keyframes naar-voren{from{scale:.94;translate:0 4px}}
/* de avatar staat los in het beeld: geen vlak achter de kop van het scherm */
.pl-app .pl-top.pl-top:has(.thuisknop){background:none!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding-block:0!important}
.pl-top:has(.thuisknop)::before,.pl-top:has(.thuisknop) > .tf-lens{display:none!important}
.pl-wereldknop:has(.thuisknop){inset:0 auto auto 0!important;padding:max(8px,env(safe-area-inset-top)) 16px!important}`;
document.head.append(stijl);
const wie = () => { try { return JSON.parse(PL.ls.get("profiel")).avatar; } catch (e) { return ""; } };
const zet = () => {
  const k = [...document.querySelectorAll(KNOP)].find(e => e.checkVisibility()), w = wie(); if (!k || !AVATARS[w]) return;
  if (ik.parentNode === k && ik.getAttribute("wie") === w) return;
  k.classList.add("thuisknop"); k.setAttribute("aria-label", "Home"); k.title = "Home"; ik.setAttribute("wie", w); k.append(ik); k.style.setProperty("--licht", AVATARS[w].licht);
};
new MutationObserver(zet).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
addEventListener("pointerover", e => { if (e.pointerType === "mouse" && ik.parentNode?.contains(e.target)) ik.leef(); });
zet();
