import numpy as np, wave, math

SR = 44100
BEAT = 0.75          # 80 BPM
BAR = 3.0            # 4/4
BARS = 24            # 6 cycles of 4 bars = 72s seamless loop
DUR = BAR * BARS
N = int(round(SR * DUR))
L = np.zeros(N, dtype=np.float64)
R = np.zeros(N, dtype=np.float64)

def midi(m): return 440.0 * 2 ** ((m - 69) / 12.0)

def add(buf_l, buf_r, x, start_s, pan=0.0, gain=1.0):
    # circular add (seamless loop)
    i0 = int(round(start_s * SR)) % N
    n = len(x)
    ang = (pan + 1) * math.pi / 4
    gl = math.cos(ang) * gain * math.sqrt(2)
    gr = math.sin(ang) * gain * math.sqrt(2)
    idx = (i0 + np.arange(n)) % N
    np.add.at(buf_l, idx, x * gl)
    np.add.at(buf_r, idx, x * gr)

def env_adsr(n, a, r):
    t = np.arange(n) / SR
    dur = n / SR
    env = np.ones(n)
    na = min(n, int(a * SR))
    nr = min(n, int(r * SR))
    if na > 0:
        env[:na] = np.sin(np.linspace(0, math.pi / 2, na)) ** 2
    if nr > 0:
        env[-nr:] *= np.cos(np.linspace(0, math.pi / 2, nr)) ** 2
    return env

