"""Collect public feeds into the static site. Python 3.10+, standard library only."""
import concurrent.futures
import datetime as dt
import difflib
import email.utils
import json
import os
from pathlib import Path
import re
from html.parser import HTMLParser
from urllib.error import HTTPError
from urllib.parse import parse_qs, parse_qsl, urlencode, urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
TARGET = ROOT / "site/data.json"
UA = "AIBriefing/1.0"
KST = dt.timezone(dt.timedelta(hours=9))
GALLERY = "https://gall.dcinside.com/mgallery/board/lists/?id=thesingularity&exception_mode=recommend"
TRACKING = {"fbclid", "gclid", "ref", "source", "mc_cid", "mc_eid"}
VISUAL = r"Sora|Veo|Imagen|Kling|Runway|Seedance|Hailuo|Luma|Pika|Higgsfield|Midjourney|FLUX|Firefly|Ideogram|Leonardo\s*AI|Freepik|Krea|Recraft|ElevenLabs|Topaz|ComfyUI|Nano Banana|나노바나나|나노 바나나|미드저니|클링|파이어플라이|영상 생성|이미지 생성|image generation|video generation"
DESIGN = r"Adobe|After Effects|Premiere(?: Pro)?|Photoshop|Illustrator|DaVinci Resolve|Blender|Figma|CapCut|Firefly|어도비|애프터 이펙트|프리미어[ 프로]*|포토샵|일러스트레이터|다빈치 리졸브|블렌더|피그마|캡컷"
GENERAL = r"(?<![A-Za-z])AI(?![A-Za-z])|인공지능|생성형|챗GPT|ChatGPT|OpenAI|오픈AI|Gemini|제미나이|Claude|클로드|Anthropic|앤트로픽|DeepMind|대형언어모델|기반모델|\bLLMs?\b|artificial intelligence|language model|machine learning|neural network|생성 모델|"+VISUAL+"|"+DESIGN
NEWS = [
    ("aitimes","AI타임스","https://www.aitimes.com/rss/allArticle.xml","news_all"),
    ("ainews","인공지능신문","https://www.aitimes.kr/rss/allArticle.xml","news_all"),
    ("techm","테크M","https://www.techm.kr/rss/allArticle.xml","news"),
    ("zdnet","ZDNet Korea","https://feeds.feedburner.com/zdkorea","news"),
    ("etnews","전자신문","https://rss.etnews.com/Section901.xml","news"),
    ("bloter","블로터","https://cdn.bloter.net/rss/gns_allArticle.xml","news"),
    ("tc","TechCrunch","https://techcrunch.com/category/artificial-intelligence/feed/","news_all"),
    ("verge","The Verge","https://www.theverge.com/rss/ai-artificial-intelligence/index.xml","news_all"),
    ("ars","Ars Technica","https://arstechnica.com/ai/feed/","news_all"),
    ("venture","VentureBeat","https://venturebeat.com/category/ai/feed/","news_all"),
    ("decoder","The Decoder","https://the-decoder.com/feed/","news_all"),
]
UPDATES = [
    ("openai","OpenAI","https://openai.com/news/rss.xml","updates"),
    ("google","Google AI","https://blog.google/technology/ai/rss/","updates"),
    ("deepmind","Google DeepMind","https://deepmind.google/blog/rss.xml","updates"),
    ("microsoft","Microsoft","https://blogs.microsoft.com/feed/","updates_ai"),
    ("nvidia","NVIDIA","https://blogs.nvidia.com/feed/","updates_ai"),
    ("adobe-ae","Adobe · After Effects","https://helpx.adobe.com/after-effects/desktop/what-s-new/release-notes-after-effects.html","adobe_notes"),
    ("adobe-ps","Adobe · Photoshop","https://helpx.adobe.com/photoshop/desktop/whats-new.html","adobe_notes"),
    ("adobe-pr","Adobe · Premiere","https://helpx.adobe.com/premiere/desktop/whats-new/release-notes.html","adobe_notes"),
    ("hf","Hugging Face","https://huggingface.co/blog/feed.xml","updates_community"),
    ("blender","Blender","https://code.blender.org/feed/","design"),
    ("comfy","GitHub · ComfyUI","https://github.com/comfyanonymous/ComfyUI/releases.atom","community_visual"),
    ("diffusers","GitHub · Diffusers","https://github.com/huggingface/diffusers/releases.atom","community_visual"),
    ("hn","Hacker News","https://hn.algolia.com/api/v1/search?tags=front_page%2Cstory&query=AI&hitsPerPage=35","hn"),
]
CHANNELS = [
    ("yt-openai","OpenAI","UCXZCJLdBC09xxGZ6gcdrc6A"),
    ("yt-blender","Blender","UCSMOQeBJ2RAnuFungnQOxLg"),
    ("yt-runway","Runway","UCUBqu_z5uP0AZhYtuyFZB3g"),
    ("yt-gemini","Google Gemini","UCNW6J6bFBIAmvbrnE0rCPnA"),
    ("yt-google","Google","UCK8sQmJBp8GCxrOtXWBpyEA"),
    ("yt-adobe","Adobe Creative Cloud","UCL0iAkpqV5YaIVG7xkDtS4Q"),
]
# Public channel IDs are reviewed here. A missing or blocked feed stays visible in source status.
SOURCES = NEWS + UPDATES + [(key,name,"https://www.youtube.com/feeds/videos.xml?channel_id="+channel,"youtube")
                           for key,name,channel in CHANNELS] + [
    ("dc","디시인사이드 · 특이점이 온다",GALLERY,"dc"),
]
MANUAL = [
    {"id":"ddaily","name":"디지털데일리","url":"https://www.ddaily.co.kr/","state":"manual",
     "detail":"확인한 주소에서 RSS 문서를 받지 못했습니다. 원문 사이트 바로가기"},
    {"id":"reddit","name":"Reddit · r/StableDiffusion","url":"https://www.reddit.com/r/StableDiffusion/","state":"manual",
     "detail":"공개 RSS 주소가 HTTP 404를 반환합니다. 커뮤니티 바로가기"},
    {"id":"instagram","name":"Instagram","url":"https://www.instagram.com/","state":"manual",
     "detail":"일반 계정의 공개 글을 일괄 수집할 수 있는 승인된 연결을 구성하지 않았습니다. 계정·게시물·Reels 링크를 등록할 수 있습니다."},
    {"id":"anthropic","name":"Anthropic","url":"https://www.anthropic.com/news","state":"waiting","detail":"공식 공개 피드 미연결. 언론 기사 키워드로 추적합니다."},
    {"id":"meta","name":"Meta AI","url":"https://ai.meta.com/blog/","state":"waiting","detail":"공식 공개 피드 미연결. 언론 기사 키워드로 추적합니다."},
    {"id":"producthunt","name":"Product Hunt","url":"https://www.producthunt.com/","state":"waiting","detail":"인증이 필요한 API는 연결하지 않았습니다."},
]
BENEFITS = [
    {"title":"Adobe Firefly 무료 생성","source":"Adobe","url":"https://helpx.adobe.com/creative-cloud/apps/generative-ai/generative-credits-faq.html",
     "conditions":"무료 계정에서 일부 모델에 한해 일일 무료 생성 제공 · 세부 대상과 사용 한도는 공식 FAQ에서 확인",
     "categories":["benefits"],"label":"공식 이용 조건","reviewUntil":"2027-01-10T00:00:00+09:00"},
]
# Manual checks expire unless an operator records a fresh check. Offer expiry, if any, is separate.



