import sys
from antlr4 import *
from route1_antlr_multi.antlr.grammars.java.JavaLexer import JavaLexer
from route1_antlr_multi.antlr.grammars.java.JavaParser import JavaParser
from route1_antlr_multi.antlr.grammars.java.JavaParserVisitor import JavaParserVisitor
from antlr4 import FileStream, CommonTokenStream, ParserRuleContext
from antlr4.error.ErrorListener import ErrorListener
import json

class AstGeneratorVisitor(JavaParserVisitor):
    def __init__(self, parser):
        self.parser = parser

    def visitChildren(self, node):
        result = {"type": self.parser.ruleNames[node.getRuleIndex()]}
        children = []
        for i in range(node.getChildCount()):
            child = node.getChild(i)
            child_result = child.accept(self)
            if child_result:
                children.append(child_result)
        if children:
            result["children"] = children
        return result

    def visitTerminal(self, node):
        token_type = node.getSymbol().type
        token_name = self.parser.symbolicNames[token_type]
        return {"type": "Token", "name": token_name, "value": node.getSymbol().text}

def main(argv):
    if len(argv) < 2:
        print("Usage: python parse_java.py <input-file>")
        return

    input_stream = FileStream(argv[1], encoding="utf-8")
    lexer = JavaLexer(input_stream)
    stream = CommonTokenStream(lexer)
    parser = JavaParser(stream)

    # Set up an error listener to capture syntax errors
    error_listener = MyErrorListener()
    parser.removeErrorListeners()
    parser.addErrorListener(error_listener)
    
    tree = parser.compilationUnit()

    # If syntax errors were found, report them
    if error_listener.has_errors():
        print("Syntax errors detected:")
        for error in error_listener.get_errors():
            print(error)
        return

    # Generate the AST
    visitor = AstGeneratorVisitor(parser)
    ast = visitor.visit(tree)
    
    # Output the AST as a formatted JSON string
    print(json.dumps(ast, indent=2))

class MyErrorListener(ErrorListener):
    def __init__(self):
        self.errors = []
    
    def syntaxError(self, recognizer, offendingSymbol, line, column, msg, e):
        self.errors.append(f"line {line}:{column} {msg}")

    def has_errors(self):
        return len(self.errors) > 0

    def get_errors(self):
        return self.errors

if __name__ == "__main__":
    main(sys.argv)