# proste wlasne rysunki SVG do naglowkow (1000 x 190) i ikonki
import math, random


def stars(n, seed, c='#fff', ymax=110):
    r = random.Random(seed)
    return ''.join('<circle cx="%d" cy="%d" r="%.1f" fill="%s" opacity="%.2f"/>' % (r.randint(10, 990), r.randint(8, ymax), r.uniform(1, 2.6), c, r.uniform(.5, 1)) for _ in range(n))


def hills(c1, c2, c3=None, y=130):
    s = '<path d="M0 %d C120 %d 220 %d 340 %d S560 %d 680 %d S900 %d 1000 %d V190 H0Z" fill="%s"/>' % (y, y - 40, y - 30, y - 5, y + 25, y - 10, y - 50, y - 15, c1)
    s += '<path d="M0 %d C150 %d 260 %d 420 %d S700 %d 820 %d S950 %d 1000 %d V190 H0Z" fill="%s"/>' % (y + 25, y, y + 10, y + 30, y + 5, y + 25, y + 35, y + 15, c2)
    if c3: s += '<path d="M0 %d Q250 %d 500 %d T1000 %d V190 H0Z" fill="%s"/>' % (y + 48, y + 30, y + 45, y + 42, c3)
    return s


def mountains(c1, c2):
    return '<path d="M0 190 L90 95 L150 130 L250 40 L330 120 L400 80 L520 170 L610 70 L690 130 L790 30 L880 110 L940 80 L1000 130 V190Z" fill="%s"/><path d="M250 40 L225 63 L245 70 L262 60 L276 66Z M790 30 L763 58 L782 66 L800 54 L815 62Z" fill="#fff"/><path d="M0 190 L120 140 L260 165 L420 125 L600 170 L760 130 L1000 165 V190Z" fill="%s"/>' % (c1, c2)


def waves(c1, c2, c3, y=120):
    def w(y, c, ph):
        p = 'M0 %d ' % y
        for i in range(10): p += 'q25 %d 50 0 t50 0 ' % (-14 if (i + ph) % 2 else 14)
        return '<path d="%s V190 H0Z" fill="%s"/>' % (p, c)
    return w(y, c1, 0) + w(y + 22, c2, 1) + w(y + 45, c3, 0)