def canonical(value):
    parts = urlsplit(value or "")
    if parts.scheme not in {"http","https"} or not parts.hostname:
        return ""
    query = [(key,val) for key,val in parse_qsl(parts.query,keep_blank_values=True)
             if not key.startswith("utm_") and key not in TRACKING]
    return urlunsplit((parts.scheme.lower(),parts.netloc.lower(),parts.path or "/",urlencode(query),""))


def stamp(value):
    if not value:
        return None
    try:
        date = dt.datetime.fromisoformat(value.strip().replace("Z","+00:00"))
    except ValueError:
        try:
            date = email.utils.parsedate_to_datetime(value)
        except (TypeError,ValueError):
            return None
    if not date.tzinfo:
        date = date.replace(tzinfo=KST)
    return date.astimezone(dt.timezone.utc).isoformat(timespec="seconds")


def request(url, validators=None):
    headers = {"User-Agent":UA,"Accept":"application/rss+xml, application/atom+xml, application/json, text/html, */*;q=0.7"}
    for name,value in (validators or {}).items():
        if name in {"If-None-Match","If-Modified-Since"} and value:
            headers[name] = value
    try:
        with urlopen(Request(url,headers=headers),timeout=12) as response:
            data = response.read(5_000_001)
            if len(data) > 5_000_000:
                raise ValueError("응답 크기 한도 초과")
            return data, response.headers
    except HTTPError as error:
        if error.code == 304:
            return None, error.headers
        raise