def pad_voice(freq, dur, detune=0.0, vib=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = freq * (2 ** (detune / 1200.0))
    ph = 2 * math.pi * f * t + vib * np.sin(2 * math.pi * 0.18 * t + freq)
    y = np.sin(ph) * 0.62 + np.sin(2 * ph) * 0.16 + np.sin(3 * ph) * 0.07 + np.sin(0.5 * ph) * 0.10
    return y * env_adsr(n, 0.75, 0.95)

def bass_voice(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * math.pi * freq * t
    y = np.sin(ph) * 0.80 + np.sin(2 * ph) * 0.18 + np.sin(3 * ph) * 0.05
    return y * env_adsr(n, 0.22, 0.75)

def pluck_voice(freq, dur=2.2, bright=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k, amp, inh in [(1, 1.0, 0.0), (2, 0.42, 0.15), (3, 0.22, 0.35), (4, 0.11, 0.6), (5, 0.055, 0.9), (6, 0.03, 1.25)]:
        fk = freq * k * math.sqrt(1 + inh * 0.0004 * k * k)
        if fk > SR * 0.45: continue
        decay = 1.35 + 0.55 * (k - 1) * 1.25 / bright
        y += amp * np.sin(2 * math.pi * fk * t) * np.exp(-t * decay)
    attack = 1 - np.exp(-t * 150)
    y *= attack
    y += 0.10 * np.exp(-t * 8) * np.sin(2 * math.pi * freq * 0.5 * t)
    return y

def bell_voice(freq, dur=3.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, amp, dec in [(1, 1.0, 1.1), (2.01, 0.35, 1.7), (3.02, 0.16, 2.4), (4.15, 0.07, 3.1), (5.43, 0.035, 4.0)]:
        y += amp * np.sin(2 * math.pi * freq * ratio * t) * np.exp(-t * dec)
    return y * (1 - np.exp(-t * 220))

# 和声进行：D - Bm - G - A，循环 6 次
prog = [
    (38, [50, 57, 62, 66, 69]),   # D
    (35, [47, 54, 59, 62, 66]),   # Bm
    (43, [43, 50, 55, 59, 62]),   # G
    (33, [45, 52, 57, 61, 64]),   # A
]
arp_patterns = [
    [0, 1, 2, 3, 4, 3, 2, 1],
    [0, 2, 1, 3, 2, 4, 3, 2],
    [0, 1, 3, 2, 4, 3, 1, 2],
    [0, 2, 3, 4, 3, 2, 1, 0],
]

for bar in range(BARS):
    cyc, pos = divmod(bar, 4)
    root, chord = prog[pos]
    bar_t = bar * BAR

    # 1) 温暖弦乐铺底：左右声道轻微失谐与相位差，形成宽阔声场
    for vi, m in enumerate(chord[:4]):
        f = midi(m)
        dur = BAR + 0.9
        xl = pad_voice(f, dur, detune=-4 * (vi % 2 + 1), vib=0.6 + 0.1 * vi)
        xr = pad_voice(f * 1.0012, dur, detune=4 * (vi % 2 + 1), vib=0.7 + 0.1 * vi)
        add(L, R, xl, bar_t - 0.35, pan=-0.42, gain=0.050)
        add(L, R, xr, bar_t - 0.35, pan=0.42, gain=0.050)

    # 2) 低音弦乐/低音提琴
    bx = bass_voice(midi(root), BAR + 0.25)
    add(L, R, bx, bar_t, pan=0.0, gain=0.125)

    # 3) 竖琴/钢琴式分解和弦
    tones = chord + [chord[1] + 12]
    patt = arp_patterns[(cyc + pos) % len(arp_patterns)]
    for i, idx in enumerate(patt):
        if cyc == 0 and i > 5:   # 开头留白呼吸
            continue
        if i == 3 and pos == 1 and cyc % 2 == 1:  # 偶有休止
            continue
        m = tones[idx % len(tones)]
        if cyc >= 3 and i in (4, 5) and pos == 2:
            m += 12
        tnote = bar_t + i * (BEAT / 2) + (0.012 if i % 2 else 0)
        vel = 0.070 + (0.018 if i in (0, 4) else 0)
        pan = (-0.34 if i % 2 == 0 else 0.34) * (0.7 + 0.3 * (cyc >= 2))
        x = pluck_voice(midi(m), dur=2.3, bright=0.9 + 0.25 * (cyc / 5.0))
        add(L, R, x, tnote, pan=pan, gain=vel)

    # 4) 少量高音钟琴点缀（后段逐渐出现）
    if cyc >= 1 and pos in (1, 3):
        bell_note = [74, 78, 81, 76][(cyc + pos) % 4] if pos == 1 else [86, 83, 81, 88][(cyc + pos) % 4]
        x = bell_voice(midi(bell_note), dur=3.0)
        add(L, R, x, bar_t + 1.5, pan=0.25 if bar % 2 else -0.25, gain=0.030)

    # 5) 弦乐高八度弱声部，随循环推进逐步加入
    if cyc >= 2:
        f = midi(chord[4] if pos != 2 else chord[3])
        xl = pad_voice(f, BAR + 0.5, detune=-6, vib=1.0)
        xr = pad_voice(f * 1.0015, BAR + 0.5, detune=6, vib=1.0)
        add(L, R, xl, bar_t - 0.2, pan=-0.55, gain=0.020)
        add(L, R, xr, bar_t - 0.2, pan=0.55, gain=0.020)

# 6) 合成厅堂混响（循环卷积，确保循环点无缝）
def reverb_ir(seconds, seed, decay):
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * decay)
    # 简单低通，使混响偏暖
    for _ in range(2):
        ir = np.convolve(ir, np.ones(7) / 7, mode='same')
    ir[: int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR))
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    return ir

def circular_convolve(x, ir):
    X = np.fft.rfft(x)
    I = np.fft.rfft(ir, n=len(x))
    return np.fft.irfft(X * I, n=len(x))

irL = reverb_ir(2.2, 1927, 2.6)
irR = reverb_ir(2.2, 2027, 2.6)
wetL = circular_convolve(L, irL)
wetR = circular_convolve(R, irR)
# 交叉混合湿声
L = L + 0.34 * wetL + 0.10 * wetR
R = R + 0.34 * wetR + 0.10 * wetL

# 整体轻微高频柔化与响度归一化
peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
L = L / peak * 0.86
R = R / peak * 0.86

stereo = np.empty(N * 2, dtype=np.int16)
stereo[0::2] = np.clip(L * 32767, -32768, 32767).astype(np.int16)
stereo[1::2] = np.clip(R * 32767, -32768, 32767).astype(np.int16)
with wave.open('/tmp/bgm-origin.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(stereo.tobytes())
print('generated', DUR, 's', 'peak', round(float(peak), 3))
