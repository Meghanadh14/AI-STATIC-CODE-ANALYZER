# CHANGE THIS LINE: 'gen' should be 'grammars'
from antlr.grammars.java.JavaParserVisitor import JavaParserVisitor

from antlr.common.normalize_common import node

class JavaAST(JavaParserVisitor):
    def __init__(self, parser):
        super().__init__()
        self.p = parser

    def visitCompilationUnit(self, ctx):
        body = []
        for t in ctx.typeDeclaration():
            v = self.visit(t)
            if v: body.append(v)
        return node("Module", body=body)

    def visitTypeDeclaration(self, ctx):
        cd = ctx.classDeclaration()
        if cd: return self.visit(cd)
        id = ctx.interfaceDeclaration()
        if id: 
            name = id.identifier().getText()
            return node("Interface", name=name, body=[])
        return None

    def visitClassDeclaration(self, ctx):
        name = ctx.identifier().getText()
        body = []
        classBody = ctx.classBody()
        for decl in classBody.classBodyDeclaration():
            m = decl.memberDeclaration()
            if m and m.methodDeclaration():
                body.append(self.visit(m.methodDeclaration()))
        return node("Class", name=name, body=body)

    def visitMethodDeclaration(self, ctx):
        name = ctx.identifier().getText()
        fps = ctx.formalParameters().formalParameterList()
        params = []
        if fps:
            for p in fps.formalParameter():
                pname = p.variableDeclaratorId().getText()
                params.append(pname)
        return node("FunctionDef", name=name, params=params, body=[])