"""解説の表：左の列の短い言葉が、途中で折れないようにする。sims/build.py と drills/build.py が使う。
折らない長さは、列の数で変える（列が多い表で左を広げると、右の列が細くなりすぎる）"""
import re
LIM={2:7,3:6}
def _table(t):
    lim=LIM.get(len(re.findall(r'<t[dh]',t.split('</tr>')[0])),4)
    def cell(m):
        c=m.group(2); head=re.split(r'<br>|<small|（',c,maxsplit=1)[0]
        n=len(re.sub(r'<[^>]*>','',head))
        if not 2<=n<=lim or len(re.findall(r'<[a-z]',head))!=head.count('</'): return m.group(0)
        return m.group(1)+"<span style='white-space:nowrap'>"+head+'</span>'+c[len(head):]+m.group(3)
    return re.sub(r'(<tr[^>]*>\s*<t[dh][^>]*>)([^\n]*?)(</t[dh]>)',cell,t)
def _short(t):  # 左のほかの列も、3文字までの言葉（政治・経済など）は折らない
    return re.sub(r'(<t[dh][^>]*>)([^<\n]{2,3})(</t[dh]>)',r"\1<span style='white-space:nowrap'>\2</span>\3",t)
def nw(html): return re.sub(r'<table.*?</table>',lambda m:_short(_table(m.group(0))),html,flags=re.S)
