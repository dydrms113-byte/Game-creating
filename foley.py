"""Rebuild the original combat effects bank. No recordings or network required."""
import json
import subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

rate = 44100
rng = np.random.default_rng(4802)
rand = rng.uniform
tau = np.pi * 2


def band(x, low, high):
    return sosfilt(butter(2, [low, high], fs=rate, btype='bandpass', output='sos'), x)


class Sound:
    def __init__(self):
        self.raw = np.zeros(rate * 3)

    def layer(self, onset, duration, level, source, attack=.001, decay=4.8):
        t = np.arange(round(duration*rate))/rate
        if callable(source):
            x = source(t)
        elif len(source) == 2:
            x = band(rng.standard_normal(len(t)), *source)
            x /= max(1e-6, x.std())*2
        else:
            # Inharmonic mode with a rapid pressure-dependent pitch drop.
            f, end, glide = source
            phase = tau*(end*t + (f-end)*glide*(1-np.exp(-t/glide)))
            x = np.sin(phase)
        envelope = np.minimum(1, t/attack)*np.exp(-decay*np.maximum(t-attack, 0)/duration)
        envelope *= np.minimum(1, (duration-t)/.008)
        start = round(rate*onset)
        self.raw[start:start+len(t)] += x*envelope*level

    def crack(self, t, strength, f=1800):
        self.layer(t, .026, strength, (f, 11900), .00022, 6)
        self.layer(t+.003, .054, strength*.68, (400, 5100))

    def body(self, t, low, weight=1, length=.32):
        self.layer(t, length, weight, (low*3.4, low, .017))
        self.layer(t+.004, length*.71, weight*.55, (low*.9, low*5))
        self.layer(t+.001, length*.55, weight*.29, (low*4, low*2.13, .03))

    def grit(self, t, spread, count, f, strength):
        for _ in range(count):
            k = rand()**1.65
            a = f*rand(.44, 1.63)
            self.layer(t+spread*k, rand(.008,.048), strength*(1-.8*k), (a, a*1.72), .00032)

    def metal(self, t, f, weight, tail):
        for i, ratio in enumerate([1, 1.41, 2.75, 3.78, 5.18, 6.6]):
            freq = f*ratio*rand(.986,1.014)
            self.layer(t+rand(0,.004), tail*rand(.65,1.18), weight/(1+i*.25),
                       (freq*1.01, freq, .04), .0005)

    def air(self, t, duration, start, end, strength, peak=.5):
        # Overlapping noise grains follow the speed of the moving weapon.
        for k in np.linspace(0, 1, 22):
            f = start*(end/start)**k
            amp = np.exp(-((k-peak)/.285)**2)
            self.layer(t+k*duration*.82, duration*.18, amp*strength,
                       (f*.67, f*1.52), duration*.046, 3)

    def render(self, large):
        x = band(self.raw, 34, 15600)
        x = np.tanh(x*1.38)
        # Unequal early reflections and a dark, diffuse, short stereo tail.
        stereo = []
        for channel in range(2):
            n = round(rate*(.76 if large else .265))
            t = np.arange(n)/rate
            room = band(rng.standard_normal(n), 125, 3900)*np.exp(-7*t/t[-1])
            room[:660] = 0
            room *= (.28 if large else .13)/np.linalg.norm(room)
            for delay, amount in [(.017,.108), (.039,.087), (.071,.059), (.122,.043)]:
                room[round((delay+rand(-.004,.004))*rate)] += amount
            stereo.append(x+fftconvolve(x,room)[:len(x)])
        y = np.column_stack(stereo)
        end = min(len(y), np.where(np.abs(y)>.0007)[0][-1]+640)
        y = y[:end]
        y[-640:] *= np.linspace(1,0,640)[:,None]
        # Keep short transients, match the strongest 80 ms across materials.
        energy = np.cumsum(y[:,0]**2)
        loud = np.sqrt(np.max(energy[3528:]-energy[:-3528])/3528)
        return np.tanh(y*(.26/loud))*.93


