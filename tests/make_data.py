import json, random, math, zipfile, datetime as dt, io, csv
random.seed(3)
END=dt.date(2026,11,26); N=240
days=[END-dt.timedelta(days=N-1-i) for i in range(N)]
ill=lambda i: N-32<=i<=N-28
# ---------- Oura (semicolon CSV, JSON in cells, durations in seconds) ----------
def wcsv(rows, delim=';'):
    b=io.StringIO(); w=csv.DictWriter(b, fieldnames=list(rows[0].keys()), delimiter=delim); w.writeheader(); [w.writerow(r) for r in rows]; return b.getvalue()
ds_,dr,da,sp,spo,hr,tags=[],[],[],[],[],[],[]
for i,d in enumerate(days):
    tr=i/N; g=random.gauss
    steps=int(6000+tr*4000+g(0,1200)-(3500 if ill(i) else 0))
    tot=int((420+g(0,30))*60); deep=int((75+g(0,10))*60); rem=int((95+g(0,12))*60)
    hrv=round(45+tr*5+g(0,5)-(15 if ill(i) else 0)); rhr=round(56+g(0,1.5)+(7 if ill(i) else 0))
    temp=round(g(0,0.1)+(0.9 if ill(i) else 0),2)
    day=d.isoformat()
    ds_.append({'id':f's{i}','day':day,'score':int(78+g(0,5)-(12 if ill(i) else 0)),'contributors':json.dumps({'deep_sleep':80,'efficiency':90,'latency':70,'rem_sleep':85,'restfulness':70,'timing':80,'total_sleep':82}),'timestamp':day+'T00:00:00+00:00'})
    dr.append({'id':f'r{i}','day':day,'score':int(80+g(0,5)-(25 if ill(i) else 0)),'temperature_deviation':temp,'temperature_trend_deviation':round(temp/2,2),'contributors':json.dumps({'activity_balance':80,'body_temperature':90,'hrv_balance':75,'previous_day_activity':80,'previous_night':85,'recovery_index':70,'resting_heart_rate':80,'sleep_balance':85}),'timestamp':day+'T00:00:00+00:00'})
    da.append({'id':f'a{i}','day':day,'score':int(75+g(0,6)),'steps':steps,'active_calories':int(steps*0.04),'total_calories':2000+int(steps*0.04),'equivalent_walking_distance':int(steps*0.75),'high_activity_time':600,'medium_activity_time':1800,'sedentary_time':30000,'inactivity_alerts':1,'contributors':json.dumps({'stay_active':80,'move_every_hour':90})})
    bs=dt.datetime.combine(d-dt.timedelta(days=1),dt.time(22,50))+dt.timedelta(minutes=int(g(0,25)))
    be=bs+dt.timedelta(seconds=tot+1800)
    sp.append({'id':f'p{i}','day':day,'type':'long_sleep','bedtime_start':bs.isoformat()+'+00:00','bedtime_end':be.isoformat()+'+00:00','total_sleep_duration':tot,'deep_sleep_duration':deep,'rem_sleep_duration':rem,'light_sleep_duration':tot-deep-rem,'awake_time':1800,'time_in_bed':tot+1800,'efficiency':int(tot/(tot+1800)*100),'latency':600,'average_hrv':hrv,'lowest_heart_rate':rhr-3,'average_heart_rate':rhr+4,'average_breath':round(14.5+g(0,.3)+(1.5 if ill(i) else 0),1),'restless_periods':200})
    if i%9==0: sp.append({'id':f'n{i}','day':day,'type':'sleep','bedtime_start':day+'T14:00:00+00:00','bedtime_end':day+'T14:30:00+00:00','total_sleep_duration':1500,'deep_sleep_duration':0,'rem_sleep_duration':0,'light_sleep_duration':1500,'awake_time':300,'time_in_bed':1800,'efficiency':80,'latency':200,'average_hrv':40,'lowest_heart_rate':60,'average_heart_rate':64,'average_breath':15,'restless_periods':10})
    spo.append({'id':f'o{i}','day':day,'spo2_percentage':json.dumps({'average':round(97+g(0,.5),1)}),'breathing_disturbance_index':3})
    if i>N-5:
        for h in range(0,24):
            hr.append({'bpm':60+h%7,'source':'awake','timestamp':f'{day}T{h:02d}:00:00+00:00'})
    if i%11==0: tags.append({'id':f't{i}','tag_type_code':'tag_generic_alcohol','start_time':day+'T20:00:00','start_day':day,'comment':''})
z=zipfile.ZipFile('data/oura_export.zip','w',zipfile.ZIP_DEFLATED)
for n,r in [('dailysleep.csv',ds_),('dailyreadiness.csv',dr),('dailyactivity.csv',da),('sleepmodel.csv',sp),('dailyspo2.csv',spo),('heartrate.csv',hr),('enhancedtag.csv',tags)]:
    z.writestr('oura_export/'+n, wcsv(r))
