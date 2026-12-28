import os, base64, json, xml.etree.ElementTree as ET
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None
def call(path, token, body=None):
    req = Request("https://api.linksynergy.com/" + path, data=body,
                  headers={"Authorization": "Bearer " + token})
    with build_opener(NoRedirect).open(req, timeout=20) as response:
        return response.read(5000000)
cid, secret = (os.environ[k].strip() for k in ("CLIENT_ID","CLIENT_SECRET"))
if not cid or not secret:
    raise SystemExit("Missing Rakuten repository secret")
stage = "Authentication"
try:
    key = base64.b64encode((cid + ":" + secret).encode()).decode()
    token = json.loads(call("token", key, b"scope=4758073"))["access_token"]
    if not token:
        raise ValueError()
except Exception:
    raise SystemExit("Rakuten authentication failed") from None

from datetime import datetime, timezone
from urllib.parse import urlsplit, parse_qs
from html import unescape
import re
now = datetime.now(timezone.utc)
offers = {}
for market, mid in [("US", "38507"), ("Canada", "43281")]:
    page, pages, count = 1, 1, 0
    while page <= pages:
        root = ET.fromstring(call(f"coupon/1.0?mid={mid}&pagenumber={page}", token))
        total = int(root.findtext("TotalMatches"))
        pages = int(root.findtext("TotalPages") or 0)
        if root.tag != "couponfeed" or not 0 <= pages <= 100 or total < 0:
            raise SystemExit("Invalid feed")
        for link in root.findall("link"):
            count += 1
            def field(name):
                return (link.findtext(name) or "").strip()
            if field("advertiserid") != mid:
                raise SystemExit("Unexpected advertiser")
            try:
                start, end = [datetime.fromisoformat(field(k).replace("Z","+00:00")) for k in ("offerstartdate","offerenddate")]
                if not start <= now < end:
                    continue
                url = field("clickurl")
                parsed = urlsplit(url)
                if parsed.netloc not in ("click.linksynergy.com","click.linksynergy.net","click.rakutenadvertising.com") or parsed.scheme not in ("http","https") or not parse_qs(parsed.query).get("id"):
                    continue
                desc = " ".join(unescape(re.sub("<[^>]+>", "", field("offerdescription"))).split())
                if not desc:
                    continue
                code = field("couponcode")
                if code and code.lower() not in desc.lower():
                    desc += " • Code " + code
                offers[(market,desc.casefold())] = dict(market=market,desc=desc,url=parsed._replace(scheme="https").geturl(),end=end.isoformat())
            except (ValueError,TypeError):
                continue
        page += 1
    if count != total:
        raise SystemExit("Incomplete feed")
    print(market, count, "records,", sum(k[0]==market for k in offers), "eligible")
with open("rakuten.json","w") as out:
    json.dump([offers[k] for k in sorted(offers)],out,indent=2)
