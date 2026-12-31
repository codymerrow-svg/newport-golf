import json,urllib.request,urllib.parse,time,collections,math
C={'sawgrass':(30.198,-81.394),'torrey':(32.896,-117.250),'oakmont':(40.526,-79.827),'chambers':(47.204,-122.573),'harding':(37.724,-122.493),'cypress':(36.580,-121.972),'spyglass':(36.586,-121.955),'shinnecock':(40.894,-72.441),'streamsong':(27.665,-81.94),'cda':(47.655,-116.75),'kapalua':(21.005,-156.645),'prairie':(38.088,-97.855),'merion':(40.003,-75.312),'riviera':(34.047,-118.502),'entrada':(37.158,-113.655),'bigsky':(45.262,-111.30),'mtwash':(44.255,-71.44),'okemo':(43.404,-72.715),'eastlake':(33.743,-84.303),'quail':(35.115,-80.848),'bayhill':(28.459,-81.507),'maunakea':(20.006,-155.822),'medinah':(41.966,-88.05),'southern':(36.072,-95.957),'valhalla':(38.243,-85.475),'oakland':(42.541,-83.277),'arcadia':(44.545,-86.219),'stowe':(44.47,-72.74),'mauna':(20.0,-155.86),'tpcscottsdale':(33.640,-111.911),'wolfcreek':(36.832,-114.05),'troon':(33.72,-111.85),'banff':(51.17,-115.54),'pinevalley':(39.787,-74.97),'olympic':(37.709,-122.495),'anchorage':(61.13,-149.76),'sandhollow':(37.16,-113.39),'paako':(35.18,-106.33),'maroon':(39.2,-106.85),'desertm':(33.78,-111.87)}
def op(q):
    for u in ('https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter')*8:
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'newport-golf-course-build'}),timeout=90))
        except Exception as e: err=e; time.sleep(9)
    raise err
if __name__=='__main__':
    for k,(la,lo) in C.items():
        try: E=op(f'[out:json][timeout:60];(way["golf"](around:1500,{la},{lo});nwr["leisure"="golf_course"](around:1500,{la},{lo}););out tags center;')['elements']
        except Exception as e: print(k,'ERR',e); continue
        g=collections.Counter(e.get('tags',{}).get('golf') for e in E); H=[e for e in E if e.get('tags',{}).get('golf')=='hole']
        r=collections.Counter(h['tags'].get('ref') for h in H); names=[(e['type'][0],e['id'],e['tags'].get('name')) for e in E if e['tags'].get('leisure')=='golf_course']
        print(k,'holes',len(H),'refs1-18',sum(str(i) in r for i in range(1,19)),'par',sum('par' in h['tags'] for h in H),'G',g['green'],'T',g['tee'],'F',g['fairway'],'B',g['bunker'],'|',names[:5]); time.sleep(1.5)
