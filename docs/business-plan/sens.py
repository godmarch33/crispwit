import importlib.util,copy,json,pathlib
HERE=pathlib.Path(__file__).parent
src=open(HERE/"model.py").read().split("out={k:run(k)")[0]
res={}
for cac in (20,25,30,35,40):
  for pa in (39.99,49.99,59.99):
    ns={};exec(src,ns)
    ns["SC"]["base"]["cac"]=[60,45,38]+[cac]*3
    ns["SC"]["base"]["spend"]=ns["SC"]["base"]["spend"]+[8000]*12
    ns["SC"]["base"]["org"]=ns["SC"]["base"]["org"]+[.30]*12
    ns["P_A1"]=pa
    # run 36 months by patching months
    code=src.split("def run(name):")[1]
    rows=None
    exec("def run(name):"+code.replace("months=24","months=36"),ns)
    rows=ns["run"]("base")
    peak=min(r["cum"] for r in rows); pb=next((r["m"] for r in rows if r["cum"]>=0),None)
    be=next((r["m"] for r in rows if r["profit"]>=0 and r["m"]>3),None)
    res[f"{cac}|{pa}"]=dict(peak=peak,payback=pb,be=be)
    print(cac,pa,peak,be,pb)
json.dump(res,open(HERE/"sens.json","w"),indent=1)
