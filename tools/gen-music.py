#!/usr/bin/env python3
"""离线生成两份原创管弦配乐（使用系统 TimGM6mb SoundFont 离线渲染，不使用 Web Audio）：
  1) assets/media/bgm-origin.mp3  全局背景音乐（72 秒无缝循环）
  2) assets/media/film-bgm.mp3    《百秒百年》100 秒九篇章配乐
叙事走向：暗夜星火 -> 苦难行军 -> 涅槃新生 -> 雄伟磅礴的终章。
运行：/home/kubuntu/桌面/codexTmp/paddle_venv/bin/python tools/gen-music.py
依赖：libfluidsynth、/usr/share/sounds/sf2/TimGM6mb.sf2、numpy、ffmpeg。
"""
import os, ctypes, math, wave, tempfile, subprocess
import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEDIA = os.path.join(ROOT, 'assets', 'media')
SOUNDFONT = '/usr/share/sounds/sf2/TimGM6mb.sf2'

# ---------------- FluidSynth 离线渲染器 ----------------
class Fluid:
    def __init__(self):
        self.fs = ctypes.CDLL('libfluidsynth.so.3')
        fs = self.fs
        fs.new_fluid_settings.restype = ctypes.c_void_p
        fs.new_fluid_synth.argtypes = [ctypes.c_void_p]
        fs.new_fluid_synth.restype = ctypes.c_void_p
        fs.fluid_settings_setnum.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_double]
        fs.fluid_settings_setint.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int]
        fs.fluid_synth_sfload.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int]
        fs.fluid_synth_sfload.restype = ctypes.c_int
        fs.fluid_synth_program_change.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int]
        fs.fluid_synth_cc.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int]
        fs.fluid_synth_noteon.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int]
        fs.fluid_synth_noteoff.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int]
        fs.fluid_synth_set_gain.argtypes = [ctypes.c_void_p, ctypes.c_float]
        fs.fluid_synth_write_float.argtypes = [
            ctypes.c_void_p, ctypes.c_int, ctypes.c_void_p, ctypes.c_int, ctypes.c_int,
            ctypes.c_void_p, ctypes.c_int, ctypes.c_int]
        fs.fluid_synth_write_float.restype = ctypes.c_int
        settings = fs.new_fluid_settings()
        fs.fluid_settings_setnum(settings, b'synth.sample-rate', float(SR))
        fs.fluid_settings_setint(settings, b'synth.reverb.active', 1)
        fs.fluid_settings_setint(settings, b'synth.chorus.active', 1)
        self.synth = fs.new_fluid_synth(settings)
        sfid = fs.fluid_synth_sfload(self.synth, SOUNDFONT.encode(), 1)
        if sfid < 0:
            raise RuntimeError('无法加载 SoundFont: ' + SOUNDFONT)
        fs.fluid_synth_set_gain(self.synth, 0.9)
        self.events = []

    def setup_channel(self, chan, prog, pan, vol, reverb, chorus=18):
        fs = self.fs
        fs.fluid_synth_program_change(self.synth, chan, prog)
        fs.fluid_synth_cc(self.synth, chan, 10, pan)      # pan
        fs.fluid_synth_cc(self.synth, chan, 7, vol)       # channel volume
        fs.fluid_synth_cc(self.synth, chan, 91, reverb)   # reverb send
        fs.fluid_synth_cc(self.synth, chan, 93, chorus)   # chorus send

    def note(self, chan, midi, start, dur, vel=88):
        if midi < 0 or midi > 127:
            return
        start = max(0.0, float(start))
        dur = max(0.05, float(dur))
        vel = int(max(1, min(127, vel)))
        s = int(round(start * SR))
        e = int(round((start + dur) * SR))
        # 优先级：同采样点先 noteoff 再 noteon
        self.events.append((e, 0, 0, chan, int(midi), 0))
        self.events.append((s, 1, 1, chan, int(midi), vel))

    def render(self, duration, tail=3.0):
        self.events.sort(key=lambda x: (x[0], x[1]))
        total = int(round((duration + tail) * SR))
        out = np.zeros((total, 2), dtype=np.float32)
        fs = self.fs
        synth = self.synth
        idx = 0
        ne = len(self.events)
        pos = 0
        block = 512
        while pos < total:
            while idx < ne and self.events[idx][0] <= pos:
                _, _, kind, chan, midi, vel = self.events[idx]
                if kind == 0:
                    fs.fluid_synth_noteoff(synth, chan, midi)
                else:
                    fs.fluid_synth_noteon(synth, chan, midi, vel)
                idx += 1
            n = min(block, total - pos)
            buf = np.zeros((n, 2), dtype=np.float32)
            ptr = ctypes.c_void_p(buf.ctypes.data)
            fs.fluid_synth_write_float(synth, n, ptr, 0, 2, ptr, 1, 2)
            out[pos:pos + n] = buf
            pos += n
        return out[:int(round(duration * SR))], out[int(round(duration * SR)):]


