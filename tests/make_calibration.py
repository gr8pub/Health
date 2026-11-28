# Calibration years for gr8 health: python3 tests/make_calibration.py steady|mild|cycle SEED OUT.zip
# steady: no events. mild: a four-day shift on days 300-303 (HRV -7, resting HR +3, temperature +0.4). cycle: 28-day cycle, luteal temperature +0.35.
import json, random, zipfile, datetime as dt, io, csv, sys
MODE=sys.argv[1]; random.seed(int(sys.argv[2]))
END=dt.date(2026,11,26); N=365
days=[END-dt.timedelta(days=N-1-i) for i in range(N)]
def wcsv(rows):
    b=io.StringIO(); w=csv.DictWriter(b, fieldnames=list(rows[0].keys()), delimiter=';'); w.writeheader(); [w.writerow(r) for r in rows]; return b.getvalue()
ds_,dr,da,sp,spo=[],[],[],[],[]
g=random.gauss
for i,d in enumerate(days):
    day=d.isoformat()
    tot=int((420+g(0,30))*60); deep=int((75+g(0,10))*60); rem=int((95+g(0,12))*60)
    m=MODE=='mild' and 300<=i<=303; cd=(i+5)%28; lu=MODE=='cycle' and cd>=15
    hrv=round(45+g(0,5)-(7 if m else 0)-(3 if lu else 0)); rhr=round(56+g(0,1.5)+(3 if m else 0)+(1.5 if lu else 0)); temp=round(g(0,0.1)+(0.4 if m else 0)+(0.35 if lu else 0),2); steps=int(8000+g(0,1500))
    ds_.append({'id':f's{i}','day':day,'score':int(78+g(0,5)),'contributors':'{}','timestamp':day+'T00:00:00+00:00'})
    dr.append({'id':f'r{i}','day':day,'score':int(80+g(0,5)),'temperature_deviation':temp,'temperature_trend_deviation':round(temp/2,2),'contributors':'{}','timestamp':day+'T00:00:00+00:00'})
    da.append({'id':f'a{i}','day':day,'score':int(75+g(0,6)),'steps':steps,'active_calories':int(steps*0.04),'total_calories':2000+int(steps*0.04),'equivalent_walking_distance':int(steps*0.75),'high_activity_time':600,'medium_activity_time':1800,'sedentary_time':30000,'inactivity_alerts':1,'contributors':'{}'})
    bs=dt.datetime.combine(d-dt.timedelta(days=1),dt.time(22,50))+dt.timedelta(minutes=int(g(0,25))); be=bs+dt.timedelta(seconds=tot+1800)
    sp.append({'id':f'p{i}','day':day,'type':'long_sleep','bedtime_start':bs.isoformat()+'+00:00','bedtime_end':be.isoformat()+'+00:00','total_sleep_duration':tot,'deep_sleep_duration':deep,'rem_sleep_duration':rem,'light_sleep_duration':tot-deep-rem,'awake_time':1800,'time_in_bed':tot+1800,'efficiency':int(tot/(tot+1800)*100),'latency':600,'average_hrv':hrv,'lowest_heart_rate':rhr-3,'average_heart_rate':rhr+4,'average_breath':round(14.5+g(0,.3),1),'restless_periods':200})
    spo.append({'id':f'o{i}','day':day,'spo2_percentage':json.dumps({'average':round(97+g(0,.5),1)}),'breathing_disturbance_index':3})
z=zipfile.ZipFile(sys.argv[3],'w',zipfile.ZIP_DEFLATED)
for n,r in [('dailysleep.csv',ds_),('dailyreadiness.csv',dr),('dailyactivity.csv',da),('sleepmodel.csv',sp),('dailyspo2.csv',spo)]: z.writestr(n, wcsv(r))
z.close()
