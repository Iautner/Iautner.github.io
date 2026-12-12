"""Export the portable links directory from a root Jekyll build."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory


def export(build, destination):
    if destination.exists():
        raise SystemExit("Choose a new directory for the links export.")
    preview = build / "links-card"
    if not (preview / "index.html").is_file():
        raise SystemExit("Build the Jekyll site first and pass its output directory.")
    marker = '<meta name="robots" content="noindex, follow">'

    # Publish only these files. A beta build would reference the wrong asset root.
    with TemporaryDirectory(dir=destination.parent) as temporary:
        output = Path(temporary) / "site"
        (output / "privacy").mkdir(parents=True)
        (output / "assets/img").mkdir(parents=True)
        for path in ("index.html", "privacy/index.html"):
            html = (preview / path).read_text(encoding="utf-8")
            if marker not in html or 'href="/favicon-32x32.png"' not in html:
                raise SystemExit("Expected a root Jekyll build with a noindex links preview.")
            (output / path).write_text(html.replace(marker, ""), encoding="utf-8")
        for path in ("socials.svg", "Bootstrap-Icons-LICENSE.txt"):
            copyfile(preview / path, output / path)
        for path in ("assets/img/avatar.jpg", "favicon-32x32.png"):
            copyfile(build / path, output / path)
        output.rename(destination)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("build", type=Path)
    parser.add_argument("destination", type=Path)
    options = parser.parse_args()
    export(options.build, options.destination)
