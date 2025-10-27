from antlr4 import Parser


class CPP14ParserBase(Parser):

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

    def IsPureSpecifierAllowed(self):
        try:
            st = self._ctx
            while st.parentCtx is not None:
                if st.parentCtx.getChildCount() > 1 and st.parentCtx.getChild(1).getText() == '(':
                    return False
                st = st.parentCtx
        except Exception as e:
            print(e)
        return True