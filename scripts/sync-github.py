#!/usr/bin/env python3
"""
Gera js/github-auto.js a partir dos repositórios públicos e READMEs de @Jose-Net0,
sem uso de IA nem dependências externas.
"""

from __future__ import annotations

import base64
import datetime
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
OUTPUT_FILE = ROOT_DIR / "js" / "github-auto.js"

GITHUB_USER = os.environ.get("GITHUB_USER", "Jose-Net0").strip() or "Jose-Net0"
GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN", "").strip()

FEATURED_REPOS = {
    "projeto-biblioteca",
    "california-housing-ml",
    "sistemas",
}

PRIORITY_ORDER = [
    "projeto-biblioteca",
    "california-housing-ml",
    "sistemas",
    "java",
    "c",
    "estudos-alan-turing-notebooklm",
]

GENERIC_TITLES = {
    "contexto",
    "contexto e objetivos",
    "introdução",
    "introducao",
    "sobre",
    "overview",
    "readme",
    "sumário",
    "sumario",
    "objetivo",
    "objetivos",
    "apresentação",
    "apresentacao",
}

BADGE_HOSTS = (
    "img.shields.io",
    "shields.io",
    "badgen.net",
    "komarev.com",
    "github-readme-stats",
    "streak-stats",
    "activity-graph",
    "skillicons.dev",
    "badge.fury.io",
    "camo.githubusercontent.com",
)

TECH_KEYWORDS = [
    ("Spring Boot", r"\bspring\s*boot(?:\s*\d+(?:\.\d+)*)?\b"),
    ("Spring Data JPA", r"\bspring\s*data\s*jpa\b|\bjpa\b"),
    ("Swagger", r"\bswagger\b|\bopenapi\b"),
    ("JWT", r"\bjwt\b"),
    ("BCrypt", r"\bbcrypt\b"),
    ("MySQL", r"\bmysql\b"),
    ("Scikit-Learn", r"\bscikit-?learn\b"),
    ("Pandas", r"\bpandas\b"),
    ("NumPy", r"\bnumpy\b"),
    ("Matplotlib", r"\bmatplotlib\b"),
    ("Jupyter", r"\bjupyter(?:lab)?\b"),
    ("HTML5", r"\bhtml5?\b"),
    ("CSS3", r"\bcss3?\b"),
    ("JavaScript", r"\bjavascript\b"),
    ("GitHub Pages", r"\bgithub\s*pages\b"),
    ("Pilha (LIFO)", r"\bpilha\b|\blifo\b"),
    ("Fila (FIFO)", r"\bfila\b|\bfifo\b"),
    ("POO", r"\bpoo\b|orienta[çc][ãa]o\s+a\s+objetos|orientada\s+a\s+objetos"),
    ("NotebookLM", r"\bnotebooklm\b"),
]


def github_get_json(url: str) -> object:
    headers = {
        "User-Agent": "JoseNet0-Portfolio-Sync",
        "Accept": "application/vnd.github+json",
    }
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def check_url_alive(url: str) -> bool:
    if not url or not re.match(r"^https?://", url, re.I):
        return False
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(
                url,
                method=method,
                headers={"User-Agent": "JoseNet0-Portfolio-Sync"},
            )
            with urllib.request.urlopen(req, timeout=6) as resp:
                if 200 <= resp.status < 400:
                    return True
        except urllib.error.HTTPError as err:
            if method == "HEAD" and err.code == 405:
                continue
            return False
        except Exception:
            return False
    return False


