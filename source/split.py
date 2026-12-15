"""Split app.pretty.js into one file per Hydra class + shaders into individual files."""
import re, os, textwrap
here = os.path.dirname(os.path.abspath(__file__))
lines = open(f"{here}/app.pretty.js").read().split("\n")
starts = []
pat = re.compile(r"^  (?:window\.)?Class\(\s*(?:function\s+(\w+))?")
for i, l in enumerate(lines):
    m = pat.match(l)
    if m:
        name = m.group(1)
        if not name:  # name on next lines
            for j in range(i + 1, min(i + 4, len(lines))):
                mm = re.search(r"function\s+(\w+)", lines[j])
                if mm:
                    name = mm.group(1); break
        starts.append((i, name or f"anon_{i}"))
os.makedirs(f"{here}/js", exist_ok=True)
index = []
# preamble (before first class)
first = starts[0][0]
open(f"{here}/js/000_preamble.js", "w").write("\n".join(lines[:first]))
for k, (s, name) in enumerate(starts):
    e = starts[k + 1][0] if k + 1 < len(starts) else len(lines)
    body = textwrap.dedent("\n".join(lines[s:e])).rstrip() + "\n"
    fn = f"{k+1:03d}_{name}.js"
    open(f"{here}/js/{fn}", "w").write(body)
    index.append(f"{fn}\t{e-s} lines")
open(f"{here}/js/INDEX.txt", "w").write("\n".join(index))
print(len(starts), "classes")

# shaders
raw = open(f"{here}/../site/assets/shaders/compiled.vs").read()
parts = raw.split("{@}")
n = 0
os.makedirs(f"{here}/shaders", exist_ok=True)
for a in range(1, len(parts) - 1, 2):
    name, code = parts[a], parts[a + 1]
    open(f"{here}/shaders/{name}", "w").write(code.strip("\n") + "\n"); n += 1
print(n, "shaders")
