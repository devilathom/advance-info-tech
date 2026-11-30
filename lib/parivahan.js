const BASE = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Accept-Encoding": "gzip, deflate",
  "Connection": "keep-alive"
};

const HP = "https://vahan.parivahan.gov.in/vahanservice/vahan/ui/statevalidation/homepage.xhtml?statecd=Mzc2MzM2MzAzNjY0MzIzODM3NjIzNjY0MzY2MjM3NDQ0Yw==";
const HB = "https://vahan.parivahan.gov.in/vahanservice/vahan/ui/statevalidation/homepage.xhtml";
const LI = "https://vahan.parivahan.gov.in/vahanservice/vahan/ui/usermgmt/login.xhtml";
const FR = "https://vahan.parivahan.gov.in/vahanservice/vahan/ui/balanceservice/form_reschedule_fitness.xhtml";

const sl = ms => new Promise(r => setTimeout(r, ms));
const VS_UPDATE = /<update id="j_id1:javax\.faces\.ViewState:0"><!\[CDATA\[(.*?)\]\]><\/update>/;
const VS_INPUT = /<input[^>]*name="javax\.faces\.ViewState"[^>]*value="([^"]+)"/i;

export async function fetchMobileParivahan(vehicle, last5) {
  const jar = {};

  async function req(url, opts = {}) {
    const hdrs = { ...BASE, ...opts.headers };
    const ck = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
    if (ck) hdrs.Cookie = ck;

    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), 30000);
    try {
      const res = await fetch(url, { ...opts, headers: hdrs, signal: ctrl.signal });
      // getSetCookie() handles Expires=... dates correctly
      const cookies = res.headers.getSetCookie?.() ?? [res.headers.get("set-cookie") || ""];
      for (const c of cookies) {
        const m = c.match(/^([^=]+)=([^;]+)/);
        if (m) jar[m[1].trim()] = m[2];
      }
      return res;
    } finally {
      clearTimeout(id);
    }
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let r = await req(HP); await sl(500);
      let t = await r.text();
      let vs = t.match(VS_INPUT)?.[1];
      if (!vs) continue;

      const cid = t.match(/<div[^>]*id="(j_idt\d+)"[^>]*class="[^"]*ui-chkbox/i)?.[1] || "j_idt193";

      const AH = {
        "Accept": "application/xml, text/xml, */*; q=0.01",
        "Content-Type": "application/x-www-form-urlencoded",
        "Faces-Request": "partial/ajax",
        "X-Requested-With": "XMLHttpRequest",
        "Origin": "https://vahan.parivahan.gov.in",
        "Referer": HP
      };

      r = await req(HB, { method: "POST", headers: AH, body: new URLSearchParams({
        "javax.faces.partial.ajax": "true", "javax.faces.source": "fit_c_office_to",
        "javax.faces.partial.execute": "fit_c_office_to", "javax.faces.behavior.event": "change",
        "javax.faces.partial.event": "change", "homepageformid": "homepageformid",
        "fit_c_office_to_input": "1", "javax.faces.ViewState": vs
      })}); await sl(500);
      t = await r.text();
      vs = t.match(VS_UPDATE)?.[1] || vs;

      r = await req(HB, { method: "POST", headers: AH, body: new URLSearchParams({
        "javax.faces.partial.ajax": "true", "javax.faces.source": cid,
        "javax.faces.partial.execute": cid, "javax.faces.partial.render": "proccedHomeButtonId",
        "javax.faces.behavior.event": "change", "homepageformid": "homepageformid",
        [`${cid}_input`]: "on", "javax.faces.ViewState": vs
      })}); await sl(500);
      t = await r.text();
      vs = t.match(VS_UPDATE)?.[1] || vs;

      r = await req(HB, { method: "POST", headers: AH, body: new URLSearchParams({
        "javax.faces.partial.ajax": "true", "javax.faces.source": "proccedHomeButtonId",
        "javax.faces.partial.execute": "@all", "proccedHomeButtonId": "proccedHomeButtonId",
        "homepageformid": "homepageformid", [`${cid}_input`]: "on", "javax.faces.ViewState": vs
      })}); await sl(500);
      t = await r.text();
      vs = t.match(VS_UPDATE)?.[1] || vs;

      const dlg = t.match(/id="(j_idt\d+)"[^>]*class="[^"]*ui-button/i)?.[1] || "j_idt536";
      r = await req(HB, { method: "POST", headers: AH, body: new URLSearchParams({
        "javax.faces.partial.ajax": "true", "javax.faces.source": dlg,
        "javax.faces.partial.execute": "@all", [dlg]: dlg, "homepageformid": "homepageformid",
        [`${cid}_input`]: "on", "javax.faces.ViewState": vs
      })}); await sl(500);
      t = await r.text();
      vs = t.match(VS_UPDATE)?.[1] || vs;

      r = await req(LI + "?faces-redirect=true", { headers: { Referer: HP } }); await sl(1000);
      t = await r.text();
      vs = t.match(VS_INPUT)?.[1];
      if (!vs) continue;

      const fit = t.match(/id="(j_idt\d+)"[^>]*name="\1"[^>]*type="submit"/i)?.[1] || "j_idt506";
      await req(LI, { method: "POST", headers: {
        ...BASE, "Content-Type": "application/x-www-form-urlencoded",
        "Origin": "https://vahan.parivahan.gov.in", "Referer": LI + "?faces-redirect=true"
      }, body: new URLSearchParams({
        loginForm: "loginForm", [fit]: fit, "javax.faces.ViewState": vs,
        fitbalcTest: "fitbalcTest", pur_cd: "86"
      })}); await sl(1000);

      r = await req(FR, { headers: { Referer: LI + "?faces-redirect=true" } }); await sl(1000);
      t = await r.text();
      vs = t.match(VS_INPUT)?.[1];
      if (!vs) continue;

      r = await req(FR, { method: "POST", headers: { ...AH, Referer: FR }, body: new URLSearchParams({
        "javax.faces.partial.ajax": "true", "javax.faces.source": "balanceFeesFine:validate_dtls",
        "javax.faces.partial.execute": "@all", "javax.faces.partial.render": "balanceFeesFine:auth_panel",
        "balanceFeesFine:validate_dtls": "balanceFeesFine:validate_dtls", "balanceFeesFine": "balanceFeesFine",
        "balanceFeesFine:tf_reg_no": vehicle, "balanceFeesFine:tf_chasis_no": last5,
        "javax.faces.ViewState": vs
      })});
      t = await r.text();

      for (const p of [
        /id="balanceFeesFine:tf_mobile"[^>]*value="(\d{10})"/,
        /value="(\d{10})"[^>]*id="balanceFeesFine:tf_mobile"/,
        /balanceFeesFine:tf_mobile[^>]*value="(\d{10})"/
      ]) {
        const m = t.match(p);
        if (m && /^[6-9]/.test(m[1])) return m[1];
      }
      const nums = t.match(/\b[6-9]\d{9}\b/g);
      if (nums) return nums[0];
    } catch {
      // retry on next attempt
    }
    if (attempt === 0) await sl(3000);
  }
  return null;
}
