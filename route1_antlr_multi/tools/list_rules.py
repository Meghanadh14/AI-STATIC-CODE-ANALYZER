import sys
targets = {
    "java": ("antlr.gen.java.JavaParser", "JavaParser"),
    "c":    ("antlr.gen.c.CParser",      "CParser"),
    "cpp":  ("antlr.gen.cpp.CPP14Parser","CPP14Parser"),
}
def main():
    if len(sys.argv) < 2 or sys.argv[1] not in targets:
        print("Usage: python tools/list_rules.py <java|c|cpp>")
        raise SystemExit(1)
    mod_name, cls_name = targets[sys.argv[1]]
    mod = __import__(mod_name, fromlist=[cls_name])
    Parser = getattr(mod, cls_name)
    rules = list(Parser.ruleNames)
    print(f"{cls_name} rule count: {len(rules)}")
    print(", ".join(rules))
    candidates = [r for r in rules if r.lower() in ("compilationunit","translationunit","program")]
    if candidates:
        print(f"Likely start rules: {candidates}")
if __name__ == "__main__":
    main()