def allowed(url):
    base = "{0.scheme}://{0.netloc}".format(urlsplit(url))
    data,_ = request(base+"/robots.txt")
    robots = RobotFileParser()
    robots.parse(data.decode("utf-8",errors="replace").splitlines())
    if not robots.can_fetch(UA,url):
        raise ValueError("robots.txt에서 이 경로의 자동 수집을 제한합니다.")


def classify(title, description, kind):
    words = title+" "+description[:1200]
    def hits(pattern, target):
        return bool(re.search(r"(?<![a-z])(?:"+pattern+r")(?![a-z])",target,re.I))
    relevant = bool(re.search(GENERAL,words,re.I))
    if kind in {"news","updates_ai","design_ai"} and not relevant:
        return []
    if kind == "youtube":
        return ["youtube"]
    categories = []
    if kind.startswith("news"):
        categories.append("news")
    if kind.startswith("updates"):
        categories.append("updates")
    if "community" in kind:
        categories.append("community")
    if "visual" in kind or hits(VISUAL,title) or (kind.startswith("updates") and hits(VISUAL,description[:240])):
        categories.append("visual")
    if kind.startswith("design") or hits(DESIGN,title):
        categories.append("design")
    return categories


def xml_entries(data, name, kind):
    root = ET.fromstring(data)
    def first(element, *tags):
        for tag in tags:
            node = element.find("{*}"+tag)
            if node is not None:
                return "".join(node.itertext()).strip()
        return ""
    entries = root.findall(".//{*}item") or root.findall(".//{*}entry")
    if not entries:
        raise ValueError("RSS/Atom 게시물 목록을 확인할 수 없습니다.")
    items = []
    for entry in entries[:60]:
        title = first(entry,"title")
        if not title:
            continue
        link = next((node.attrib.get("href") or node.text for node in entry.findall("{*}link")
                     if node.attrib.get("rel","alternate")=="alternate" and (node.attrib.get("href") or node.text)), "")
        url = canonical(link.strip())
        if not url:
            continue
        description = re.sub(r"<[^>]+>"," ",first(entry,"description","summary","content"))
        categories = classify(title,description,kind)
        if not categories:
            continue
        item = {"title":title,"source":name,"url":url,"categories":categories}
        date = stamp(first(entry,"pubDate","published","date","updated"))
        if date:
            item["date"] = date
            if re.fullmatch(r"\d{4}-\d{2}-\d{2}",first(entry,"pubDate","published","date","updated")):
                item["dateOnly"] = True
        thumb = entry.find(".//{*}thumbnail")
        content = entry.find("{http://search.yahoo.com/mrss/}content")
        enclosure = entry.find("{*}enclosure")
        for image in (thumb,content,enclosure):
            if image is not None and (image is thumb or image.attrib.get("medium")=="image" or image.attrib.get("type","").startswith("image/")):
                if canonical(image.attrib.get("url")):
                    item["image"] = image.attrib["url"]
                    break
        stats = entry.find(".//{*}statistics")
        if stats is not None and stats.attrib.get("views","").isdigit():
            item["views"] = int(stats.attrib["views"])
        duration = first(entry,"duration")
        if duration:
            item["duration"] = duration
        item["keywords"] = sorted(set(match.group(0) for match in re.finditer(GENERAL,description[:1200],re.I)))[:24]
        items.append(item)
    return items


class GalleryTable(HTMLParser):
    """Read gallery rows by semantic CSS classes, ignoring authors and announcements."""
    def __init__(self):
        super().__init__()
        self.rows = []
        self.row = None
        self.cell = None
        self.in_link = False
        self.in_comments = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        css = attrs.get("class","").split()
        if tag=="tr" and "ub-content" in css and attrs.get("data-no","").isdigit():
            self.row = {"id":attrs["data-no"],"type":attrs.get("data-type","")}
        if self.row is None:
            return
        if tag=="td":
            self.cell = next((key for key in ("gall_tit","gall_subject","gall_date","gall_count","gall_recommend") if key in css),None)
            if self.cell:
                self.row[self.cell] = attrs.get("title","") if self.cell=="gall_date" else ""
                if self.cell=="gall_date":
                    self.row["date_title"] = bool(attrs.get("title"))
        if self.cell=="gall_tit" and tag=="a":
            href = attrs.get("href","")
            query = parse_qs(urlsplit(href).query)
            self.in_link = ("/board/view/" in href and query.get("no")==[self.row["id"]])
            if self.in_link:
                self.row["url"] = href
        if self.cell=="gall_tit" and tag=="span" and "reply_num" in css:
            self.in_comments = True

    def handle_data(self, data):
        if not self.cell or not self.row:
            return
        if self.cell=="gall_tit":
            if self.in_comments:
                self.row["comments"] = self.row.get("comments","")+data
            elif self.in_link:
                self.row[self.cell] += data
        elif self.cell!="gall_date" or not self.row.get("date_title"):
            self.row[self.cell] += data

    def handle_endtag(self, tag):
        if tag=="span":
            self.in_comments = False
        elif tag=="a":
            self.in_link = False
        elif tag=="td":
            self.cell = None
        elif tag=="tr" and self.row is not None:
            self.rows.append(self.row)
            self.row = None


