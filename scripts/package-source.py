"""Create a clean source archive without runtime data, dependencies or secrets."""
from pathlib import Path
import argparse
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DEFAULT = ROOT.parent / "Aryadeep Biswas" / "02_Source_Code.zip"
EXCLUDED_DIRS = {"node_modules", ".git", "dist", "dist-server", "data", "tmp", "output", "test-results", "playwright-report", "coverage", ".cache", ".vite", "__pycache__", "staging"}
EXCLUDED_SUFFIXES = {".sqlite", ".db", ".zip", ".mp4", ".webm", ".log", ".pyc", ".pem", ".key", ".p12", ".pfx"}

def allowed(path):
    rel = path.relative_to(ROOT)
    if any(part in EXCLUDED_DIRS for part in rel.parts):
        return False
    if path.name.startswith(".env") and path.name != ".env.example":
        return False
    if path.suffix.lower() in EXCLUDED_SUFFIXES or ".sqlite-" in path.name or ".db-" in path.name:
        return False
    if path.name in {"storageState.json", "cookies.json", ".DS_Store"}:
        return False
    return True

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=DEFAULT)
    args = parser.parse_args()
    target = args.output.resolve()
    if target == ROOT or ROOT in target.parents:
        raise ValueError("Submission archive must be outside the source tree")
    required = ["package.json", "package-lock.json", "README.md", ".env.example", "Dockerfile", "LICENSE"]
    for name in required:
        if not (ROOT / name).is_file():
            raise FileNotFoundError(name)
    files = sorted(p for p in ROOT.rglob("*") if p.is_file() and allowed(p))
    target.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            archive.write(path, "waycrew/" + path.relative_to(ROOT).as_posix())
    with zipfile.ZipFile(target) as archive:
        corrupt = archive.testzip()
        if corrupt:
            raise RuntimeError(f"Corrupt archive entry: {corrupt}")
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    manifest = {"archive": target.name, "sha256": digest, "files": len(files), "bytes": target.stat().st_size, "excluded": sorted(EXCLUDED_DIRS | EXCLUDED_SUFFIXES)}
    (target.parent / "06_Optional").mkdir(exist_ok=True)
    (target.parent / "06_Optional" / "Source_Archive_Manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))

if __name__ == "__main__":
    main()
