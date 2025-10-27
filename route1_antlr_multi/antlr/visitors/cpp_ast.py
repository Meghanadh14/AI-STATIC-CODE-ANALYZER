# CHANGE THIS LINE: 'gen' should be 'grammars'
from antlr.grammars.cpp.CPP14ParserVisitor import CPP14ParserVisitor

from antlr.common.normalize_common import node

class CPPAST(CPP14ParserVisitor):
    def __init__(self, parser):
        super().__init__()
        self.p = parser

    def visitTranslationUnit(self, ctx):
        body = []
        for i in range(ctx.getChildCount()):
            v = self.visit(ctx.getChild(i))
            if v: body.append(v)
        return node("Module", body=body)

    def visitFunctiondefinition(self, ctx):
        return self._mkFunc(ctx)
    def visitFunctionDefinition(self, ctx):
        return self._mkFunc(ctx)

    def _mkFunc(self, ctx):
        text = ctx.declarator().getText()
        name = text.split('(')[0]
        for ch in ['*', '(', ')', '[', ']', ' ', ':']:
            name = name.replace(ch, '')
        if not name:
            name = "anon"
        return node("FunctionDef", name=name, params=[], body=[])