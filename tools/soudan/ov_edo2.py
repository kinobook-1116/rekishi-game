# 江戸の相談役（edo2-soudan.html）：バッドエンド・ヒント・ことばの意味。中身は ov_edo2_a/b/c.py
import sys,os; d=os.path.dirname(__file__); sys.path.insert(0,d)
from overlay import apply
import ov_edo2_a,ov_edo2_b,ov_edo2_c
P={}; [P.update(m.P) for m in (ov_edo2_a,ov_edo2_b,ov_edo2_c)]
apply(os.path.join(d,'..','..','edo2-soudan.html'),P,'ov-edo2')
