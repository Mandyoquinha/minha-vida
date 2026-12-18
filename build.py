import io, os, glob

base = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(os.path.dirname(base), "Minha Vida.html")
site = os.path.join(base, "index.html")

parts = sorted(glob.glob(os.path.join(base, "0*.html")) + glob.glob(os.path.join(base, "[1-6]*.js"))
               + glob.glob(os.path.join(base, "9*.html")), key=lambda p: os.path.basename(p))

buf = []
for p in parts:
    if p.endswith(".js"):
        buf.append("\n/* ============ %s ============ */\n" % os.path.basename(p))
    buf.append(io.open(p, encoding="utf-8").read().rstrip("\n") + "\n")

io.open(out, "w", encoding="utf-8", newline="\n").write("".join(buf))
io.open(site, "w", encoding="utf-8", newline="\n").write("".join(buf))
print("built:", out)
print("built:", site)
for p in parts:
    print("  +", os.path.basename(p))