# ---------------- 通道与乐器配置 ----------------
CH = {
    'piano': 0, 'harp': 1, 'str': 2, 'strlo': 3, 'cello': 4, 'horn': 5,
    'brass': 6, 'trumpet': 7, 'choir': 8, 'drums': 9, 'timp': 10,
    'flute': 11, 'oboe': 12, 'bells': 13, 'glock': 14, 'bass': 15,
}
# (program, pan, volume, reverb)
SETUP = {
    'piano': (0, 62, 104, 50),
    'harp': (46, 48, 92, 55),
    'str': (48, 70, 78, 68),
    'strlo': (49, 52, 72, 55),
    'cello': (42, 42, 90, 48),
    'horn': (60, 56, 106, 58),
    'brass': (61, 70, 84, 55),
    'trumpet': (56, 74, 90, 52),
    'choir': (52, 64, 72, 86),
    'drums': (0, 64, 76, 28),
    'timp': (47, 60, 96, 48),
    'flute': (73, 48, 104, 62),
    'oboe': (68, 72, 98, 58),
    'bells': (14, 64, 66, 88),
    'glock': (9, 52, 64, 88),
    'bass': (43, 50, 86, 32),
}


def setup_fluid():
    f = Fluid()
    for name, chan in CH.items():
        prog, pan, vol, rev = SETUP[name]
        f.setup_channel(chan, prog, pan, vol, rev)
    return f


# ---------------- 和弦库 ----------------
CHORDS = {
    'Dm': {'bass': 38, 'triad': [50, 53, 57]},
    'C':  {'bass': 36, 'triad': [48, 52, 55]},
    'Bb': {'bass': 34, 'triad': [46, 50, 53]},
    'F':  {'bass': 41, 'triad': [53, 57, 60]},
    'Gm': {'bass': 43, 'triad': [55, 58, 62]},
    'A':  {'bass': 45, 'triad': [57, 61, 64]},
    'G':  {'bass': 43, 'triad': [55, 59, 62]},
    'Bm': {'bass': 47, 'triad': [59, 62, 66]},
    'Am': {'bass': 45, 'triad': [57, 60, 64]},
    'Em': {'bass': 40, 'triad': [52, 55, 59]},
    'D':  {'bass': 38, 'triad': [50, 54, 57]},
}


def note_inst(f, inst, midi, t, dur, vel=88):
    f.note(CH[inst], midi, t, dur, vel)


def add_pad(f, chord, t0, dur, level=1.0, low=True, high_top=True):
    ch = CHORDS[chord]
    vel = int(min(124, 50 + 18 * level))
    for m in ch['triad']:
        note_inst(f, 'str', m, t0, dur + 0.12, vel)
        note_inst(f, 'strlo', m - 12 if m - 12 >= 38 else m, t0, dur + 0.1, int(vel * 0.72))
    if high_top:
        note_inst(f, 'str', ch['triad'][2] + 12, t0, dur + 0.1, int(vel * 0.78))
    if low:
        note_inst(f, 'bass', ch['bass'], t0, dur + 0.08, int(min(120, 66 + 16 * level)))
        note_inst(f, 'cello', ch['bass'] + 12, t0, dur + 0.08, int(min(120, 65 + 15 * level)))


def add_choir(f, chord, t0, dur, vel=62):
    for m in CHORDS[chord]['triad']:
        note_inst(f, 'choir', m + 12, t0, dur + 0.15, vel)


