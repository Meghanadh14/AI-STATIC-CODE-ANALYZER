import argparse, json
# CHANGE 1: Import 'InputStream'
from antlr4 import FileStream, CommonTokenStream, InputStream 
from antlr4.tree.Trees import Trees

# CHANGE 2: Corrected import paths
from antlr.common.error_listener import CollectingErrorListener
from antlr.grammars.cpp.CPP14Lexer import CPP14Lexer
from antlr.grammars.cpp.CPP14Parser import CPP14Parser
from antlr.visitors.cpp_ast import CPPAST

START_RULE = "translationUnit"

# This is your original 'parse' function, now with corrected imports
def parse(path):
    stream = FileStream(path, encoding="utf-8")
    lexer  = CPP14Lexer(stream)
    tokens = CommonTokenStream(lexer)
    parser = CPP14Parser(tokens)
    err = CollectingErrorListener()
    parser.removeErrorListeners()
    parser.addErrorListener(err)
    tree = getattr(parser, START_RULE)()
    return parser, tree, err.errors

# CHANGE 3: Add our new function for the server
def analyze_cpp_code(code_string):
    """
    Analyzes a string of C++ code and returns the AST and any syntax errors.
    """
    # Create an input stream from the text string
    stream = InputStream(code_string) 
    
    # --- The rest is standard ANTLR setup ---
    lexer  = CPP14Lexer(stream)
    tokens = CommonTokenStream(lexer)
    parser = CPP14Parser(tokens)
    err = CollectingErrorListener()
    parser.removeErrorListeners()
    parser.addErrorListener(err)
    tree = getattr(parser, START_RULE)()

    # Check if there are syntax errors *before* visiting the tree
    if err.errors:
        return {"type": "Module", "body": [], "errors": err.errors}

    # If no errors, proceed to build your AST
    ast = CPPAST(parser).visit(tree) or {"type": "Module", "body": [], "errors": []}
    
    # Add any collected errors to the final AST
    ast["errors"] = err.errors 
    
    return ast

# This 'main' function is unchanged and still works for command-line testing
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source")
    ap.add_argument("--json")
    ap.add_argument("--tree")
    args = ap.parse_args()

    parser, tree, errors = parse(args.source)
    tree_str = Trees.toStringTree(tree, None, parser)
    print(tree_str)

    ast = CPPAST(parser).visit(tree) or {"type":"Module","body":[],"errors":errors}

    if args.json:
        with open(args.json, "w") as f: json.dump(ast, f, indent=2)
        print(f"Wrote AST -> {args.json}")
    if args.tree:
        with open(args.tree, "w") as f: f.write(tree_str)
        print(f"Wrote parse tree -> {args.tree}")

if __name__ == "__main__":
    main()