z.close()
# ---------- Apple Health export.xml ----------
x=['<?xml version="1.0" encoding="UTF-8"?>','<!DOCTYPE HealthData [<!ELEMENT HealthData ANY>]>','<HealthData locale="en_GB">','<ExportDate value="2026-11-27 08:00:00 +0000"/>']
def rec(t,src,s,e,v,u): x.append(f' <Record type="{t}" sourceName="{src}" sourceVersion="1" unit="{u}" creationDate="{e}" startDate="{s}" endDate="{e}" value="{v}">\n  <MetadataEntry key="HKWasUserEntered" value="0"/>\n </Record>')
for i,d in enumerate(days[-120:]):
    day=d.isoformat(); tr=i/120
    for h in (9,13,18):
        rec('HKQuantityTypeIdentifierStepCount','Gareth Apple Watch',f'{day} {h:02d}:00:00 +0000',f'{day} {h:02d}:30:00 +0000',int(2500+tr*1000+random.gauss(0,300)),'count')
        rec('HKQuantityTypeIdentifierStepCount','iPhone',f'{day} {h:02d}:00:00 +0000',f'{day} {h:02d}:30:00 +0000',int(1800+random.gauss(0,200)),'count')
    rec('HKQuantityTypeIdentifierRestingHeartRate','Gareth Apple Watch',f'{day} 07:00:00 +0000',f'{day} 07:00:00 +0000',58+round(random.gauss(0,1.5)),'count/min')
    rec('HKQuantityTypeIdentifierHeartRateVariabilitySDNN','Gareth Apple Watch',f'{day} 03:00:00 +0000',f'{day} 03:01:00 +0000',round(38+random.gauss(0,5),1),'ms')
    for h in range(8,22,2): rec('HKQuantityTypeIdentifierHeartRate','Gareth Apple Watch',f'{day} {h:02d}:00:00 +0000',f'{day} {h:02d}:00:00 +0000',70+h%5,'count/min')
    rec('HKQuantityTypeIdentifierActiveEnergyBurned','Gareth Apple Watch',f'{day} 12:00:00 +0000',f'{day} 13:00:00 +0000',1500,'kJ')
    rec('HKQuantityTypeIdentifierAppleSleepingWristTemperature','Gareth Apple Watch',f'{day} 02:00:00 +0000',f'{day} 06:00:00 +0000',round(35.2+random.gauss(0,.1)+(0.8 if i in (100,101) else 0),2),'degC')
    prev=(d-dt.timedelta(days=1)).isoformat()
    segs=[('InBed',f'{prev} 23:00:00',f'{day} 07:00:00'),('AsleepCore',f'{prev} 23:15:00',f'{day} 01:15:00'),('AsleepDeep',f'{day} 01:15:00',f'{day} 02:30:00'),('AsleepREM',f'{day} 02:30:00',f'{day} 04:00:00'),('Awake',f'{day} 04:00:00',f'{day} 04:15:00'),('AsleepCore',f'{day} 04:15:00',f'{day} 06:45:00')]
    for v,s,e in segs: x.append(f' <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Gareth Apple Watch" startDate="{s} +0000" endDate="{e} +0000" value="HKCategoryValueSleepAnalysis{v}"/>')
    if i%3==0: x.append(f' <Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="32.5" durationUnit="min" sourceName="Gareth Apple Watch" startDate="{day} 18:00:00 +0000" endDate="{day} 18:32:30 +0000"/>')
x.append('</HealthData>')
z=zipfile.ZipFile('data/apple_export.zip','w',zipfile.ZIP_DEFLATED)
z.writestr('apple_health_export/export.xml','\n'.join(x)); z.writestr('apple_health_export/export_cda.xml','<x/>')
z.writestr('apple_health_export/electrocardiograms/ecg_2026-11-01.csv','Name,Gareth\nDate of Birth,x\n')
z.close()
# ---------- Garmin GDPR export ----------
uds=[];sleep=[];acts=[]
for i,d in enumerate(days[-90:]):
    day=d.isoformat()
    uds.append({'userProfilePK':1,'calendarDate':day,'totalSteps':int(9000+random.gauss(0,1500)),'totalKilocalories':2300,'activeKilocalories':500,'restingHeartRate':52+round(random.gauss(0,1.5)),'minHeartRate':48,'maxHeartRate':150,'totalDistanceMeters':7000,'moderateIntensityMinutes':20,'vigorousIntensityMinutes':10,
      'allDayStress':{'aggregatorList':[{'type':'TOTAL','averageStressLevel':30+round(random.gauss(0,5))},{'type':'AWAKE','averageStressLevel':38}]},
      'bodyBattery':{'bodyBatteryStatList':[{'bodyBatteryStatType':'HIGHEST','statsValue':80+round(random.gauss(0,8))},{'bodyBatteryStatType':'LOWEST','statsValue':20}]}})
    sleep.append({'calendarDate':day,'sleepStartTimestampGMT':day+'T22:30:00.0','sleepEndTimestampGMT':day+'T06:30:00.0','deepSleepSeconds':5400,'lightSleepSeconds':14400,'remSleepSeconds':6000+int(random.gauss(0,600)),'awakeSleepSeconds':1200,'averageRespiration':14.2,'sleepScores':{'overallScore':78+round(random.gauss(0,6)),'qualityScore':80}})
    if i%4==0: acts.append({'activityId':i,'name':'Run','activityType':'running','startTimeLocal':int(dt.datetime.combine(d,dt.time(7,0)).timestamp()*1000),'duration':1800000.0,'distance':500000.0})
z=zipfile.ZipFile('data/garmin_export.zip','w',zipfile.ZIP_DEFLATED)
z.writestr('DI_CONNECT/DI-Connect-Aggregator/UDSFile_2026-08-28_2026-11-26.json',json.dumps(uds))
z.writestr('DI_CONNECT/DI-Connect-Wellness/2026-08-28_2026-11-26_123_sleepData.json',json.dumps(sleep))
z.writestr('DI_CONNECT/DI-Connect-Fitness/user_0_summarizedActivities.json',json.dumps([{'summarizedActivitiesExport':acts}]))
z.close()
# ---------- older Oura web trends CSV (comma, human headers) ----------
rows=[{'date':d.isoformat(),'Sleep Score':80,'Total Sleep Duration':25200,'Average HRV':44,'Readiness Score':82,'Temperature Deviation (°C)':0.1,'Steps':8000,'Lowest Resting Heart Rate':54} for d in days[-20:]]
open('data/oura_trends.csv','w').write(wcsv(rows,','))
print('ok')