def integer(value):
    digits = re.sub(r"[,\[\]\s]","",value or "")
    return int(digits) if digits.isdecimal() else None


def gallery_items(url):
    allowed(url)
    items = []
    for page in range(1,4):
        data,_ = request(url+"&page="+str(page))
        table = GalleryTable()
        table.feed(data.decode("utf-8",errors="replace"))
        if not table.rows:
            raise ValueError("개념글 목록을 읽을 수 없습니다. 접근 제한 또는 페이지 변경을 확인하세요.")
        dates = []
        for row in table.rows:
            title = row.get("gall_tit","").strip()
            date = stamp(row.get("gall_date","").strip())
            if not title or not date or "url" not in row or row["type"] in {"icon_notice","icon_ad"}:
                continue
            dates.append(date)
            permalink = "https://gall.dcinside.com/mgallery/board/view/?id=thesingularity&no="+row["id"]
            item = {"title":title,"url":permalink,"date":date,"source":"디시인사이드","categories":["dc"],
                    "label":row.get("gall_subject","").strip()}
            for key,raw in (("recommendations","gall_recommend"),("views","gall_count"),("comments","comments")):
                value = integer(row.get(raw))
                if value is not None:
                    item[key] = value
            if "comments" not in row:
                item["comments"] = 0
            items.append(item)
        if not dates:
            raise ValueError("개념글 게시 날짜를 검증할 수 없습니다.")
        if dt.datetime.fromisoformat(min(dates)) < dt.datetime.now(dt.timezone.utc)-dt.timedelta(days=3):
            break
    return items


