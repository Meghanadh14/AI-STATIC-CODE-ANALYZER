# CHANGE THIS LINE: 'gen' should be 'grammars'
from antlr.grammars.c.CVisitor import CVisitor

from antlr.common.normalize_common import node

class CAST(CVisitor):
    def __init__(self, parser):
        super().__init__()
        self.p = parser

    def visitCompilationUnit(self, ctx):
        body = []
        for child in ctx.externalDeclaration():
            v = self.visit(child)
            if v: body.append(v)
        return node("Module", body=body)

    def visitExternalDeclaration(self, ctx):
        fd = ctx.functionDefinition()
        if fd:
            return self.visit(fd)
        return None

    def visitFunctionDefinition(self, ctx):
        decl_text = ctx.declarator().getText()
        name_part = decl_text.split('(')[0]
        for ch in ['*', '(', ')', '[', ']', ' ']: 
            name_part = name_part.replace(ch, '')
        name = name_part.split()[-1] if name_part else "anon"
        return node("FunctionDef", name=name, params=[], body=[])