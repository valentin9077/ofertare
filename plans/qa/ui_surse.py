import asyncio, json, re
from playwright.async_api import async_playwright
URL="http://127.0.0.1:8765/scv/ofertare/"
MOCK=open("/home/claude/ofertare/plans/qa/mock-supabase.js").read()
import os
SEED=json.load(open(os.environ.get("SEED", "/tmp/seed2.json")))   # cont de probă cu catalogul, ofertele vechi și două oferte Bușteni (date private, nu stau în repo)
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
        # 1) Prețurile mele
        await pg.goto(URL+"#/preturi"); await pg.wait_for_timeout(3500)
        chips = await pg.locator("[data-a=prf]").all_inner_texts(); print("CHIPS:", chips)
        intro = await pg.locator("main p.s").first.inner_text(); print("INTRO:", intro)
        t("fără Piață", not any("Piață" in c for c in chips), chips); t("fără Materiale", not any("Materiale" in c for c in chips), chips)
        t("catalog 245", any(re.match(r"Catalogul meu · 245$", c) for c in chips), chips)
        t("oferte vechi 291", any(re.match(r"Din oferte vechi · 291$", c) for c in chips), chips)
        t("norme 807", any(re.match(r"Norme de deviz · 807$", c) for c in chips), chips)
        t("intro fără piață/bugete", "piață" not in intro and "bugete" not in intro and "verificate" in intro, intro)
        t("piata.json nu se cere", not any("piata.json" in u for u in reqs), [u for u in reqs if "piata" in u])
        await pg.locator("[data-a=prf][data-f=r]").click(); await pg.wait_for_timeout(700)
        lst = await pg.locator("#prl").inner_text(); t("nimic „Petru Maior” în oferte vechi", "Petru Maior" not in lst and "de verificat" not in lst, lst[:200])
        await pg.fill("#prq", "pompa"); await pg.wait_for_timeout(800); sr = await pg.locator("#prl").inner_text()
        t("căutare fără „reper de piață”", "reper de piață" not in sr and "Petru Maior" not in sr, sr[:300])
        await pg.fill("#prq", ""); await pg.wait_for_timeout(300)
        await pg.locator("[data-a=prf][data-f=d]").click(); await pg.wait_for_timeout(700)
        pr = await pg.locator("main").inner_text(); t("produse fără preț de material", "material" not in pr.lower().replace("fără materiale","") and "Teava PPR 25" in pr, pr[-400:])
        await pg.screenshot(path="/tmp/nq2/p1.png")
        await pg.locator("[data-a=pprd]").first.click(); await pg.wait_for_timeout(500); sh = await pg.locator("#ovl").inner_text()
        t("fișa produsului fără material", "Material" not in sh, sh[:300]); await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        # 2) tariful: o lucrare care avea preț doar de pe piață nu mai primește preț
        r = await pg.evaluate("""() => { const T = __of.tarif(); const pr = (den, um) => { const x = OF.priceItem({den, um}, T); return x ? [x.p, x.lv, x.lab] : null; };
          return { pompa: pr('POMPA CAPSULATA CANALIZARE','buc'), dedur: pr('STATIE DE DEDURIZARE','buc'), ppr: pr('Teava PPR D25 PN20','m'), piata: __of.piata, mkt: (() => { try { return __of.mkt().pts ? __of.mkt().pts.length : 'n/a'; } catch (e) { return 'err ' + e.message; } })() }; }""")
        print("TARIF:", r); t("pompă fără preț", r["pompa"] is None, r); t("dedurizare fără preț", r["dedur"] is None, r); t("PPR 25 are preț din lista lui", r["ppr"] and r["ppr"][0] > 0 and "list" in r["ppr"][2], r); t("PIATA gol", r["piata"] is None, r)
        # 3) oferta „Busteni”: propunerea țintită
        await pg.goto(URL+"#/o/bt2"); await pg.wait_for_timeout(3500)
        n = await pg.locator("#bProp").count(); t("apare propunerea", n == 1, n)
        btxt = (await pg.locator("#bProp").inner_text()) if n else ""; print("BANNER:", btxt.replace("\n"," | "))
        t("32 de poziții din surse neverificate", "32 de poziții au preț din surse neverificate" in btxt, btxt)
        s0 = await pg.evaluate("() => ({ sub: __of.totals().sub, gone: __of.st.items.filter(i => !i.no && i.pret > 0 && i.src === 'cat' && (i.lab === 'piață' || /^bugete/.test(i.lab || ''))).length, priced: __of.st.items.filter(i => !i.no && i.pret > 0).length })"); print("ÎNAINTE:", s0)
        await pg.click("[data-a=propv]"); await pg.wait_for_timeout(700); dv = await pg.locator("#ovl").inner_text(); print("DIFERENȚA:", dv[:420].replace("\n"," | "))
        t("diferența arată 32", "32 de poziții primesc alt preț" in dv, dv[:200]); t("diferența arată „fără preț”", "→ fără preț" in dv, dv[:300])
        await pg.screenshot(path="/tmp/nq2/p2.png")
        await pg.click("#ovl [data-a=propok]"); await pg.wait_for_timeout(1200)
        s1 = await pg.evaluate("() => ({ sub: __of.totals().sub, gone: __of.st.items.filter(i => !i.no && i.pret > 0 && i.src === 'cat' && (i.lv >= 5 || i.lab === 'piață' || /^bugete/.test(i.lab || '') || /Petru Maior/.test(i.lab || ''))).length, priced: __of.st.items.filter(i => !i.no && i.pret > 0).length, noPiata: __of.st.items.filter(i => i.no && i.lab === 'piață' && i.pret > 0).length, prop: __of.prop().length })"); print("DUPĂ:", s1)
        t("nu mai e nimic din surse neverificate", s1["gone"] == 0, s1); t("propunerea a dispărut", s1["prop"] == 0 and await pg.locator("#bProp").count() == 0, s1)
        t("25 de poziții au rămas fără preț", s0["priced"] - s1["priced"] == 25, (s0["priced"], s1["priced"])); t("subtotal scade cu ~20.538", abs((s0["sub"] - s1["sub"]) - 20538) < 2, (s0["sub"], s1["sub"]))
        t("liniile „nu ofertez” nu s-au atins", s1["noPiata"] == 90, s1)
        await pg.screenshot(path="/tmp/nq2/p3.png")
        # 4) fișa „De ce acest preț?” fără rubrica Piața
        await pg.goto(URL+"#/o/bt2/c/9000"); await pg.wait_for_timeout(2500)
        tg = pg.locator(".pos .tag[data-a=why]").first
        if await tg.count():
            await tg.click(); await pg.wait_for_timeout(500); wy = await pg.locator("#ovl").inner_text(); t("fișa fără „Piața”", "Piața" not in wy and "reper de piață" not in wy, wy[:300]); await pg.keyboard.press("Escape")
        mkl = await pg.locator(".pos .mk span", has_text="Piață:").count(); t("niciun rând „Piață:” pe poziții", mkl == 0, mkl)
        # 5) oferta „din zile de om”
        await pg.goto(URL+"#/o/bt1"); await pg.wait_for_timeout(3000)
        b1 = (await pg.locator("#bProp").inner_text()) if await pg.locator("#bProp").count() else ""; print("BANNER bt1:", b1.replace("\n"," | "))
        t("bt1: 5 poziții", "5 poziții au preț din surse neverificate" in b1, b1)
        errs=[l for l in logs if 'error' in l.lower()]; print("ERORI:", errs[:8]); t("fără erori JS", not [e for e in errs if "PAGEERROR" in e or "Uncaught" in e], errs[:5])
        await b.close()
    print(f"surse: {ok} trecute, {len(bad)} picate"); [print("  ✗", x) for x in bad]
asyncio.run(main())