def strip_markdown(text: str) -> str:
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    text = re.sub(r"\*([^*]+)\*", r"\1", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = text.replace("*", "")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def strip_leading_symbols(text: str) -> str:
    # Remove emojis/símbolos decorativos no início do H1 mantendo letras e números
    return re.sub(r"^[^\wÀ-ÖØ-öø-ÿ]+", "", text).strip()


def format_repo_name(name: str) -> str:
    cleaned = re.sub(r"[-_]+", " ", name).strip()
    words = cleaned.split()
    out = []
    special_names = {
        "ml": "ML",
        "ia": "IA",
        "ai": "AI",
        "api": "API",
        "c": "C",
        "poo": "POO",
        "sql": "SQL",
        "ui": "UI",
        "ux": "UX",
        "notebooklm": "NotebookLM",
    }
    for w in words:
        lw = w.lower()
        if lw in special_names:
            out.append(special_names[lw])
        else:
            out.append(w[0].upper() + w[1:])
    return " ".join(out) or name


def truncate_clean(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    cut = text[: limit - 1]
    last_space = cut.rfind(" ")
    if last_space > int(limit * 0.6):
        cut = cut[:last_space]
    return cut.rstrip(" ,.;:") + "…"


def extract_title(readme: str, repo_name: str) -> str:
    match = re.search(r"(?m)^#\s+(.+)$", readme)
    if match:
        candidate = strip_leading_symbols(strip_markdown(match.group(1)))
        if candidate and candidate.lower() not in GENERIC_TITLES:
            if len(candidate) > 68 and " — " in candidate:
                candidate = candidate.split(" — ", 1)[0].strip()
            return truncate_clean(candidate, 76)
    return format_repo_name(repo_name)


def extract_paragraphs(readme: str) -> list[str]:
    paragraphs: list[str] = []
    buffer: list[str] = []
    in_code_block = False

    def flush() -> None:
        if buffer:
            joined = strip_markdown(" ".join(buffer))
            is_lead_in = joined.endswith(":")
            is_meta_line = bool(
                re.match(r"^(vitrine|perfil|localiza[çc][ãa]o|foco|clone)\b", joined, re.I)
            )
            if len(joined) >= 35 and not is_lead_in and not is_meta_line:
                paragraphs.append(joined)
            buffer.clear()

    for raw_line in readme.splitlines():
        line = raw_line.strip()
        if line.startswith("```"):
            flush()
            in_code_block = not in_code_block
            continue
        if in_code_block:
            continue
        if (
            not line
            or line.startswith("#")
            or line.startswith("|")
            or line.startswith("![")
            or line.startswith(">")
            or re.match(r"^[-*_]{3,}$", line)
            or re.match(r"^[-*+]\s+", line)
            or re.match(r"^\d+\.\s+", line)
            or line.startswith("<")
        ):
            flush()
            continue
        buffer.append(line)

    flush()
    return paragraphs


def extract_learnings(readme: str, repo: dict, tags: list[str]) -> list[str]:
    items: list[str] = []
    in_code_block = False
    for raw_line in readme.splitlines():
        line = raw_line.strip()
        if line.startswith("```"):
            in_code_block = not in_code_block
            continue
        if in_code_block:
            continue
        m = re.match(r"^[-*+]\s+(.+)$", line)
        if not m:
            continue
        clean = strip_leading_symbols(strip_markdown(m.group(1))).rstrip(".;")
        if 24 <= len(clean) <= 150 and clean not in items:
            items.append(clean + ".")
        if len(items) == 3:
            break

    if len(items) >= 2:
        return items

    fallback = [
        f"Repositório mantido em @{GITHUB_USER} com documentação e histórico de commits no GitHub."
    ]
    if repo.get("language"):
        fallback.append(f"Implementação centrada em {repo['language']}.")
    if tags:
        fallback.append("Tecnologias identificadas no projeto: " + ", ".join(tags[:4]) + ".")
    return fallback[:3]


def resolve_asset_url(raw_src: str, download_url: str) -> str:
    cleaned = raw_src.strip().strip("<>")
    if not cleaned or cleaned.startswith(("data:", "#")):
        return ""
    if re.match(r"^https?://", cleaned, re.I):
        resolved = cleaned
    elif download_url:
        resolved = urllib.parse.urljoin(download_url, cleaned)
    else:
        return ""

    resolved = re.sub(
        r"^https?://github\.com/([^/]+)/([^/]+)/blob/(.+)$",
        r"https://raw.githubusercontent.com/\1/\2/\3",
        resolved,
        flags=re.I,
    )
    return resolved


def is_badge_url(url: str) -> bool:
    lower = url.lower()
    return any(host in lower for host in BADGE_HOSTS) or "/badge" in lower


def extract_images(readme: str, download_url: str) -> list[dict[str, str]]:
    found: list[dict[str, str]] = []
    seen: set[str] = set()

    def push(src: str, alt: str) -> None:
        resolved = resolve_asset_url(src, download_url)
        if not resolved or is_badge_url(resolved) or resolved in seen:
            return
        seen.add(resolved)
        found.append({"url": resolved, "caption": strip_markdown(alt)})

    for m in re.finditer(r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)', readme):
        push(m.group(2), m.group(1))

    for tag_m in re.finditer(r"<img\b[^>]*>", readme, flags=re.I):
        tag = tag_m.group(0)
        src_m = re.search(r'src=["\']([^"\']+)["\']', tag, flags=re.I)
        if src_m:
            alt_m = re.search(r'alt=["\']([^"\']*)["\']', tag, flags=re.I)
            push(src_m.group(1), alt_m.group(1) if alt_m else "")

    return found


def infer_category(repo: dict, readme: str) -> str:
    topics = {str(t).lower() for t in (repo.get("topics") or [])}
    lang = str(repo.get("language") or "").lower()
    text_sample = (readme[:2500] + " " + str(repo.get("description") or "")).lower()

    if (
        topics & {"ml", "ai", "ia", "dados", "data", "machine-learning"}
        or lang in {"jupyter notebook", "python"}
        or "machine learning" in text_sample
        or "inteligência artificial" in text_sample
        or "teste de turing" in text_sample
    ):
        return "Dados & IA"
    if (
        topics & {"frontend", "front-end", "web", "ui", "html", "css"}
        or lang in {"html", "css", "javascript", "typescript"}
    ):
        return "Front-end"
    if (
        topics & {"algoritmos", "algorithms", "estruturas", "cpp", "c"}
        or lang in {"c", "c++"}
        or "estruturas de dados" in text_sample
    ):
        return "Algoritmos"
    if (
        topics & {"backend", "back-end", "api", "spring", "java", "sql"}
        or lang in {"java", "c#", "go", "sql"}
        or "spring boot" in text_sample
    ):
        return "Back-end"
    return "Projetos"


def infer_shape(category: str) -> str:
    return {
        "Dados & IA": "prism",
        "Front-end": "axis",
        "Algoritmos": "orbit",
    }.get(category, "grid")


def extract_tags(repo: dict, readme: str) -> list[str]:
    tags: list[str] = []
    seen_lower: set[str] = set()

    def add_tag(value: str) -> None:
        v = value.strip()
        if not v or v.lower() in seen_lower or len(tags) >= 5:
            return
        seen_lower.add(v.lower())
        tags.append(v)

    lang = str(repo.get("language") or "").strip()
    if lang and lang.lower() != "jupyter notebook":
        if lang.lower() == "html" and re.search(r"\bhtml5\b", readme, flags=re.I):
            add_tag("HTML5")
        else:
            add_tag(lang)

    for label, pattern in TECH_KEYWORDS:
        if label == "HTML5" and "html" in seen_lower:
            continue
        if re.search(pattern, readme, flags=re.I):
            add_tag(label)

    for topic in repo.get("topics") or []:
        t = str(topic).strip()
        if t.lower() not in {"portfolio", "ocultar"}:
            add_tag(t)

    return tags or ["GitHub"]


def format_year_range(created_at: str, pushed_at: str) -> str:
    c_year = str(created_at or "")[:4]
    p_year = str(pushed_at or "")[:4]
    if c_year and p_year and c_year != p_year:
        return f"{c_year}–{p_year}"
    return p_year or c_year or str(datetime.date.today().year)


def build_projects() -> list[dict]:
    repos_url = f"https://api.github.com/users/{urllib.parse.quote(GITHUB_USER)}/repos?sort=updated&per_page=100"
    repos = github_get_json(repos_url)
    if not isinstance(repos, list):
        raise RuntimeError("Resposta inesperada da API do GitHub.")

    projects: list[dict] = []
    portfolio_repo = f"{GITHUB_USER}.github.io".lower()

    for repo in repos:
        if not isinstance(repo, dict) or not repo.get("name"):
            continue
        name = str(repo["name"])
        lower_name = name.lower()
        topics = [str(t).lower() for t in (repo.get("topics") or [])]

        if lower_name in {GITHUB_USER.lower(), portfolio_repo}:
            continue
        if "ocultar" in topics:
            continue
        if repo.get("fork") and "portfolio" not in topics:
            continue

        readme_text = ""
        download_url = ""
        try:
            readme_url = (
                f"https://api.github.com/repos/{urllib.parse.quote(GITHUB_USER)}/"
                f"{urllib.parse.quote(name)}/readme"
            )
            readme_payload = github_get_json(readme_url)
            if isinstance(readme_payload, dict) and readme_payload.get("content"):
                readme_text = base64.b64decode(readme_payload["content"]).decode(
                    "utf-8", errors="replace"
                )
                download_url = str(readme_payload.get("download_url") or "")
        except Exception:
            readme_text = ""

        title = extract_title(readme_text, name)
        paragraphs = extract_paragraphs(readme_text)
        repo_desc = strip_markdown(str(repo.get("description") or ""))

        if len(repo_desc) >= 35:
            summary = truncate_clean(repo_desc, 175)
        elif paragraphs:
            summary = truncate_clean(paragraphs[0], 175)
        else:
            lang_label = repo.get("language") or "Computação"
            summary = f"Repositório público em {lang_label} sincronizado diretamente do GitHub."

        if paragraphs:
            description = truncate_clean(" ".join(paragraphs[:2]), 430)
        else:
            description = repo_desc or summary

        category = infer_category(repo, readme_text)
        tags = extract_tags(repo, readme_text)
        learnings = extract_learnings(readme_text, repo, tags)
        images = extract_images(readme_text, download_url)

        raw_homepage = str(repo.get("homepage") or "").strip()
        demo_url = raw_homepage if check_url_alive(raw_homepage) else ""
        is_featured = (
            lower_name in FEATURED_REPOS
            or "principal" in topics
            or "destaque" in topics
        )

        projects.append(
            {
                "id": f"auto-{lower_name}",
                "repoName": name,
                "year": format_year_range(
                    str(repo.get("created_at") or ""),
                    str(repo.get("pushed_at") or repo.get("updated_at") or ""),
                ),
                "title": title,
                "category": category,
                "summary": summary,
                "description": description,
                "learnings": learnings,
                "tags": tags,
                "shape": infer_shape(category),
                "image": "",
                "images": images,
                "repoUrl": str(repo.get("html_url") or ""),
                "demoUrl": demo_url,
                "stars": int(repo.get("stargazers_count") or 0),
                "featured": is_featured,
                "isReadmeAuto": True,
                "pushedAt": str(repo.get("pushed_at") or repo.get("updated_at") or ""),
            }
        )

    def sort_key(item: dict) -> tuple:
        key_name = str(item.get("repoName") or "").lower()
        is_feat = 0 if item.get("featured") else 1
        if key_name in PRIORITY_ORDER:
            return (is_feat, 0, PRIORITY_ORDER.index(key_name), 0, "")
        return (is_feat, 1, 999, -int(item.get("stars") or 0), key_name)

    projects.sort(key=sort_key)
    return projects


def main() -> None:
    projects = build_projects()
    meta = {
        "username": GITHUB_USER,
        "generatedAt": datetime.datetime.now(datetime.timezone.utc).strftime(
            "%Y-%m-%dT%H:%M:%SZ"
        ),
        "count": len(projects),
    }

    content = (
        "/**\n"
        " * ============================================================================\n"
        " * DADOS GERADOS AUTOMATICAMENTE A PARTIR DOS READMEs DO GITHUB (SEM IA)\n"
        " * ============================================================================\n"
        " * Gerado por: scripts/sync-github.py\n"
        " * ============================================================================\n"
        " */\n\n"
        f"window.GITHUB_AUTO_META = {json.dumps(meta, ensure_ascii=False, indent=2)};\n\n"
        f"window.GITHUB_AUTO_PROJECTS = {json.dumps(projects, ensure_ascii=False, indent=2)};\n"
    )

    OUTPUT_FILE.write_text(content, encoding="utf-8")
    print(f"Gerado {OUTPUT_FILE} com {len(projects)} projetos.")


if __name__ == "__main__":
    main()
