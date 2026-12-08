import json
P_M, P_A1, P_A2 = 9.99, 39.99, 59.99
fee = lambda p: p*0.05+0.50
net = lambda p: p-fee(p)
REFUND=0.08
# monthly-plan survival: share still paying k months after first payment (k=0 => 1)
def surv(k, base):
    s=[1, .60, .48, .41, .36]
    if k<5: v=s[k]
    else: v=.36*(.92**(k-4))
    return v*base
SC={
 "pess":dict(cac=[70,60,55,55,55,55], org=[.05]*24, annual_share=.5, renew=.20, msurv=.85,
             spend=[3000,3000,3000]+[0]*21, fixed_go=False),
 "base":dict(cac=[60,45,38,34,32,30], org=None, annual_share=.6, renew=.30, msurv=1.0,
             spend=[3000,4000,5000,6000,7000,8000]+[8000]*18, fixed_go=True),
 "opt": dict(cac=[45,32,27,24,22,20], org=None, annual_share=.65, renew=.40, msurv=1.1,
             spend=[3000,4000,6000,8000,10000,12000]+[15000]*18, fixed_go=True),
}
def org_curve(lo,hi): return [lo+(hi-lo)*min(m,11)/11 for m in range(24)]
SC["base"]["org"]=org_curve(.10,.30); SC["opt"]["org"]=org_curve(.15,.45)
def fixed(m, go):
    # m: 0-based month index
    if m<3: return dict(dev=3000, content=600, tools=150, creative=500, admin=200)
    if not go: return dict(dev=0,content=0,tools=50,creative=0,admin=100)
    return dict(dev=4000, content=800, tools=400 if m<12 else 700, creative=1000, admin=300)
ONEOFF=dict(llc=500, legal=1500, trademark=700, domains=60, apple=99, ugc_seed=600)
def run(name):
    c=SC[name]; months=24; new=[]; rows=[]; cum=-sum(ONEOFF.values())
    for m in range(months):
        cac=c["cac"][min(m,5)]
        paid=c["spend"][m]/cac if c["spend"][m] else 0
        org_new = paid*c["org"][m] if c["spend"][m] else (new[-1]*0.5 if new and name=="pess" and m<5 else 0)
        n=paid+org_new; new.append(n)
        ann_new=n*c["annual_share"]; mon_new=n*(1-c["annual_share"])
        rev = ann_new*net(P_A1)*(1-REFUND) + mon_new*net(P_M)*(1-REFUND)
        # recurring monthly
        for j in range(m):
            rev += new[j]*(1-c["annual_share"])*min(1,surv(m-j,c["msurv"]))*net(P_M)
        # annual renewals
        if m>=12: rev += new[m-12]*c["annual_share"]*c["renew"]*net(P_A2)
        gross_bookings=rev
        f=fixed(m, c["fixed_go"] or m<3)
        cost=c["spend"][m]+sum(f.values())
        profit=rev-cost; cum+=profit
        active_m=sum(new[j]*(1-c["annual_share"])*(1 if j==m else min(1,surv(m-j,c["msurv"]))) for j in range(m+1))
        active_a=sum(new[j]*c["annual_share"] for j in range(max(0,m-11),m+1)) + (sum(new[j]*c["annual_share"]*c["renew"] for j in range(0,m-11)) if m>=12 else 0)
        rows.append(dict(m=m+1,spend=c["spend"][m],new=round(n),rev=round(rev),fixed=round(sum(f.values())),cost=round(cost),profit=round(profit),cum=round(cum),subs=round(active_m+active_a),mrr=round(active_m*P_M+active_a*P_A1/12)))
    return rows
out={k:run(k) for k in SC}
for k,r in out.items():
    print("==",k)
    for x in r: print(x)
# unit economics
for k,c in SC.items():
    ltv12=c["annual_share"]*net(P_A1)*(1-REFUND)+(1-c["annual_share"])*net(P_M)*((1-REFUND)+sum(min(1,surv(i,c["msurv"])) for i in range(1,12)))
    ltv24=ltv12+c["annual_share"]*c["renew"]*net(P_A2)+(1-c["annual_share"])*net(P_M)*sum(min(1,surv(i,c["msurv"])) for i in range(12,24))
    print(k,"LTV12",round(ltv12,2),"LTV24",round(ltv24,2))
print("oneoff",sum(ONEOFF.values()))
import pathlib
json.dump(out,open(pathlib.Path(__file__).with_name("model.json"),"w"),indent=1)
