"""Télécharge la couverture des albums Google Photos listés dans galerie.html.

Lancé automatiquement par GitHub (.github/workflows/couvertures.yml).
Seuls les albums sans image sont traités. Pour rafraîchir une couverture,
supprimer son fichier dans galerie/couvertures/ puis relancer le workflow.
"""
import pathlib
import re
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
GALLERY = ROOT / "galerie" / "galerie.html"
COVERS = ROOT / "galerie" / "couvertures"


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()


def album_links(html):
    html = re.sub(r"<!--.*?-->", "", html, flags=re.S)  # ignore les lignes commentées
    found = re.findall(r'href="(https://photos\.app\.goo\.gl/([A-Za-z0-9_-]+))"', html)
    return dict((code, url) for url, code in found)


def main():
    COVERS.mkdir(exist_ok=True)
    added, failed = 0, []
    for code, url in album_links(GALLERY.read_text(encoding="utf-8")).items():
        target = COVERS / f"{code}.jpg"
        if target.exists():
            continue
        try:
            page = download(url).decode("utf-8", errors="replace")
            image_url = re.search(r'<meta property="og:image" content="([^"]+)"', page).group(1)
            image = download(re.sub(r"=[^=/]*$", "", image_url) + "=w160-h160-p-k")
            if not image.startswith((b"\xff\xd8", b"\x89PNG")):
                raise ValueError("la réponse n'est pas une image")
            target.write_bytes(image)
            added += 1
        except Exception as error:  # un album en échec ne bloque pas les autres
            failed.append(f"{url} : {error}")
        time.sleep(0.5)
    print(f"{added} couverture(s) ajoutée(s), {len(failed)} échec(s)")
    for line in failed:
        print(line)


if __name__ == "__main__":
    main()