def add_arp(f, chord, t0, dur, steps=8, inst='harp', level=1.0, pattern=0, octave=0):
    triad = CHORDS[chord]['triad']
    tones = [m + 12 + octave for m in triad] + [triad[0] + 24 + octave, triad[1] + 24 + octave, triad[2] + 24 + octave]
    pats = [
        [0, 1, 2, 3, 4, 3, 2, 1],
        [0, 2, 1, 3, 2, 4, 3, 2],
        [0, 1, 3, 2, 4, 3, 1, 2],
        [0, 2, 3, 4, 3, 2, 1, 0],
    ]
    patt = pats[pattern % len(pats)]
    step = dur / steps
    for i in range(steps):
        m = tones[patt[i % len(patt)] % len(tones)]
        vel = int((52 + 18 * level) * (1.0 if i % 4 == 0 else 0.78))
        note_inst(f, inst, m, t0 + i * step, max(0.28, step * 1.65), vel)


def add_lead(f, chord, t0, dur, inst='horn', level=1.0, motif=0, octave=12, vel_base=92):
    """从和弦音生成清晰旋律，保证每个和弦都有可辨识的主旋律。"""
    triad = CHORDS[chord]['triad']
    notes = [triad[0] + octave, triad[1] + octave, triad[2] + octave,
             triad[0] + octave + 12, triad[1] + octave + 12, triad[2] + octave + 12]
    patterns = [
        ([1, 2, 3, 2], [1.10, 0.80, 1.05, 1.55]),
        ([2, 3, 4, 3, 2], [0.80, 0.80, 1.15, 0.80, 1.55]),
        ([0, 1, 2, 3, 4, 3], [0.65, 0.65, 0.80, 0.85, 1.00, 1.15]),
        ([2, 1, 2, 3, 4], [0.85, 0.75, 1.00, 0.85, 1.55]),
    ]
    idxs, durs = patterns[motif % len(patterns)]
    total = sum(durs)
    cur = 0.0
    for i, idx in enumerate(idxs):
        when = t0 + cur / total * dur
        d = max(0.22, durs[i] / total * dur * 0.90)
        m = notes[idx % len(notes)]
        vel = int(min(124, vel_base * (0.92 + 0.10 * level) * (1.0 if i in (0, len(idxs) - 1) else 0.90)))
        note_inst(f, inst, m, when, d + 0.06, vel)
        cur += durs[i]


def add_brass_chord(f, chord, t0, dur, level=1.0, inst='brass', octave=0):
    triad = CHORDS[chord]['triad']
    vel = int(min(120, 54 + 20 * level))
    for m in triad:
        note_inst(f, inst, m + octave, t0, dur + 0.10, vel)
        if inst == 'brass':
            note_inst(f, 'horn', m + octave, t0, dur + 0.12, int(vel * 0.85))


def add_timpani(f, chord, t0, dur, level=1.0, pattern='basic'):
    root = CHORDS[chord]['bass']
    midi = root + 12
    vel = int(min(124, 70 + 18 * level))
    if pattern == 'soft':
        note_inst(f, 'timp', midi, t0, min(1.1, dur * 0.5), int(vel * 0.65))
        return
    if pattern == 'basic':
        note_inst(f, 'timp', midi, t0, min(1.1, dur * 0.45), vel)
        note_inst(f, 'timp', midi, t0 + dur * 0.5, min(0.9, dur * 0.35), int(vel * 0.72))
    elif pattern == 'drive':
        for k, frac in enumerate([0, 0.25, 0.5, 0.75]):
            note_inst(f, 'timp', midi, t0 + dur * frac, min(0.75, dur * 0.22),
                      int(vel * (1.0 if k % 2 == 0 else 0.68)))
    elif pattern == 'finale':
        for k in range(8):
            note_inst(f, 'timp', midi, t0 + dur * k / 8.0, min(0.55, dur * 0.18),
                      int(vel * (0.92 if k % 4 == 0 else 0.58)))


