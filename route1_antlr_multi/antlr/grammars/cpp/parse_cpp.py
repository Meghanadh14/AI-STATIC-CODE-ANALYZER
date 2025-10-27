import sys
from antlr4 import FileStream, CommonTokenStream, ParserRuleContext
from antlr4.error.ErrorListener import ErrorListener
import json

# Adjust imports based on the generated file names (e.g., CPP14Lexer, CPP14Parser)
# Ensure these are relative imports if parse_cpp.py is in the same directory as generated files
from .CPP14Lexer import CPP14Lexer
from .CPP14Parser import CPP14Parser
from .CPP14ParserVisitor import CPP14ParserVisitor

class AstGeneratorVisitor(CPP14ParserVisitor):
    def __init__(self, parser):
        self.parser = parser

    def visitChildren(self, node):
        result = {"type": self.parser.ruleNames[node.getRuleIndex()]}
        children = []
        for i in range(node.getChildCount()):
            child = node.getChild(i)
            # Check if the child is a TerminalNode or a RuleContext
            if hasattr(child, 'getSymbol'): # It's a TerminalNode
                child_result = self.visitTerminal(child)
            else: # It's a RuleContext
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

class MyErrorListener(ErrorListener):
    def __init__(self):
        self.errors = []
    
    def syntaxError(self, recognizer, offendingSymbol, line, column, msg, e):
        self.errors.append(f"line {line}:{column} {msg}")

    def has_errors(self):
        return len(self.errors) > 0

    def get_errors(self):
        return self.errors

def main(argv):
    if len(argv) < 2:
        print("Usage: python parse_cpp.py <input-file>")
        return

    input_stream = FileStream(argv[1], encoding="utf-8")
    lexer = CPP14Lexer(input_stream)
    stream = CommonTokenStream(lexer)
    parser = CPP14Parser(stream)

    # Set up an error listener to capture syntax errors
    error_listener = MyErrorListener()
    parser.removeErrorListeners()
    parser.addErrorListener(error_listener)
    
    # The start rule for C++ grammar is typically 'translationunit'
    # Check your CPP14.g4 file for the correct start rule.
    tree = parser.translationunit() 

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

if __name__ == "__main__":
    main(sys.argv)