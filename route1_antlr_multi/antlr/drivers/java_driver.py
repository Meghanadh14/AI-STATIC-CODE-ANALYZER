import argparse, json
# CHANGE 1: Import 'InputStream'
from antlr4 import FileStream, CommonTokenStream, InputStream 
from antlr4.tree.Trees import Trees

# CHANGE 2: Correct the import path for your error listener
from antlr.common.error_listener import CollectingErrorListener

# CHANGE 3: Correct the import path for your generated Lexer
from antlr.grammars.java.JavaLexer import JavaLexer

# CHANGE 4: Correct the import path for your generated Parser
from antlr.grammars.java.JavaParser import JavaParser

# CHANGE 5: Correct the import path for your visitor
from antlr.visitors.java_ast import JavaAST

START_RULE = "compilationUnit"

# This function is for running from the command line (your 'main' uses it)
def parse(path):
    stream = FileStream(path, encoding="utf-8")
    lexer  = JavaLexer(stream)
    tokens = CommonTokenStream(lexer)
    parser = JavaParser(tokens)
    err = CollectingErrorListener()
    parser.removeErrorListeners()
    parser.addErrorListener(err)
    tree = getattr(parser, START_RULE)()
    return parser, tree, err.errors

# CHANGE 6: This is our new function for the server
def analyze_java_code(code_string):
    """
    Analyzes a string of Java code and returns the AST and any syntax errors.
    """
    # Create an input stream from the text string
    stream = InputStream(code_string) 
    
    # --- The rest is the same as your 'parse' function ---
    lexer  = JavaLexer(stream)
    tokens = CommonTokenStream(lexer)
    parser = JavaParser(tokens)
    err = CollectingErrorListener()
    parser.removeErrorListeners()
    parser.addErrorListener(err)
    tree = getattr(parser, START_RULE)()

    # Check if there are syntax errors *before* visiting the tree
    if err.errors:
        return {"type": "Module", "body": [], "errors": err.errors}

    # If no errors, proceed to build your AST
    ast = JavaAST(parser).visit(tree) or {"type": "Module", "body": [], "errors": []}
    
    # Add any collected errors to the final AST
    ast["errors"] = err.errors 
    
    return ast

def main():
    # This 'main' function is unchanged and still works for command-line testing
    ap = argparse.ArgumentParser()
    ap.add_argument("source")
    ap.add_argument("--json")
    ap.add_argument("--tree")
    args = ap.parse_args()

    parser, tree, errors = parse(args.source)
    tree_str = Trees.toStringTree(tree, None, parser)
    print(tree_str)

    ast = JavaAST(parser).visit(tree) or {"type":"Module","body":[],"errors":errors}

    if args.json:
        with open(args.json, "w") as f: json.dump(ast, f, indent=2)
        print(f"Wdrote AST -> {args.json}")
    if args.tree:
        with open(args.tree, "w") as f: f.write(tree_str)
        print(f"Wrote parse tree -> {args.tree}")

if __name__ == "__main__":
    main()