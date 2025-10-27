from antlr4.error.ErrorListener import ErrorListener

class CollectingErrorListener(ErrorListener):
    def __init__(self):
        super().__init__()
        self.errors = []

    def syntaxError(self, recognizer, offendingSymbol, line, column, msg, e):
        tok = getattr(offendingSymbol, 'text', None)
        fixes = [] # List to hold suggested fixes

        # --- SYNTAX FIXES (Semicolon) ---
        if "missing ';'" in msg:
            fixes.append({
                "title": "Insert ';'",       
                "action": "insert",
                "line": line,              
                "column": column,          
                "text": ";"                
            })
        
        # --- SEMANTIC FIXES (Undeclared Variable) ---
        # Note: We rely on the visitor to pass semantic errors if this were a full LSP
        # For our quick-fix proof-of-concept, we'll focus only on simple syntax.
        # The light bulb won't automatically link to semantic errors from the Problems tab easily.
        # So we stick to simple syntax fixes that Monaco can immediately process.
        
        # --- NEW: Check for Type Mismatch (The easiest one to fix is a simple assignment) ---
        # NOTE: This check is complex because the error message comes from the visitor, not the parser.
        # We will skip adding fixes for semantic errors here, as the complexity of linking 
        # semantic errors from the visitor back to the parser's error stream is too high 
        # for a quick-fix. We should focus on making the light bulb appear for the SYNTAX error.
        
        # --- Append the error ---
        self.errors.append({
            "line": line,
            "column": column,
            "message": msg,
            "token": tok,
            "fixes": fixes # Add the fixes list
        })
        
        # You can add more 'if' blocks for other errors
        # if "some other error" in msg:
        #    fixes.append({ ... })

        # --- Append the error ---
        self.errors.append({
            "line": line,
            "column": column,
            "message": msg,
            "token": tok,
            "fixes": fixes # New: add the fixes list
        })