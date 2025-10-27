from antlr4 import Parser, TokenStream, ParserRuleContext

class JavaParserBase(Parser):
    """
    Python equivalent of JavaParserBase (from grammars-v4).
    This ensures compatibility with the generated JavaParser.py.
    """

    def __init__(self, input: TokenStream):
        super().__init__(input)

    def DoLastRecordComponent(self) -> bool:
        """
        Stub implementation of the semantic predicate.
        Always returns True for simplicity.
        """
        return True