def flower(x, y, r, c, core='#f6c945', stem='#4e7a3a', h=40):
    p = '<path d="M%d %d q4 %d 0 %d" stroke="%s" stroke-width="3" fill="none"/><path d="M%d %d q14 -10 18 -2 q-8 8 -18 2" fill="%s"/>' % (x, y, h // 2, h, stem, x + 1, y + h * 2 // 3, stem)
    for k in range(6):
        a = k * math.pi / 3
        p += '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" transform="rotate(%d %.1f %.1f)" fill="%s"/>' % (x + r * math.cos(a), y + r * math.sin(a), r * .75, r * .5, k * 60, x + r * math.cos(a), y + r * math.sin(a), c)
    return p + '<circle cx="%d" cy="%d" r="%.1f" fill="%s"/>' % (x, y, r * .55, core)


def tree(x, y, s, c='#3f6b45'):
    return '<rect x="%d" y="%d" width="%d" height="%d" fill="#6b4a33"/><path d="M%d %d l%d %d h%dz M%d %d l%d %d h%dz" fill="%s"/>' % (x - 3, y, 6, s * .3, x, y - s, s * .38, s * .62, -s * .76, x, y - s * .6, s * .46, s * .65, -s * .92, c)


def moon(x, y, r, c='#fdf3c8'):
    return '<circle cx="%d" cy="%d" r="%d" fill="%s" opacity=".25"/><circle cx="%d" cy="%d" r="%d" fill="%s"/>' % (x, y, r * 1.5, c, x, y, r, c)


def sun(x, y, r, c='#ffce4a'):
    rays = ''.join('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="5" stroke-linecap="round"/>' % (x + math.cos(a) * r * 1.25, y + math.sin(a) * r * 1.25, x + math.cos(a) * r * 1.6, y + math.sin(a) * r * 1.6, c) for a in [k * math.pi / 6 for k in range(12)])
    return '<circle cx="%d" cy="%d" r="%d" fill="%s"/>%s' % (x, y, r, c, rays)


def hat(x, y, s=1):
    return '<g transform="translate(%d %d) scale(%.2f)"><ellipse cx="0" cy="0" rx="70" ry="12" fill="#1d1a26"/><path d="M-40 -2 L-36 -85 Q0 -98 36 -85 L40 -2 Q0 10 -40 -2Z" fill="#2c2838"/><path d="M-39 -18 Q0 -6 39 -18 L40 -2 Q0 10 -40 -2Z" fill="#8e2f4f"/><ellipse cx="0" cy="-87" rx="36" ry="7" fill="#3d384c"/></g>' % (x, y, s)


def cloud(x, y, s=1, c='#fff', o=.85):
    return '<g transform="translate(%d %d) scale(%.2f)" fill="%s" opacity="%.2f"><ellipse cx="0" cy="0" rx="46" ry="16"/><circle cx="-18" cy="-12" r="18"/><circle cx="12" cy="-18" r="22"/><circle cx="32" cy="-6" r="14"/></g>' % (x, y, s, c, o)


def lighthouse(x, y, s=1, beam=True):
    b = '<path d="M0 -118 L-330 -150 L-330 -90Z M0 -118 L240 -145 L240 -95Z" fill="#fff6c9" opacity=".45"/>' if beam else ''
    return '<g transform="translate(%d %d) scale(%.2f)">%s<path d="M-70 40 Q-40 -10 0 -8 Q45 -8 75 40Z" fill="#5c6470"/><path d="M-20 0 L-14 -100 H14 L20 0Z" fill="#fbf7ee"/><path d="M-18 -30 H18 L16.5 -52 H-16.5Z M-15.3 -78 H15.3 L14 -100 H-14Z" fill="#c8503f"/><rect x="-11" y="-125" width="22" height="25" fill="#ffe27a"/><path d="M-16 -125 L0 -145 L16 -125Z" fill="#8c3a30"/><rect x="-18" y="-102" width="36" height="5" fill="#444"/></g>' % (x, y, s, b)


def boat(x, y, s=1, sail='#fff'):
    return '<g transform="translate(%d %d) scale(%.2f)"><path d="M-45 0 H45 L32 20 H-32Z" fill="#8a5a36"/><rect x="-2" y="-62" width="4" height="62" fill="#6b4a33"/><path d="M4 -60 L40 -8 H4Z" fill="%s"/><path d="M-4 -52 L-28 -8 H-4Z" fill="%s" opacity=".85"/></g>' % (x, y, s, sail, sail)


def heart(x, y, s, c):
    return '<path transform="translate(%d %d) scale(%.2f)" d="M0 8 C-14 -6 -22 4 -10 16 L0 26 L10 16 C22 4 14 -6 0 8Z" fill="%s"/>' % (x, y, s, c)


def curtain():
    s = '<path d="M0 0 H1000 V26 ' + ''.join('q-25 26 -50 0 ' for _ in range(20)) + 'Z" fill="#a82f3c"/>'
    for x, d in ((0, 1), (1000, -1)):
        for k in range(4): s += '<path d="M%d 0 Q%d 100 %d 190 H%d Q%d 90 %d 0Z" fill="%s"/>' % (x + d * k * 28, x + d * (k * 28 + 34), x + d * (k * 20 + 6), x + d * (k * 20 + 24), x + d * (k * 28 + 48), x + d * (k * 28 + 28), '#c23b48' if k % 2 else '#a82f3c')
    return s


def comet(x, y):
    return '<path d="M%d %d L%d %d L%d %d Z" fill="#ffb14a" opacity=".55"/><path d="M%d %d L%d %d L%d %d Z" fill="#ffe08a" opacity=".7"/><circle cx="%d" cy="%d" r="24" fill="#f25c3a"/><circle cx="%d" cy="%d" r="15" fill="#ffd36b"/>' % (x - 8, y + 22, x + 300, y - 100, x + 8, y - 22, x - 5, y + 14, x + 210, y - 70, x + 5, y - 14, x, y, x, y)


def bottle(x, y):
    return '<g transform="translate(%d %d) rotate(-24)"><rect x="-60" y="-19" width="92" height="38" rx="16" fill="#bfe3d9" opacity=".9"/><rect x="28" y="-9" width="32" height="18" rx="4" fill="#bfe3d9"/><rect x="56" y="-8" width="13" height="16" rx="3" fill="#a9764a"/><rect x="-44" y="-9" width="58" height="18" rx="6" fill="#fff8e4"/><path d="M-36 -3 h40 M-36 3 h30" stroke="#9c8f70" stroke-width="2"/></g>' % (x, y)


def notes(x, y, c):
    def n(x, y, r): return '<g transform="translate(%d %d) rotate(%d)"><ellipse cx="0" cy="0" rx="9" ry="7" fill="%s"/><path d="M8 0 V-38 q16 4 14 20" stroke="%s" stroke-width="4" fill="none"/></g>' % (x, y, r, c, c)
    return n(x, y, -8) + n(x + 70, y - 30, 10) + n(x + 150, y - 12, -4) + n(x + 225, y - 48, 12)


def tent(x, y, c='#d08b3e'):
    return '<path d="M%d %d l45 -62 l45 62z" fill="%s"/><path d="M%d %d l14 -36 l14 36z" fill="#5a3b22"/>' % (x, y, c, x + 31, y)


def sky(a, b):
    return '<defs><linearGradient id="SK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient></defs><rect width="1000" height="190" fill="url(#SK)"/>' % (a, b)


SC = {}
SC['okladka'] = sky('#f7d9a8', '#fbeedd') + sun(840, 62, 34) + cloud(560, 48, 1) + hills('#9cc28a', '#78a86c', '#5d8f58', 125) + flower(90, 128, 9, '#d8578f') + flower(140, 138, 8, '#fff') + flower(915, 135, 9, '#7a5bb0') + flower(870, 142, 8, '#f29b52') + tree(700, 140, 60) + tree(740, 146, 46)
SC['kapelusz'] = sky('#cfe3f2', '#eef3e4') + cloud(640, 46, .9) + cloud(720, 26, .6) + cloud(560, 74, .5) + hills('#a8c98f', '#7fae6d', '#659a58') + hat(850, 150, .95) + cloud(850, 44, .55) + flower(110, 140, 8, '#8d63b8') + flower(150, 146, 7, '#fff')
SC['randki'] = sky('#473a72', '#c77f9d') + stars(45, 3) + moon(820, 58, 34) + hills('#4d5a83', '#3c4a6e', '#2f3c58') + heart(640, 40, 1, '#ff8fb0') + heart(690, 72, .7, '#ffb3c8') + heart(600, 82, .6, '#ffd0dd') + flower(930, 138, 9, '#f6a3c0') + flower(890, 146, 8, '#fff')
SC['zima'] = sky('#274060', '#9fc3d9') + stars(60, 5) + sun(820, 120, 34, '#ffb84d') + hills('#d7e6ef', '#eef5f9', '#ffffff') + tree(640, 148, 66, '#37596a') + tree(690, 152, 48, '#4a6f80') + '<g transform="translate(930 158)"><path d="M-16 8 L16 0 M-16 0 L16 8" stroke="#6b4a33" stroke-width="6"/><path d="M0 0 C-18 -14 -4 -22 -4 -38 C10 -26 18 -14 0 0Z" fill="#ff8a2b"/><path d="M0 0 C-9 -8 -2 -14 0 -22 C6 -14 8 -8 0 0Z" fill="#ffd75e"/></g>'
SC['kometa'] = sky('#3a1f3d', '#e0683c') + stars(50, 8, '#ffe9c4', 90) + comet(700, 92) + mountains('#4a2f3f', '#2f2230')
SC['bukiety'] = sky('#e4f1d4', '#fdfaea') + hills('#b7d394', '#93bd70', '#78a759', 140) + ''.join(flower(x, y, r, c) for x, y, r, c in [(560, 110, 13, '#d8578f'), (620, 92, 15, '#f2b13c'), (680, 112, 12, '#7a5bb0'), (740, 88, 16, '#e8674f'), (800, 108, 13, '#fff'), (860, 90, 15, '#2c8fb3'), (915, 114, 12, '#d8578f'), (960, 98, 12, '#f2b13c')])
SC['teatr'] = sky('#2c2340', '#6b4a66') + '<path d="M300 0 L560 190 H900 L460 0Z" fill="#ffe9a8" opacity=".22"/>' + '<rect x="0" y="160" width="1000" height="30" fill="#7a5233"/>' + ''.join('<rect x="%d" y="160" width="2" height="30" fill="#5e3e26"/>' % x for x in range(0, 1000, 62)) + flower(640, 122, 12, '#f29b52') + flower(720, 126, 11, '#d8578f') + flower(800, 120, 12, '#f2d13c') + curtain()
SC['zielnik'] = sky('#f1e4c6', '#faf3e0') + '<g transform="translate(640 22) rotate(3)"><rect width="140" height="150" fill="#fffdf6" stroke="#cdb98c" stroke-width="3"/></g><g transform="translate(800 18) rotate(-4)"><rect width="140" height="150" fill="#fffdf6" stroke="#cdb98c" stroke-width="3"/></g>' + flower(708, 70, 15, '#5a7fc0', h=75) + flower(868, 66, 15, '#d8578f', h=78) + '<path d="M840 150 h70 M675 160 h70" stroke="#8b7a55" stroke-width="3"/>'
SC['list'] = sky('#8fb7c9', '#dbe9e6') + cloud(620, 40, 1.1, '#eef4f4') + cloud(330, 30, .8, '#eef4f4') + lighthouse(900, 128, .75) + waves('#5f97ac', '#4a8199', '#356a84') + bottle(700, 150)
SC['list2'] = sky('#8fb7c9', '#dbe9e6') + cloud(520, 92, 1, '#eef4f4') + cloud(900, 84, .9, '#eef4f4') + waves('#5f97ac', '#4a8199', '#356a84') + bottle(700, 146)
SC['wyspy'] = sky('#9fd0e6', '#fdf0cf') + sun(690, 52, 26) + '<path d="M760 130 q60 -50 130 0z" fill="#7fae6d"/><path d="M520 128 q40 -30 90 0z" fill="#93bd70"/>' + lighthouse(835, 100, .62, False) + waves('#6fb3cb', '#4f9ab8', '#377f9e', 122) + boat(660, 140, .8) + boat(950, 160, .55, '#f7d9a8')
SC['melodia'] = sky('#33365f', '#8f86b3') + stars(50, 11) + moon(520, 46, 24) + mountains('#4a4d7a', '#33365a') + tent(880, 178) + notes(600, 108, '#ffe9a8')
SC['rok'] = ''.join('<rect x="%d" width="250" height="190" fill="%s"/>' % (k * 250, c) for k, c in enumerate(['#dff0cf', '#fdeeb3', '#f3d3ae', '#dbe8f2'])) + hills('#ffffff55', '#ffffff66', None, 140) + flower(350, 110, 14, '#d8578f') + flower(410, 120, 12, '#7a5bb0') + sun(600, 70, 30) + tree(660, 160, 70, '#c96f32') + tree(720, 165, 52, '#d8a13a') + tree(860, 160, 70, '#6f93a8') + ''.join('<circle cx="%d" cy="%d" r="4" fill="#fff"/>' % (760 + (k * 53) % 230, 15 + (k * 37) % 140) for k in range(26))
SC['gabinet'] = sky('#e9dff0', '#f7f1e6') + '<rect y="160" width="1000" height="30" fill="#b48a66"/><g transform="translate(640 95)"><path d="M0 70 V30 q0 -22 24 -22 h30 q12 0 14 22 l120 6 q22 2 22 26 v8z" fill="#6d5a9c"/><rect x="8" y="66" width="10" height="16" fill="#4a3b2a"/><rect x="190" y="66" width="10" height="16" fill="#4a3b2a"/><path d="M22 14 q30 -10 42 14 l-14 12 q-20 -12 -34 -6z" fill="#f2d7a0"/></g>' + '<g transform="translate(930 60)"><rect x="-26" y="-34" width="52" height="64" rx="4" fill="#7a5233"/><circle r="19" fill="#fffaf0"/><path d="M0 0 V-12 M0 0 L9 6" stroke="#333" stroke-width="3"/><rect x="-3" y="30" width="6" height="36" fill="#7a5233"/><circle cy="70" r="9" fill="#d9a441"/></g>' + cloud(560, 48, .7, '#fff', .9) + cloud(620, 26, .4, '#fff', .9)
SC['maszyna'] = sky('#2b4a57', '#8fb0a8') + stars(40, 21) + ''.join('<g transform="translate(%d %d)"><circle r="%d" fill="none" stroke="%s" stroke-width="%d" stroke-dasharray="%d %d"/><circle r="%d" fill="%s"/></g>' % (x, y, r, c, w, d, d, r * .62, c2) for x, y, r, c, w, d, c2 in [(650, 110, 56, '#c99a4a', 16, 14, '#e6c98a'), (760, 66, 38, '#a8703a', 12, 10, '#d8a970'), (835, 130, 44, '#c99a4a', 14, 12, '#e6c98a'), (925, 80, 46, '#8c8f96', 14, 12, '#d5d8dc')]) + '<path d="M650 110 V78 M650 110 L672 124" stroke="#3a2c18" stroke-width="5"/><path d="M925 80 V54 M925 80 L905 88" stroke="#333" stroke-width="4"/>'
SC['sen'] = sky('#1f2a52', '#6f6aa6') + stars(80, 33) + moon(860, 64, 36) + '<circle cx="846" cy="56" r="32" fill="#2b3564"/>' + cloud(620, 120, 1.2, '#cfd0ee', .6) + cloud(760, 150, 1.4, '#cfd0ee', .5) + cloud(930, 150, 1.2, '#cfd0ee', .55)
SC['latarnie'] = sky('#1b2440', '#55607f') + stars(60, 17) + moon(150, 46, 22) + '<circle cx="610" cy="150" r="70" fill="#ffe9a8" opacity=".18"/><circle cx="610" cy="150" r="34" fill="#ffe9a8" opacity=".25"/>' + lighthouse(900, 110, .7, False) + waves('#34507a', '#2a4266', '#1f3352', 132) + '<path d="M470 170 C468 120 492 96 520 96 C548 96 566 122 562 170 Z" fill="#2a2f3a"/><circle cx="505" cy="122" r="4" fill="#fff"/><circle cx="527" cy="122" r="4" fill="#fff"/>' + '<g transform="translate(610 150)"><rect x="-8" y="-14" width="16" height="22" rx="3" fill="#3a2a1a"/><rect x="-5" y="-11" width="10" height="15" fill="#ffd25a"/><path d="M-6 -14 q6 -9 12 0" stroke="#3a2a1a" stroke-width="2" fill="none"/></g>'
# nowe gry (2026-11-28)
def plank(x, y):
    return '<rect x="%d" y="%d" width="6" height="60" fill="#6b4a33"/><rect x="%d" y="%d" width="70" height="30" rx="3" fill="#f3e6c4" stroke="#6b4a33" stroke-width="2"/><path d="M%d %d h50 M%d %d h36" stroke="#8c2f3b" stroke-width="3"/>' % (x, y, x - 32, y - 26, x - 22, y - 16, x - 22, y - 6)
def lamp(x, y, s=1):
    return '<g transform="translate(%d %d) scale(%.2f)"><circle cx="0" cy="-20" r="40" fill="#ffe9a8" opacity=".25"/><rect x="-10" y="-34" width="20" height="26" rx="5" fill="#ffe27a" stroke="#6b4a33" stroke-width="3"/><path d="M-14 -8 h28 M-8 -34 q8 -14 16 0" stroke="#6b4a33" stroke-width="3" fill="none"/></g>' % (x, y, s)
def beads(x, y, n, c):
    return ''.join('<circle cx="%d" cy="%.1f" r="%d" fill="%s" stroke="#fff" stroke-width="1.5"/>' % (x + k * 26, y + 12 * math.sin(k * .7), 8 + (k % 3) * 2, c[k % len(c)]) for k in range(n))
def snowflakes(n, seed):
    r = random.Random(seed)
    return ''.join('<circle cx="%d" cy="%d" r="%.1f" fill="#fff" opacity=".85"/>' % (r.randint(0, 990), r.randint(10, 150), r.uniform(1.5, 4)) for _ in range(n))
SC['powodz'] = sky('#5a6f86', '#a9bfcf') + cloud(500, 40, 1.2, '#d8e2ea') + cloud(760, 30, 1, '#d8e2ea') + tree(560, 120, 60, '#355a48') + tree(620, 118, 74, '#2e4f3f') + waves('#6f93ad', '#5a7f9b', '#466b88', 118) + boat(820, 140, .7) + flower(700, 116, 10, '#5aa7e8')
SC['park'] = sky('#f4c98a', '#f9e6c0') + sun(880, 120, 28, '#ffb84d') + hills('#9cc28a', '#78a86c', '#5d8f58', 135) + plank(560, 110) + plank(680, 120) + plank(800, 106) + tree(940, 150, 70)
SC['pamietnik'] = sky('#f1e4c6', '#faf3e0') + '<g transform="translate(620 40)"><path d="M0 10 q80 -18 160 0 v120 q-80 -18 -160 0z" fill="#fffdf6" stroke="#8a4f2f" stroke-width="4"/><path d="M160 10 q80 -18 160 0 v120 q-80 -18 -160 0z" fill="#fffdf6" stroke="#8a4f2f" stroke-width="4"/><path d="M20 40 h120 M20 60 h110 M20 80 h120 M180 40 h120 M180 60 h100 M180 80 h120" stroke="#b9a27c" stroke-width="3"/></g>' + boat(560, 160, .6)
SC['listopad'] = sky('#6b6b7a', '#b9b6ae') + cloud(560, 50, 1.2, '#d6d3cc') + cloud(820, 40, 1, '#d6d3cc') + hills('#8b8a72', '#76765f', '#626350', 140) + tree(640, 150, 70, '#5b5a48') + tree(700, 154, 50, '#6e6a50') + '<rect x="840" y="80" width="90" height="70" fill="#a95a4a"/><path d="M830 82 L885 40 L940 82Z" fill="#6b3a30"/><rect x="872" y="112" width="18" height="38" fill="#3a2a22"/>'
SC['wyprawa'] = sky('#3a1f3d', '#f0a060') + stars(30, 41, '#ffe9c4', 80) + comet(620, 60) + mountains('#7a4a3a', '#4f3028') + tent(880, 182, '#c8903e')
SC['goscie'] = sky('#25395a', '#9fbad0') + stars(40, 45) + moon(840, 50, 26) + snowflakes(40, 46) + hills('#dce8f0', '#eef5f9', '#ffffff') + tree(620, 150, 64, '#37596a') + '<rect x="740" y="110" width="80" height="50" fill="#6b4a66"/><path d="M730 112 L780 74 L830 112Z" fill="#4a3048"/><rect x="770" y="126" width="16" height="16" fill="#ffe27a"/>'
SC['przyjecie'] = sky('#d9ecf4', '#fbf6e6') + cloud(600, 40, .9) + hills('#b7d394', '#93bd70', '#78a759', 140) + ''.join(flower(560 + 60 * i, 100 + 16 * j, 10, c) for i, c in enumerate(['#d8578f', '#f2b13c', '#7a5bb0', '#e8674f', '#2c8fb3', '#fff']) for j in range(2)) + '<rect x="900" y="120" width="80" height="8" fill="#8a5a36"/><path d="M910 128 v30 M970 128 v30" stroke="#6b4a33" stroke-width="5"/>'
SC['perly'] = sky('#3e4d6a', '#e9d9c8') + cloud(560, 40, 1, '#c9cdd8') + hills('#93bd70', '#78a759', '#5d8f58', 140) + beads(560, 150, 16, ['#f4e7e0', '#e7c1cf', '#c8506e', '#fff'])
SC['pary'] = sky('#2b2340', '#a06aa0') + stars(30, 51) + '<path d="M520 52 Q760 110 1000 52" stroke="#3a2a22" stroke-width="2" fill="none"/>' + ''.join(lamp(x, 82 + (i % 2) * 10, .8) for i, x in enumerate(range(560, 1000, 80))) + '<rect y="160" width="1000" height="30" fill="#7a5233"/>' + heart(700, 120, .8, '#ff8fb0') + heart(820, 126, .7, '#ffd0dd')
SC['buka'] = sky('#141a30', '#3b4a6a') + stars(60, 55) + lighthouse(900, 110, .65, False) + waves('#2f4466', '#253a5a', '#1b2d4a', 136) + '<ellipse cx="640" cy="150" rx="90" ry="12" fill="#cfe3f2" opacity=".5"/><path d="M600 150 C598 100 620 74 646 74 C672 74 690 100 686 150 Z" fill="#20242e"/><circle cx="632" cy="98" r="6" fill="#fff"/><circle cx="656" cy="98" r="6" fill="#fff"/><circle cx="632" cy="99" r="2.5" fill="#111"/><circle cx="656" cy="99" r="2.5" fill="#111"/>' + lamp(760, 150, 1)
SC['przepowiednie'] = sky('#2c2340', '#a0607a') + stars(50, 61) + moon(560, 50, 22) + ''.join('<path d="M%d 160 l40 -70 l40 70z" fill="%s"/><rect x="%d" y="140" width="80" height="20" fill="%s"/>' % (x, c, x, c2) for x, c, c2 in [(660, '#7a4a6a', '#5a3550'), (760, '#6d5a9c', '#4d3f70'), (860, '#3a6b70', '#2a4f52')]) + '<circle cx="805" cy="62" r="20" fill="#cfd0ee" opacity=".7"/><rect y="160" width="1000" height="30" fill="#5a4033"/>'
SC['wyrocznia'] = sky('#e98a4a', '#f7dca0') + sun(560, 60, 30, '#fff1c2') + '<path d="M0 150 Q160 118 330 146 T660 140 T1000 150 V190 H0Z" fill="#d9a45e"/>' + '<path d="M600 158 Q760 70 960 158Z" fill="#c4863f"/><path d="M640 158 Q760 96 920 158Z" fill="#b5762f"/>' + ''.join('<rect x="%d" y="%d" width="16" height="9" fill="#7a4a22" opacity=".55"/>' % (708 + 22 * i, 120 + 13 * j) for i in range(5) for j in range(3)) + '<path d="M0 172 Q250 158 500 174 T1000 170 V190 H0Z" fill="#e6b873"/>' + tent(560, 176, '#f2e6cf') + '<g transform="translate(470 172)"><path d="M0 0 V-58" stroke="#6b4a2a" stroke-width="5"/><path d="M0 -58 q-26 -4 -40 10 M0 -58 q-24 -16 -38 -10 M0 -58 q22 -14 38 -8 M0 -58 q26 0 36 14 M0 -58 q4 -20 -4 -30" stroke="#4f6b3a" stroke-width="6" fill="none"/></g>' + '<g transform="translate(905 92)"><ellipse rx="16" ry="9" fill="#fff6e0" stroke="#5a3a1a" stroke-width="3"/><circle r="5" fill="#5a3a1a"/></g>'
SC['pomoc'] = sky('#f7e9d2', '#fdf7ea')


def scene(k):
    return '<svg class="sc" viewBox="0 0 1000 190" preserveAspectRatio="xMidYMax slice">%s</svg>' % SC[k].replace('SK', 'SK' + k)


# ikony symboli All In
def ico(k):
    d = {'F': '<rect x="4" y="2" width="12" height="16" rx="2" fill="#6a3f98"/>', 'B': '<rect x="4" y="2" width="12" height="16" rx="2" fill="#fff" stroke="#555" stroke-width="1.5"/>',
         'W': '<rect x="4" y="2" width="12" height="16" rx="2" fill="#fff" stroke="#555" stroke-width="1.5"/><path d="M6 8h7l-2-2m2 2l-2 2M14 13H7l2-2m-2 2l2 2" stroke="#6a3f98" stroke-width="1.4" fill="none"/>',
         'n': '<path d="M5 18V9q0-2 1.500-2t1.500 2V4q0-1.500 1.300-1.500T10.600 4v4V5q0-1.300 1.300-1.300T13.200 5v4V6.500q0-1.200 1.200-1.200t1.200 1.200V13q0 5-5 5z" fill="#e8b98a" stroke="#7a5233"/>',
         'M': '<circle cx="10" cy="10" r="8" fill="#e6b84a" stroke="#9a7420"/><path d="M8 6l4 4-4 4" stroke="#6b4e10" stroke-width="1.6" fill="none"/>',
         'S': '<path d="M10 10q2-1 2 1t-3 2-4-3 3-5 7 1 2 7-6 5" stroke="#2c6f8f" stroke-width="2" fill="none"/>',
         'O': '<path d="M1 10q9-10 18 0q-9 10-18 0z" fill="#fff" stroke="#333" stroke-width="1.3"/><circle cx="10" cy="10" r="3.6" fill="#2c8f6f"/>'}
    return '<svg class="ico" viewBox="0 0 20 20">%s</svg>' % d[k]


def cover_scene():
    s = '<defs><linearGradient id="CV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c98a"/><stop offset="1" stop-color="#fbeedd"/></linearGradient></defs><rect width="1000" height="390" fill="url(#CV)"/>' + sun(800, 110, 48) + cloud(560, 70, 1.3) + cloud(900, 50, .8)
    s += '<g transform="translate(0 120)">' + mountains('#c9b3a0', '#d9c6ae') + '</g><rect y="300" width="1000" height="90" fill="#9cc28a"/><g transform="translate(0 150)">' + hills('#a9c995', '#84b076', None, 130) + '</g>'
    s += '<path d="M0 372 C200 340 360 360 520 352 S820 330 1000 356 V390 H0Z" fill="#5d8f58"/>' + tree(700, 330, 92) + tree(760, 340, 70) + tree(655, 338, 60) + lighthouse(930, 262, .5, False) + tent(520, 338)
    s += '<path d="M560 390 C620 350 700 372 780 352 S900 340 1000 372 V390Z" fill="#6fb3cb"/>' + boat(880, 366, .6)
    s += ''.join(flower(x, y, r, c) for x, y, r, c in [(50, 330, 12, '#d8578f'), (100, 342, 10, '#fff'), (150, 328, 12, '#7a5bb0'), (205, 340, 11, '#f29b52'), (260, 334, 10, '#2c8fb3'), (310, 344, 11, '#d8578f')])
    return '<svg class="sc" viewBox="0 0 1000 390" preserveAspectRatio="xMidYMax slice">%s</svg>' % s