class ReleaseNotes(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sections = []
        self.heading = None
        self.modified = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in {"h1","h2","h3","h4"}:
            self.heading = ""
        if tag=="meta" and attrs.get("property") in {"article:modified_time","og:updated_time"}:
            self.modified = stamp(attrs.get("content"))

    def handle_data(self, data):
        if self.heading is not None:
            self.heading += data

    def handle_endtag(self, tag):
        if tag in {"h1","h2","h3","h4"} and self.heading is not None:
            self.sections.append(" ".join(self.heading.split()))
            self.heading = None


def adobe_notes(data, name, url):
    page = ReleaseNotes()
    page.feed(data.decode("utf-8",errors="replace"))
    name = name.split(" · ",1)[-1]
    release = next((title for title in page.sections if re.search(r"\b20\d{2}\b",title) and
                    re.search(r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b",title,re.I)),None)
    heading = next((title for title in page.sections if re.search(r"what.s new|release notes",title,re.I)),None)
    if not release and not heading:
        raise ValueError("Adobe 공식 릴리스 제목을 확인할 수 없습니다.")
    item = {"title":name+" · "+(release or heading),"source":"Adobe","url":url,"categories":["design"],
            "label":"공식 릴리스 노트"}
    if page.modified:
        item["date"] = page.modified
        item["dateOnly"] = True
        item["label"] += " · 문서 갱신일"
    return [item]


def hacker_news(data):
    results = json.loads(data)
    if not isinstance(results.get("hits"),list):
        raise ValueError("Hacker News 응답 형식을 읽을 수 없습니다.")
    return [{"title":hit["title"],"url":"https://news.ycombinator.com/item?id="+str(hit["objectID"]),
             "source":"Hacker News","date":stamp(hit.get("created_at")),"categories":["community"],
             "score":hit.get("points"),"comments":hit.get("num_comments")}
            for hit in results["hits"] if hit.get("title") and re.search(GENERAL,hit["title"],re.I)]


def collect_source(source, old, now):
    key,name,url,kind = source
    state = {"id":key,"name":name,"url":url,"state":"ok","lastSuccess":now.isoformat()}
    previous_items = old.get("items",[])
    old_state = old.get("meta",{})
    try:
        if old_state.get("retryAfter") and dt.datetime.fromisoformat(old_state["retryAfter"]) > now:
            return old
        if kind=="dc":
            items = gallery_items(url)
        else:
            if kind=="adobe_notes":
                allowed(url)
            data,headers = request(url,old.get("validators"))
            values = old.get("validators",{}) if data is None else {
                "If-None-Match":headers.get("ETag"),"If-Modified-Since":headers.get("Last-Modified")}
            if data is None:
                items = previous_items
            elif kind=="hn":
                items = hacker_news(data)
            elif kind=="adobe_notes":
                items = adobe_notes(data,name,url)
            else:
                items = xml_entries(data,name,kind)
            return {"meta":state,"items":items,"validators":values}
        return {"meta":state,"items":items}
    except Exception as error:
        details = str(error) if isinstance(error,ValueError) else type(error).__name__
        if isinstance(error,HTTPError):
            details = "HTTP "+str(error.code)
            if error.code==429:
                state["retryAfter"] = (now+dt.timedelta(hours=4)).isoformat()
        state.update(state="error",detail=details[:150],lastSuccess=old_state.get("lastSuccess"))
        return {**old,"meta":state,"items":previous_items}


def title_key(title):
    return " ".join(re.findall(r"[\w]+",title.casefold().replace("_"," ")))


def named_topic(title):
    pattern = r"(nano\s*banana|나노\s*바나나|sora|veo|kling|midjourney|seedance|imagen|gpt|gemini|claude|firefly)[ -]*(\d+(?:\.\d+)*)"
    match = re.search(pattern,title,re.I)
    if not match:
        return None
    name = re.sub(r"\s","",match.group(1).casefold()).replace("나노바나나","nanobanana")
    return name,match.group(2)


def related_news(items):
    candidates = [item for item in items if "news" in item["categories"] and item.get("date")]
    groups = []
    for item in candidates[:280]:
        title = title_key(item["title"])
        topic = named_topic(item["title"])
        if len(title.split())<4:
            continue
        for group in groups:
            representative = group[0]
            other = title_key(representative["title"])
            terms = set(title.split()) & set(other.split())
            age = abs((dt.datetime.fromisoformat(stamp(item["date"]))-dt.datetime.fromisoformat(stamp(representative["date"]))).total_seconds())
            if (age <= 72*3600 and ((topic and topic == named_topic(representative["title"])) or
                    (len(terms)>=3 and difflib.SequenceMatcher(None,title,other,autojunk=False).ratio()>=0.60))
                    and all(link["source"]!=item["source"] for link in group)):
                group.append(item)
                break
        else:
            groups.append([item])
    return [{**group[0],"url":group[0]["url"]+"#ai-briefing-focus","categories":["focus"],"related":group}
            for group in groups if len(group)>1][:35]


def merge_items(items):
    urls = {}
    titles = {}
    for item in items:
        key = item["url"]
        dedup = (item["source"],title_key(item["title"]))
        previous = urls.get(key) or titles.get(dedup)
        if previous is not None:
            previous["categories"] = list(dict.fromkeys(previous["categories"]+item["categories"]))
        else:
            urls[key] = dict(item)
            titles[dedup] = urls[key]
    return list(urls.values())


def save_json(path, data):
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    os.replace(temporary,path)


def main():
    now = dt.datetime.now(dt.timezone.utc)
    try:
        previous = json.loads(TARGET.read_text(encoding="utf-8-sig"))
    except FileNotFoundError:
        previous = {}
    cache = previous.get("cache",{})
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        jobs = [pool.submit(collect_source,source,cache.get(source[0],{}),now) for source in SOURCES]
        feeds = dict(zip((source[0] for source in SOURCES),(job.result() for job in jobs)))
    merged = [item for result in feeds.values() for item in result["items"]]
    seeds = previous.get("seed",[])
    # Keep verified starting articles only until their source returns successfully.
    merged.extend(item for item in seeds if feeds.get(item.get("seedSource"),{}).get("meta",{}).get("state")!="ok")
    merged = merge_items(sorted(merged,key=lambda item:item.get("date") or "",reverse=True))
    statuses = [result["meta"] for result in feeds.values()]
    successes = [status["lastSuccess"] for status in statuses if status.get("lastSuccess")]
    benefits = [item for item in BENEFITS if now.isoformat() <= stamp(item["reviewUntil"])]
    save_json(TARGET,{"intervalMinutes":60,"attemptedAt":now.isoformat(),
        "lastSuccess":max(successes) if successes else previous.get("lastSuccess"),
        "items":merged+related_news(merged)+benefits,"sources":statuses+MANUAL,"cache":feeds,"seed":seeds})
    for source in statuses:
        print(source["id"],source["state"],source.get("detail",""),len(feeds[source["id"]]["items"]))


if __name__=="__main__":
    main()
