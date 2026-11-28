"""Prețuri doar din prețurile lui + norme de deviz (28.11.2026): două liste, fără piață/bugete/materiale, preț din normă unde nu are preț, propunere pentru ofertele în lucru.
   Rulare: SEED=<cont de probă cu catalog, ref, ref2, norme, produse și ofertele bt1/bt2> python3 ui_surse.py (datele sunt private, nu stau în repo)."""
import asyncio, json, re, os
from playwright.async_api import async_playwright
URL="http://127.0.0.1:8765/scv/ofertare/"
MOCK=open("/home/claude/ofertare/plans/qa/mock-supabase.js").read()
SEED=json.load(open(os.environ.get("SEED", "/tmp/seed2.json")))
ok=0; bad=[]
def t(name, cond, info=""):
    global ok
    if cond: ok+=1
    else: bad.append(name+" → "+str(info)[:300])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, service_workers="block")
        async def sup(route): await route.fulfill(status=200, content_type="application/javascript", body=MOCK)
        await ctx.route("**/lib/vendor/supabase.js*", sup)
        await ctx.route("**/*supabase.co/**", lambda r: r.abort())
        await ctx.add_init_script("localStorage.setItem('scv-me', JSON.stringify({id:'test-user',email:'test@scv.ro'}));if(!localStorage.getItem('mock-db'))localStorage.setItem('mock-db',"+json.dumps(json.dumps(SEED))+")")
        pg = await ctx.new_page(); logs=[]; reqs=[]
        pg.on("console", lambda m: logs.append(m.type+": "+m.text)); pg.on("pageerror", lambda e: logs.append("PAGEERROR: "+str(e)))
        pg.on("request", lambda r: reqs.append(r.url))
        # 1) Prețurile mele: două liste
        await pg.goto(URL+"#/preturi"); await pg.wait_for_timeout(3500)
        chips = await pg.locator("[data-a=prf]").all_inner_texts(); print("CHIPS:", chips)
        intro = await pg.locator("main p.s").first.inner_text(); print("INTRO:", intro)
        t("trei liste", chips == ["Puse de mine · 0", "Prețurile mele · 536", "Devize · 807"], chips)
        t("intro: prețurile tale, apoi norma", "prețurile tale (536)" in intro and "norma de deviz" in intro and "piață" not in intro, intro)
        t("piata.json nu se cere", not any("piata.json" in u for u in reqs))
        lst = await pg.locator("#prl").inner_text(); grp = await pg.locator("#prl .prg").all_inner_texts(); print("GRUPE:", grp[:6])
        await pg.locator("[data-a=prf][data-f=pm]").click(); await pg.wait_for_timeout(600); lst = await pg.locator("#prl").inner_text(); grp = await pg.locator("#prl .prg").all_inner_texts()
        t("lista are prețuri și grupe", "lei" in lst and len(grp) >= 2, lst[:200]); t("fără „de verificat”/Petru Maior", "Petru Maior" not in lst, lst[:200])
        await pg.screenshot(path="/tmp/nq2/q1.png")
        await pg.fill("#prq", "pompa"); await pg.wait_for_timeout(900); sr = await pg.locator("#prl").inner_text()
        t("căutare fără piață și fără „fără preț”", "reper de piață" not in sr and "fără preț" not in sr, sr[:300])
        await pg.fill("#prq", "PPR 25 PN20"); await pg.wait_for_timeout(900); sr = await pg.locator("#prl").inner_text()
        t("produsul cu preț apare la căutare, fără material", "Teava PPR 25 PN20" in sr and "material" not in sr.lower(), sr[:300])
        await pg.fill("#prq", "necunoscut"); await pg.wait_for_timeout(900); sr = await pg.locator("#prl").inner_text()
        t("produsul fără preț și fără normă nu apare", "Dispozitiv XYZ" not in sr, sr[:200])
        await pg.fill("#prq", ""); await pg.wait_for_timeout(300)
        await pg.locator("[data-a=prf][data-f=nd]").click(); await pg.wait_for_timeout(700)
        t("lista de norme se deschide", "ore de om" in await pg.locator("#prl").inner_text())
        # 2) prețul pus singur: al lui întâi, apoi norma
        r = await pg.evaluate("""() => { const a = (den, um) => { const x = __of.auto({den, um}); return x ? [x.p, x.lv, x.lab] : null; }, T = __of.tarif(), own = (den, um) => { const x = OF.priceItem({den, um}, T); return x ? [x.p, x.lv, x.lab] : null; };
          return { pompaOwn: own('POMPA CAPSULATA CANALIZARE','buc'), pompa: a('POMPA CAPSULATA CANALIZARE','buc'), ppr: a('Teava PPR D25 PN20','m'), xyz: a('Dispozitiv XYZ necunoscut','buc'), piata: __of.piata, ver: __of.nrmVer() }; }""")
        print("AUTO:", r); t("pompă: fără preț propriu", r["pompaOwn"] is None, r); t("pompă: preț din normă (nivel 6)", r["pompa"] and r["pompa"][1] == 6 and r["pompa"][0] > 0 and r["pompa"][2] == "normă de deviz", r)
        t("PPR 25: prețul lui, nu norma", r["ppr"] and r["ppr"][1] <= 4 and "list" in r["ppr"][2], r); t("necunoscut: nimic", r["xyz"] is None, r); t("PIATA gol", r["piata"] is None, r)
        # 3) oferta „Busteni”: propunerea
        await pg.goto(URL+"#/o/bt2"); await pg.wait_for_timeout(3500)
        n = await pg.locator("#bProp").count(); btxt = (await pg.locator("#bProp").inner_text()) if n else ""; print("BANNER:", btxt.replace("\n"," | "))
        t("43 de poziții de adus la zi", "43 de poziții de adus la zi" in btxt, btxt); t("32 din surse neverificate + 11 din normă", "32 cu preț din surse neverificate" in btxt and "11 cu preț nou din norma de deviz" in btxt, btxt)
        s0 = await pg.evaluate("() => ({ sub: __of.totals().sub, priced: __of.st.items.filter(i => !i.no && i.pret > 0).length })"); print("ÎNAINTE:", s0)
        await pg.click("[data-a=propv]"); await pg.wait_for_timeout(700); dv = await pg.locator("#ovl").inner_text(); print("DIFERENȚA:", dv[:330].replace("\n"," | "))
        t("diferența: 43 și subtotalul nou", "43 de poziții primesc alt preț" in dv and "1.350.269,01" in dv, dv[:250]); t("diferența arată norma", "norma de deviz" in dv, dv[:400])
        await pg.screenshot(path="/tmp/nq2/q2.png")
        await pg.click("#ovl [data-a=propok]"); await pg.wait_for_timeout(1200)
        s1 = await pg.evaluate("() => { const I = __of.st.items; return { sub: __of.totals().sub, gone: I.filter(i => !i.no && i.pret > 0 && i.src === 'cat' && (i.lv === 5 || i.lab === 'piață' || /^bugete/.test(i.lab || '') || /Petru Maior/.test(i.lab || ''))).length, priced: I.filter(i => !i.no && i.pret > 0).length, nrm: I.filter(i => !i.no && i.lv === 6 && i.src === 'cat' && i.lab === 'normă de deviz').length, noPiata: I.filter(i => i.no && i.lab === 'piață' && i.pret > 0).length, prop: __of.prop().length, nk: __of.st.nk, ver: __of.nrmVer() }; }"); print("DUPĂ:", s1)
        t("nimic din surse neverificate", s1["gone"] == 0, s1); t("propunerea a dispărut", s1["prop"] == 0 and await pg.locator("#bProp").count() == 0, s1)
        t("31 de poziții cu preț din normă", s1["nrm"] == 31, s1); t("cu preț: 373 − 5 + 11 = 379", s1["priced"] == 379, (s0["priced"], s1["priced"]))
        t("subtotal 1.350.269,01", abs(s1["sub"] - 1350269.01) < 1, s1["sub"]); t("liniile „nu ofertez” neatinse", s1["noPiata"] == 90, s1); t("oferta ține minte normele văzute", s1["nk"] == s1["ver"] and s1["ver"].startswith("807/"), s1)
        # 4) cartonașul și fișa unei poziții cu preț din normă
        await pg.goto(URL+"#/o/bt2/c/9000"); await pg.wait_for_timeout(2500); await pg.fill("#pq", "Grunduirea"); await pg.wait_for_timeout(900)
        tags = await pg.locator(".pos .tag").all_inner_texts(); t("eticheta „din normă” pe poziție", "din normă" in tags, tags[:6])
        tg = pg.locator(".pos .tag", has_text="din normă").first
        if await tg.count():
            await tg.click(); await pg.wait_for_timeout(500); wy = await pg.locator("#ovl").inner_text(); print("FIȘA:", wy[:300].replace("\n"," | "))
            t("fișa: din norma de deviz, nu pus de tine", "din norma de deviz – socotit de aplicație" in wy and "Piața" not in wy, wy[:300]); await pg.keyboard.press("Escape")
        await pg.screenshot(path="/tmp/nq2/q3.png")
        t("niciun rând „Piață:”", await pg.locator(".pos .mk span", has_text="Piață:").count() == 0)
        # 5) oferta „din zile de om”
        await pg.goto(URL+"#/o/bt1"); await pg.wait_for_timeout(3000)
        b1 = (await pg.locator("#bProp").inner_text()) if await pg.locator("#bProp").count() else ""; print("BANNER bt1:", b1.replace("\n"," | "))
        t("bt1: 10 poziții (5 + 5)", "10 poziții de adus la zi" in b1 and "5 cu preț din surse neverificate" in b1 and "5 cu preț nou din norma de deviz" in b1, b1)
        errs=[l for l in logs if 'error' in l.lower()]; print("ERORI:", errs[:8]); t("fără erori JS", not [e for e in errs if "PAGEERROR" in e or "Uncaught" in e], errs[:5])
        await b.close()
    print(f"surse: {ok} trecute, {len(bad)} picate"); [print("  ✗", x) for x in bad]
asyncio.run(main())