def add_drums(f, t0, dur, level=1.0, style='march'):
    """GM 打击乐：36 大鼓、38 军鼓、41/45 低音战鼓、49/57 镲片。"""
    vel = int(min(122, 64 + 18 * level))
    if style == 'soft':
        note_inst(f, 'drums', 36, t0, 0.25, int(vel * 0.55))
        return
    if style == 'march':
        note_inst(f, 'drums', 36, t0, 0.3, vel)
        note_inst(f, 'drums', 41, t0, 0.3, int(vel * 0.75))
        note_inst(f, 'drums', 38, t0 + dur * 0.25, 0.18, int(vel * 0.62))
        note_inst(f, 'drums', 38, t0 + dur * 0.375, 0.18, int(vel * 0.54))
        note_inst(f, 'drums', 36, t0 + dur * 0.5, 0.3, int(vel * 0.9))
        note_inst(f, 'drums', 41, t0 + dur * 0.5, 0.3, int(vel * 0.74))
        note_inst(f, 'drums', 38, t0 + dur * 0.75, 0.18, int(vel * 0.62))
        note_inst(f, 'drums', 38, t0 + dur * 0.875, 0.18, int(vel * 0.54))
    elif style == 'drive':
        for i in range(8):
            when = t0 + dur * i / 8.0
            if i in (0, 4):
                note_inst(f, 'drums', 36, when, 0.28, vel)
                note_inst(f, 'drums', 45, when, 0.26, int(vel * 0.72))
            if i in (2, 6):
                note_inst(f, 'drums', 38, when, 0.2, int(vel * 0.72))
            if i in (1, 3, 5, 7):
                note_inst(f, 'drums', 38, when, 0.16, int(vel * (0.42 + 0.10 * (i / 7))))
    elif style == 'roll':
        n = 12
        for k in range(n):
            when = t0 + dur * k / n
            v = int(vel * (0.35 + 0.55 * k / max(1, n - 1)))
            note_inst(f, 'drums', 38, when, 0.14, v)


def add_cymbal(f, t0, kind='crash', vel=84):
    if kind == 'crash':
        note_inst(f, 'drums', 49, t0, 2.2, vel)
        note_inst(f, 'drums', 57, t0 + 0.02, 1.7, int(vel * 0.55))
    elif kind == 'china':
        note_inst(f, 'drums', 52, t0, 1.8, vel)
    elif kind == 'ride':
        note_inst(f, 'drums', 51, t0, 0.5, int(vel * 0.7))


def add_bell(f, t0, notes=(74, 81), inst='bells', vel=66, dur=2.2):
    for i, m in enumerate(notes):
        note_inst(f, inst, m, t0 + i * 0.18, dur, vel)


