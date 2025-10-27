def node(t, **kw):
    d = {"type": t}
    d.update(kw)
    return d

def loc(start_token=None, stop_token=None):
    if not start_token:
        return None
    r = {"start": {"line": start_token.line, "column": start_token.column}}
    if stop_token:
        r["end"] = {"line": stop_token.line, "column": stop_token.column}
    return r