def make(name, heavy=False):
    s = Sound()
    add = s.layer
    if name in ('cut','hammer','guard'):
        s.crack(0,1.1)
        s.body(.006, 68 if name=='hammer' else 108, 1, .28)
        s.metal(.003, {'cut':1186,'hammer':392,'guard':616}[name]*rand(.91,1.09), .24, .39)
        s.grit(.011,.14,10,3400,.29)
        if name=='cut':
            s.air(0,.117,5300,770,.69,.21)
        else:
            s.metal(.062, 775, .12, .38)
    elif name=='arrow':
        s.crack(0,.81,860)
        s.body(.003,183,1,.11)
        add(.011,.12,.37,(465,610))
        s.grit(.016,.082,7,1380,.22)
    elif name in ('swing','string','whip'):
        s.air(0,.147,410,3900,.88)
        s.air(.045,.103,3300,470,.79,.37)
        if name=='string':
            s.crack(.011,.82)
            add(.013,.137,.51,(545,226,.02))
            add(.015,.09,.27,(958,512,.035))
        elif name=='whip':
            s.crack(.073,.64)
            s.metal(.08,990,.1,.18)
    elif name in ('cannon','shell','quake','boom'):
        if name=='cannon':
            s.crack(0,1.42)
            s.body(.002,79,1.3,.365)
            add(.003,.23,1.6,(225,3600))
            s.metal(.065,413,.085,.26)
            s.crack(.115,.32)
        else:
            length = .62 if name=='shell' else 1.26
            s.crack(0,.68,456)
            s.body(.006,51,1.25,length)
            add(.008,length,1.45,(48,265),.012)
            add(.01,length*.58,1.32,(260,2850))
            s.grit(.025,length*.87,36,1490,.51)
            if name=='boom':
                s.body(.165,62,.85,.62)
                s.grit(.12,.75,48,2590,.3)
    elif name in ('arc','bolt','coil'):
        for i in range(9 if name=='arc' else 15):
            t = (.12 if name=='arc' else .205)*(i/15)**1.28
            s.crack(t,rand(.35,1.12),1120)
            add(t,.028,rand(.13,.46),(rand(1360,4900),175,.006))
        add(.003,.235,.72,(170,920))
        if name=='bolt':
            s.body(.032,59,1.23,.63)
            add(.097,.66,1.16,(71,485))
            s.grit(.09,.38,18,530,.62)
        elif name=='coil':
            s.air(0,.19,640,6600,.77)
    elif name in ('wave','surf'):
        s.body(.007,73,.93,.41)
        add(.003,.59,1.11,(84,685),.014)
        s.air(0,.57,275,1900,.9,.19)
        add(.041,.85,.81,(980,9100),.048)
        s.grit(.017,.66,95,3240,.3)
        for _ in range(38):
            f = rand(580,2900)
            add(rand(.05,.67),.032,.095,(f,1.59*f,.009))
        if name=='surf':
            s.air(.15,.86,1480,160,.71)
            add(.32,1.14,.7,(590,6530),.064)
    elif name in ('soul','raise','orb'):
        s.body(0,72,.69,.43)
        s.grit(0,.24,14,1860,.24)
        s.air(.02,.57,1680,190,.8,.26)
        if name=='orb':
            add(.006,.25,.57,(390,78,.04))
            s.metal(.06,704,.083,.23)
        else:
            for f in (268,277,520):
                add(.01,.74,.17,(f*1.35,f*.42,.22),.067)
            add(.013,.52,.75,(651,806),.058)
            if name=='raise':
                for i in range(6):
                    t = .17+i*.079
                    s.crack(t,.44,740)
                    s.metal(t,rand(160,370),.12,.16)
                s.air(.13,1.18,430,2100,.63)
    elif name in ('wind','vortex'):
        s.air(0,.48,2650,338,1.18,.2)
        s.air(.062,.47,376,1230,.94)
        s.body(.003,113,.69,.25)
        if name=='vortex':
            for j in range(3):
                s.air(.15+j*.22,.55,1500,180,.81)
    elif name in ('light','reveal','prism'):
        s.crack(0,.58)
        s.body(0,122,.64,.24)
        s.metal(.006,1135,.14,.69)
        s.air(0,.34,5600,560,.65,.17)
        if name!='light':
            s.grit(.025,.53,31,4710,.28)
            s.metal(.097,636,.16,.89)
    elif name in ('gather','awakening','charge','sync','summon'):
        length = dict(gather=.74,awakening=.91,charge=.29,sync=.67,summon=.31)[name]
        s.air(0,length,180,6010,.74,.73)
        add(.001,length,.79,(87,400),length*.72,11)
        s.grit(.01,length*.79,28,2260,.14)
        if name=='summon':
            add(.003,.43,.24,(421,116,.122),.079)
        if name in ('sync','awakening'):
            s.metal(.012,413,.09,length*.71)
            s.air(.04,length*.84,4510,750,.66,.8)
    elif name in ('fall','stomp'):
        s.body(.004,63 if name=='stomp' else 103,.72,.33)
        add(0,.18,.72,(180,1710))
        s.grit(.01,.15,19,1370,.31)
        if name=='fall':
            s.crack(.061,.37)
    elif name in ('place','hire','switch'):
        s.crack(0,.44)
        s.body(.003,253,.62,.08)
        if name!='switch':
            s.metal(.017,822,.13,.16)
        if name=='hire':
            s.metal(.077,1270,.17,.25)
    else:
        raise ValueError(name)
    if heavy:
        s.body(.023,52,1.13,.92)
        add(.025,.79,.95,(51,259),.008)
        s.grit(.017,.41,21,1240,.44)
    return s.render(heavy or name in ('quake','sync','awakening','reveal'))


def build():
    common = 'cut hammer guard arrow swing whip string cannon shell arc bolt coil wave soul orb wind light fall stomp'
    single = 'place hire switch gather awakening reveal charge sync summon quake'
    large = 'surf bolt raise cut guard boom vortex prism hammer'
    clips = {}
    chunks = []
    frames = 0
    for names, copies, heavy in [(common,3,False),(single,1,False),(large,1,True)]:
        for name in names.split():
            key = ('big_' if heavy else '')+name
            clips[key] = []
            for _ in range(copies):
                x = make(name,heavy)
                clips[key].append([frames, len(x)])
                chunks.extend([x, np.zeros((2400,2))])
                frames += len(x)+2400
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(rate),
                    '-ac','2','-i','pipe:0','-c:a','libmp3lame','-b:a','192k','art/foley.mp3'],
                   input=np.vstack(chunks).astype('<f4').tobytes(),check=True)
    Path('art/cues.json').write_text(json.dumps(clips,indent=1)+'\n')
    print(len(clips),'effects,',sum(map(len,clips.values())),'takes,',round(frames/rate,2),'seconds')


if __name__=='__main__':
    build()