# ---------------- 一、全局背景音乐（72 秒无缝循环） ----------------
def gen_global_bgm():
    DUR = 72.0
    BAR = 3.0
    BARS = 24
    f = setup_fluid()
    chords = [
        'Dm', 'Bb', 'Gm', 'A', 'Dm', 'F',
        'C',  'Bb', 'F',  'C', 'Dm', 'A',
        'Bb', 'F',  'C',  'Dm', 'Bb', 'C',
        'D',  'G',  'A',  'D',  'G',  'D',
    ]
    levels = [0.55, 0.55, 0.60, 0.62, 0.62, 0.68,
              0.78, 0.80, 0.84, 0.86, 0.86, 0.92,
              1.02, 1.04, 1.08, 1.08, 1.16, 1.30,
              1.48, 1.54, 1.56, 1.68, 1.74, 1.82]
    for bar in range(BARS):
        ch = chords[bar]
        t0 = bar * BAR
        lv = levels[bar]
        # 弦乐铺底 + 低音
        add_pad(f, ch, t0, BAR, level=lv, low=True, high_top=bar >= 4)
        # 分解和弦：前段钢琴，中段加入竖琴
        if bar < 6:
            add_arp(f, ch, t0, BAR, steps=4 if bar < 3 else 6, inst='piano', level=lv, pattern=bar, octave=0)
        else:
            add_arp(f, ch, t0, BAR, steps=8 if bar < 18 else 10, inst='harp', level=lv,
                    pattern=bar, octave=1 if bar >= 18 else 0)
            add_arp(f, ch, t0, BAR, steps=4, inst='piano', level=lv * 0.85, pattern=bar + 1, octave=0)
        # 主旋律：钢琴 -> 长笛/双簧管 -> 圆号 -> 小号/铜管
        if bar < 6:
            add_lead(f, ch, t0, BAR, inst='piano', level=lv, motif=bar, octave=12, vel_base=88)
        elif bar < 12:
            add_lead(f, ch, t0, BAR, inst='flute' if bar % 2 == 0 else 'oboe', level=lv, motif=bar, octave=24 if bar % 2 == 0 else 12, vel_base=92)
            add_lead(f, ch, t0, BAR, inst='piano', level=lv * 0.8, motif=bar + 1, octave=12, vel_base=74)
        elif bar < 16:
            add_lead(f, ch, t0, BAR, inst='horn', level=lv, motif=bar, octave=12, vel_base=96)
            add_lead(f, ch, t0, BAR, inst='flute', level=lv * 0.8, motif=bar + 1, octave=24, vel_base=82)
        else:
            add_lead(f, ch, t0, BAR, inst='trumpet' if bar >= 21 else 'horn', level=lv, motif=bar, octave=12, vel_base=100)
            add_lead(f, ch, t0, BAR, inst='horn', level=lv * 0.9, motif=bar + 2, octave=12, vel_base=84)
            if bar >= 19:
                add_lead(f, ch, t0, BAR, inst='flute', level=lv * 0.85, motif=bar + 1, octave=24, vel_base=80)
        # 合唱与铜管和声
        if bar >= 12:
            add_choir(f, ch, t0, BAR, vel=int(48 + 16 * (lv - 1.0)))
        if bar >= 15:
            add_brass_chord(f, ch, t0, BAR, level=lv, inst='brass', octave=0)
        # 打击乐
        if bar >= 4:
            if bar < 12:
                add_timpani(f, ch, t0, BAR, level=lv, pattern='soft')
            elif bar < 16:
                add_timpani(f, ch, t0, BAR, level=lv, pattern='basic')
                add_drums(f, t0, BAR, level=lv, style='soft')
            elif bar < 20:
                add_timpani(f, ch, t0, BAR, level=lv, pattern='drive')
                add_drums(f, t0, BAR, level=lv, style='march')
            else:
                add_timpani(f, ch, t0, BAR, level=lv, pattern='drive')
                add_drums(f, t0, BAR, level=lv, style='drive')
        # 转场与点缀
        if bar in (4, 8, 12, 16, 20):
            add_bell(f, t0, notes=(CHORDS[ch]['triad'][2] + 24,), inst='glock', vel=58, dur=1.8)
        if bar in (12, 16, 20, 23):
            add_cymbal(f, t0, 'crash', vel=76 + int(10 * (lv - 1)))
        if bar in (15, 19, 22):
            add_drums(f, t0 + BAR * 0.62, BAR * 0.38, level=lv, style='roll')
    dry, tail = f.render(DUR, tail=3.0)
    # 无缝循环：把混响尾音叠回开头
    n = len(dry)
    tail_n = min(len(tail), n)
    dry[:tail_n] += tail[:tail_n]
    L, R = master(dry, DUR, fade_in=0.0, fade_out=0.0, target_rms=0.155)
    write_mp3(L, R, 'bgm-origin.mp3', 160)
    print(f'bgm-origin.mp3: {DUR:.1f}s loop rms={rms(L,R):.3f}')


# ---------------- 二、《百秒百年》100 秒配乐 ----------------
def gen_film_bgm():
    DUR = 100.0
    f = setup_fluid()
    chapters = [
        # start, end, chords (name, relative dur), level, lead_inst, arp_steps, drums_style, features
        (0, 11, [('Dm', 2.75), ('Bb', 2.75), ('Gm', 2.75), ('A', 2.75)], 0.55,
         'piano', 4, None, dict(choir=False, brass=False, timp='soft')),
        (11, 22, [('Dm', 2.75), ('Gm', 2.75), ('Bb', 2.75), ('A', 2.75)], 0.75,
         'piano', 6, None, dict(choir=False, brass=False, timp='soft', flute=True)),
        (22, 33, [('F', 2.75), ('C', 2.75), ('Dm', 2.75), ('Bb', 2.75)], 0.94,
         'flute', 8, None, dict(choir=True, brass=False, timp='soft')),
        (33, 46, [('Dm', 2.6), ('F', 2.6), ('C', 2.6), ('Gm', 2.6), ('A', 2.6)], 1.22,
         'horn', 8, 'march', dict(choir=True, brass=True, timp='basic')),
        (46, 58, [('Bb', 3.0), ('F', 3.0), ('Gm', 3.0), ('A', 3.0)], 1.52,
         'trumpet', 8, 'drive', dict(choir=True, brass=True, timp='drive')),
        (58, 69, [('Bb', 2.75), ('C', 2.75), ('D', 2.75), ('D', 2.75)], 1.72,
         'trumpet', 10, 'march', dict(choir=True, brass=True, timp='drive', bright=True)),
        (69, 80, [('Dm', 2.75), ('Bb', 2.75), ('F', 2.75), ('C', 2.75)], 1.50,
         'horn', 8, 'march', dict(choir=True, brass=True, timp='basic')),
        (80, 92, [('Bb', 3.0), ('F', 3.0), ('C', 3.0), ('D', 3.0)], 1.86,
         'trumpet', 10, 'drive', dict(choir=True, brass=True, timp='drive', bright=True)),
        (92, 100, [('D', 2.5), ('G', 2.0), ('A', 1.5), ('D', 2.0)], 2.02,
         'trumpet', 10, 'drive', dict(choir=True, brass=True, timp='finale', bright=True, finale=True)),
    ]
    global_motif = 0
    for ci, (start, end, chords, lv, lead_inst, arp_steps, drums_style, feat) in enumerate(chapters):
        total_rel = sum(d for _, d in chords)
        scale = (end - start) / total_rel
        # 篇章开场提示
        if ci in (0, 2, 5, 8):
            first = chords[0][0]
            add_bell(f, start + 0.05, notes=(CHORDS[first]['triad'][2] + 24,), inst='glock', vel=62, dur=2.0)
            if ci == 0:
                add_bell(f, start + 0.1, notes=(62,), inst='bells', vel=48, dur=2.8)
        if ci >= 3:
            add_cymbal(f, start, 'crash' if ci >= 5 else 'china', vel=78 + int(8 * (lv - 1)))
        if ci in (3, 4, 6, 7):
            add_drums(f, max(start, start - 1.0), 1.0, level=lv, style='roll')
        local = start
        for j, (ch, rel) in enumerate(chords):
            dlen = rel * scale
            add_pad(f, ch, local, dlen, level=lv, low=True, high_top=True)
            # 分解和弦：始终存在，保证织体饱满
            arp_inst = 'piano' if ci == 0 else 'harp'
            add_arp(f, ch, local, dlen, steps=arp_steps, inst=arp_inst, level=lv,
                    pattern=ci + j, octave=1 if ci >= 5 else 0)
            if ci >= 2:
                add_arp(f, ch, local, dlen, steps=max(4, arp_steps // 2), inst='piano', level=lv * 0.8,
                        pattern=ci + j + 1, octave=0)
            # 主旋律
            octv = 24 if lead_inst in ('flute',) else 12
            add_lead(f, ch, local, dlen, inst=lead_inst, level=lv, motif=ci + j, octave=octv,
                     vel_base=96 if lead_inst in ('horn', 'trumpet', 'piano') else 100)
            if feat.get('flute') and lead_inst == 'piano':
                add_lead(f, ch, local, dlen, inst='flute', level=lv * 0.8, motif=ci + j + 1, octave=24, vel_base=78)
            if ci >= 4:
                add_lead(f, ch, local, dlen, inst='horn', level=lv * 0.85, motif=ci + j + 2, octave=12, vel_base=78)
            if ci >= 7:
                add_lead(f, ch, local, dlen, inst='flute', level=lv * 0.8, motif=ci + j + 1, octave=24, vel_base=74)
            # 合唱 / 铜管和声
            if feat.get('choir') and ci >= 2:
                add_choir(f, ch, local, dlen, vel=int(min(116, 46 + 20 * (lv - 0.9))))
            if feat.get('brass'):
                add_brass_chord(f, ch, local, dlen, level=lv, inst='brass', octave=0 if ci < 6 else 12 if ci >= 7 and j < 3 else 0)
            # 打击乐
            timp_pat = feat.get('timp')
            if timp_pat:
                add_timpani(f, ch, local, dlen, level=lv, pattern=timp_pat)
            if drums_style:
                add_drums(f, local, dlen, level=lv, style=drums_style)
            # 终章收束
            if feat.get('finale') and j == len(chords) - 1:
                add_choir(f, ch, local, dlen, vel=108)
                add_brass_chord(f, ch, local, dlen, level=2.05, inst='brass', octave=12)
                add_timpani(f, ch, local, dlen, level=2.1, pattern='finale')
                add_cymbal(f, local, 'crash', vel=100)
                add_bell(f, local, notes=(74, 81, 86), inst='bells', vel=70, dur=2.5)
            local += dlen
        # 篇章开头镲片/钟声加强
        if ci in (5, 8):
            add_cymbal(f, start, 'crash', vel=96)
            add_bell(f, start + 0.05, notes=(CHORDS[chords[0][0]]['triad'][0] + 24, CHORDS[chords[0][0]]['triad'][2] + 24), inst='bells', vel=68, dur=2.2)
    dry, tail = f.render(DUR, tail=2.0)
    L, R = master(dry, DUR, fade_in=0.12, fade_out=1.3, target_rms=0.17)
    write_mp3(L, R, 'film-bgm.mp3', 192)
    print(f'film-bgm.mp3: {DUR:.1f}s rms={rms(L,R):.3f}')


# ---------------- 母带与输出 ----------------
def rms(L, R):
    return math.sqrt(float(np.mean(L * L + R * R)) / 2.0)


def master(buf, duration, fade_in=0.0, fade_out=0.0, target_rms=0.16):
    n = int(round(duration * SR))
    x = buf[:n].astype(np.float64).copy()
    if len(x) < n:
        x = np.pad(x, ((0, n - len(x)), (0, 0)))
    L = x[:, 0]
    R = x[:, 1]
    # 去除直流与超低频隆隆声，保留温暖中低频
    try:
        from scipy.signal import butter, sosfiltfilt
        sos = butter(2, 32, btype='highpass', fs=SR, output='sos')
        L = sosfiltfilt(sos, L)
        R = sosfiltfilt(sos, R)
    except Exception:
        pass
    if fade_in > 0:
        ni = min(len(L), int(fade_in * SR))
        L[:ni] *= np.linspace(0, 1, ni) ** 1.2
        R[:ni] *= np.linspace(0, 1, ni) ** 1.2
    if fade_out > 0:
        no = min(len(L), int(fade_out * SR))
        ramp = np.cos(np.linspace(0, math.pi / 2, no)) ** 1.3
        L[-no:] *= ramp
        R[-no:] *= ramp
    peak = max(float(np.max(np.abs(L))), float(np.max(np.abs(R)))) + 1e-9
    L /= peak
    R /= peak
    # 轻量总线提升，若动态过大则温和限制，避免失真
    cur = rms(L, R) + 1e-9
    gain = min(2.6, target_rms / cur)
    L *= gain
    R *= gain
    peak2 = max(float(np.max(np.abs(L))), float(np.max(np.abs(R)))) + 1e-9
    if peak2 > 0.94:
        L = np.tanh(L * 0.95) / math.tanh(0.95)
        R = np.tanh(R * 0.95) / math.tanh(0.95)
    peak3 = max(float(np.max(np.abs(L))), float(np.max(np.abs(R)))) + 1e-9
    L = L / peak3 * 0.90
    R = R / peak3 * 0.90
    return L, R


def write_mp3(L, R, name, bitrate):
    n = len(L)
    stereo = np.empty(n * 2, dtype=np.int16)
    stereo[0::2] = np.clip(L * 32767, -32768, 32767).astype(np.int16)
    stereo[1::2] = np.clip(R * 32767, -32768, 32767).astype(np.int16)
    fd, wav_path = tempfile.mkstemp(suffix='.wav', prefix='cv_music_')
    os.close(fd)
    with wave.open(wav_path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(stereo.tobytes())
    mp3_path = os.path.join(MEDIA, name)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav_path, '-codec:a', 'libmp3lame',
                    '-b:a', f'{bitrate}k', '-ar', str(SR), mp3_path], check=True)
    os.unlink(wav_path)


if __name__ == '__main__':
    os.makedirs(MEDIA, exist_ok=True)
    if not os.path.exists(SOUNDFONT):
        raise SystemExit('缺少 SoundFont: ' + SOUNDFONT)
    gen_global_bgm()
    gen_film_bgm()
