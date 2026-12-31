import type {
  WorldIllustration,
  WorldComposition,
} from '../../../../../types/worldSceneIllustration';
import {
  arc,
  aura,
  bezier,
  carry,
  clamp4,
  event,
  flow,
  frame,
  gate,
  gear,
  held,
  ice2,
  ink2,
  item2,
  landmark,
  mix2,
  off,
  oval2,
  paintProp,
  part,
  pitch2,
  propScale,
  pulse,
  relic,
  ribbon2,
  route,
  scatter,
  slit,
  spark,
  standAt,
  story,
  tau,
  tether,
  veil,
  warm,
  waterRing,
} from '../shared/drawing';

function riverBank(site) {
  const bank = site.bank,
    shore2 = bank.water(0, 0),
    inner = bank.water(0, 0.6),
    width = Math.hypot(inner[0] - shore2[0], inner[1] - shore2[1]) / 0.6;
  const fraction = Math.min(0.49, 0.12 / Math.max(0.01, width));
  return {
    ...site,
    wetCentre: fraction,
    project(f, l, wet = false) {
      const along = Math.max(-5.8, Math.min(5.8, l * 13 + f * 4)),
        lip = bank.water(along, 0),
        inside = bank.water(along, 0.6);
      if (wet) return bank.water(along, Math.max(0.07, Math.min(0.83, fraction + f * 0.21)));
      const dist = Math.hypot(inside[0] - lip[0], inside[1] - lip[1]) || 1,
        offset4 = 0.037 + 0.055 * (0.5 - f);
      return [
        lip[0] - ((inside[0] - lip[0]) * offset4) / dist,
        lip[1] - ((inside[1] - lip[1]) * offset4) / dist,
      ];
    },
  };
}
function jadeGate(g: WorldComposition, c, open, t) {
  gate(g, c, open, t);
}
const keeperGear = (g, s) => {
  held(g, s, 0, 'pairedSeal', 0.021);
  held(g, s, 1, 'seaPearl', 0.017);
};
export const westRiverAscensionArt: WorldIllustration = story({
  prepareSite: riverBank,
  gear: keeperGear,
  stage(a, s) {
    const center2 = s.point('C', true),
      fish = a[2],
      spirit = a[3];
    const open = s.window(0.1, 0.78, 5.48, 5.87);
    veil(fish, open);
    fish.size = 0.87;
    const turn = s.at(3, 3.63) * (1 - s.at(3.66, 4.05)),
      hop = Math.sin(Math.PI * part(s.p, 5.1, 5.88));
    fish.h = Math.max(0, 0.045 * turn + 0.097 * hop);
    fish.sword = void 0;
    const x = center2[0] + 0.018 * Math.sin(s.t * 0.8);
    if (s.p > 4.6) {
      const y = center2[1] - 0.08 * hop;
      standAt(s, 2, [x, y], s.at(4.6, 5.26));
    }
    const rise = s.window(5.57, 6.14, 8.67, 9.58);
    veil(spirit, rise);
    spirit.size = 0.76 + 0.22 * rise;
    const path = s.at(5.57, 9.02),
      swim = landmark(s.site, 'bank').water(
        3.5 * Math.sin(path * tau),
        Math.min(0.86, landmark(s.site, 'wetCentre') + 0.23 * Math.sin(path * Math.PI)),
      ),
      p = [
        swim[0],
        swim[1] * pitch2 - 0.074 * Math.sin(Math.PI * path) - 0.016 * (1 - s.at(8.2, 9.3)),
      ];
    standAt(s, 3, p, 1);
    spirit.sword = void 0;
    spirit.noGroundShadow = true;
  },
  draw(g, s) {
    const c = s.point('C', true),
      seal = s.hand(s.cast.invoker),
      pearl2 = s.hand(s.cast.sage),
      rise = s.window(1.12, 2, 7.5, 8.54);
    const left = off(c, -0.038, 0),
      right = off(c, 0.038, 0),
      stone2 = arc(seal, left, s.at(0.75, 1.73), 0.024),
      gem = arc(pearl2, right, s.at(1.05, 2.1), 0.019);
    relic(g, 'pairedSeal', mix2(stone2, seal, s.at(8.26, 9.3)), 0.021);
    relic(g, 'seaPearl', mix2(gem, pearl2, s.at(8.33, 9.36)), 0.017);
    jadeGate(g, c, rise * (1 - 0.4 * s.window(3.28, 3.65, 4.28, 4.71)), s.t);
    const force = s.window(2.45, 3.03, 3.52, 3.93) + s.window(4.73, 5.21, 5.8, 6.27);
    if (force > 1e-3) {
      g.save();
      g.globalAlpha *= force * 0.71;
      bezier(
        g,
        seal,
        off(mix2(seal, stone2, 0.32), 0, -0.012),
        off(mix2(seal, stone2, 0.7), 0, -7e-3),
        stone2,
        '#cce2b2',
        19e-4,
      );
      bezier(
        g,
        pearl2,
        off(mix2(pearl2, gem, 0.38), 0, -0.011),
        off(mix2(pearl2, gem, 0.74), 0, -9e-3),
        gem,
        '#97d2ce',
        18e-4,
      );
      g.restore();
    }
    waterRing(g, c, part(s.p, 0.93, 2.2), 0.078);
    waterRing(g, s.foot(s.cast.fish), part(s.p, 0.04, 0.9), 0.035);
    for (const at3 of [3.58, 5.45, 6.15, 8.93]) waterRing(g, c, part(s.p, at3, at3 + 0.75), 0.072);
    if (s.p > 5.28 && s.p < 6.22) {
      const q = off(c, 5e-3, -0.077);
      aura(g, q, 0.055, '#a7dcbe', Math.sin(Math.PI * part(s.p, 5.28, 6.22)));
      scatter(g, q, part(s.p, 5.53, 6.23), ice2, 9, 0.073);
    }
    if (s.p > 6.3 && s.p < 8.6) {
      const head = s.foot(s.cast.riverSpirit);
      for (let j = 1; j < 5; j++) {
        const q = off(head, -6e-3 * j, 14e-4 * j * j);
        oval2(g, q, 36e-4 - 5e-4 * j, 28e-4 - 4e-4 * j, '#b9d6c2');
      }
    }
  },
});
const breachGear = (g, s) => {
  held(g, s, 1, 'seal', 0.021);
  if (s.returning) held(g, s, 0, 'star', 0.014);
};
export const westBrassDoorArt: WorldIllustration = story({
  gear: breachGear,
  stage(a, s) {
    const b = a[2],
      gate2 = s.point('C'),
      u = s.window(2.65, 3.4, 7.55, 8.25);
    veil(b, u);
    b.size = 0.68 + 0.28 * u;
    const contact = s.window(2.52, 2.86, 3.05, 3.62) + s.window(7.36, 7.88, 8.45, 8.65);
    standAt(s, 2, off(gate2, -4e-3, -0.012), clamp4(contact));
  },
  terrain(g, s) {
    slit(g, off(s.point('C'), 0, -0.036), s.window(1.2, 2.44, 7.8, 8.68), -0.24, '#e6b47e');
  },
  draw(g, s) {
    const c = s.point('C');
    const seal = mix2(
      arc(s.hand(s.cast.calligrapher), c, s.at(0.58, 1.61), 0.024),
      s.hand(s.cast.calligrapher),
      s.at(8.12, 9.27),
    );
    relic(g, 'seal', seal, 0.021, -0.2 * s.at(0.58, 1.61));
    if (s.p > 1.58 && s.p < 2.67) scatter(g, c, part(s.p, 1.6, 2.64), warm, 13, 0.08);
    if (s.p > 3.25 && s.p < 7.86) {
      const beast = s.foot(s.cast.beast),
        collar = off(beast, 0, -0.027 * propScale);
      const bind = s.at(5.45, 6.68);
      if (bind > 0) {
        const cord2 = mix2(s.hand(s.cast.calligrapher), collar, bind);
        tether(g, s.hand(s.cast.calligrapher), cord2, s.at(6.1, 7.33), '#d2b191', 2e-3);
        paintProp(g, 'collar', cord2, 0.019 * bind, 0, 9e-3 * bind);
      }
    }
    if (s.p > 7.76) {
      const shard2 = arc(off(c, 0, -0.036), off(c, -0.027, 5e-3), s.at(7.76, 8.37), 0.032);
      const final = arc(shard2, s.hand(s.cast.hunter), s.at(8.6, 9.51), 0.012);
      relic(g, 'star', final, 0.014 * Math.min(1, s.at(7.76, 8.1) * 2));
    }
  },
});
function shore(s, l, wet = 0) {
  const [x, z] = landmark(s.site, 'bank').water(Math.max(-5.8, Math.min(5.8, l)), clamp4(wet));
  return [x, z * pitch2];
}
function native(s) {
  return s.site.featureGround ?? s.point('C');
}
function under(s) {
  return s.site.inside ?? s.point('N');
}
function creature(s, i, p, arrival, withdraw) {
  const a = s.actors[i],
    w = s.window(arrival, arrival + 0.44, withdraw, withdraw + 0.47);
  veil(a, w);
  const hold = 1 - s.at(arrival + 0.26, arrival + 0.75) + s.at(withdraw - 0.38, withdraw + 0.08);
  if (hold > 0) standAt(s, i, p, clamp4(hold));
}
const land = event;
export const westLotusFerryArt: WorldIllustration = land('water', {
  gear: gear([0, 'lotus', 0.021]),
  stage(a, s) {
    const journey = s.window(1.81, 2.65, 6.19, 7.01);
    if (!journey) return;
    const q = lotusRide(s);
    a[1].h *= 1 - journey;
    standAt(s, 1, off(q, 0, -8e-3 - 0.012 * Math.sin(Math.PI * s.at(1.93, 2.77))), journey);
    a[1].noGroundShadow = true;
  },
  terrain(g, s) {
    const h = s.hand(s.cast.weaver),
      q = lotusRide(s),
      growth = s.window(0.94, 2.4, 6.66, 7.85),
      land2 = route(s, h, [0.58, 1.38, q, 0.023], [6.85, 8.32, h, 0.027]);
    const swell = s.window(3.12, 3.91, 4.58, 5.42),
      tilt = (s.v === 1 ? 0.31 : s.v === 2 ? -0.39 : 0.08) * swell;
    item2(g, 'lotus', land2, 0.021 + 0.055 * growth * (1 - (s.v === 2 ? 0.32 : 0) * swell), tilt);
    frame(g, 'prop-petals', land2, s.at(1.14, 2.95), 0.174, growth);
    if (s.v === 1 && swell > 0) {
      const fragment = route(
        s,
        land2,
        [3.11, 3.85, shore(s, -4, 0.29), 0.021],
        [4.23, 5.43, land2, 0.027],
      );
      relic(g, 'bud', fragment, 0.016 * swell);
    }
    if (growth > 0.15) {
      for (let i = 0; i < 3; i++) waterRing(g, q, (s.t * 0.37 + i / 3) % 1, 0.04 * growth, ice2);
    }
  },
  draw(g, s) {
    if (s.p > 3.31 && s.p < 6.4) {
      const q = lotusRide(s),
        w = s.window(3.31, 3.85, 5.75, 6.4);
      g.save();
      g.globalAlpha *= w;
      ribbon2(g, s.hand(s.cast.weaver), q, s.t * 0.7, '#a6cfad');
      g.restore();
    }
  },
});
function lotusRide(s) {
  const u = s.at(2.2, 5.98),
    wind = Math.sin(Math.PI * u),
    drift = [-0.21, 0.16, 0.31][s.v] * wind,
    progress2 = clamp4(0.09 + 0.42 * wind + drift);
  return shore(s, -3.8 + 7.2 * u, progress2);
}
export const westHornInTheBarkArt: WorldIllustration = land('forest', {
  gear(g, s) {
    carry(g, s, 1, 'root', 0.019);
    if (s.returning && s.variant !== 2) carry(g, s, 0, 'horn', 0.024);
  },
  stage(a, s) {
    creature(s, 2, under(s), 1.4, 7.36);
    if (s.p > 3.6 && s.p < 5.38)
      standAt(s, 2, off(native(s), -6e-3, 0.01), s.window(3.65, 4.34, 4.74, 5.38));
  },
  draw(g, s) {
    const root = native(s),
      stag = s.foot(s.cast.grazer),
      head = off(
        stag,
        s.cast.grazer.vx < 0 ? -0.019 * propScale : 0.019 * propScale,
        -0.048 * propScale,
      ),
      hand = s.hand(s.cast.hunter),
      offering = s.hand(s.cast.sage);
    let antler = route(
      s,
      head,
      [4.39, 4.97, off(root, [0.042, -0.047, 0.014][s.v], 0.024), 0.046],
      [5.62, 6.8, hand, 0.012],
      [7, 7.59, s.v === 2 ? head : hand, 0.015],
    );
    if (s.v === 1 && s.p > 4.5 && s.p < 6.5) ribbon2(g, root, antler, s.t * 0.83, '#b09a6d', 14e-4);
    item2(
      g,
      'horn',
      antler,
      0.024,
      -0.37 * (1 - s.at(6.1, 6.78)),
      s.at(1.4, 1.93) * (s.v === 2 && s.p > 7.35 ? (s.cast.grazer.alpha ?? 1) : 1),
    );
    const food = route(
      s,
      offering,
      [2.46, 3.38, off(root, 0.016, 6e-3), 0.016],
      [6.23, 7.93, offering, 0.018],
    );
    item2(g, 'root', food, 0.019);
    scatter(g, root, part(s.p, 4.32, 4.94), warm, 9, 0.06);
    const tip = s.window(5.21, 5.74, 7.31, 7.68);
    if (tip > 0) {
      g.save();
      g.globalAlpha *= tip;
      item2(g, 'horn', head, 0.015, -0.37);
      g.restore();
    }
  },
});
export const westMountainHoldsItsBreathArt: WorldIllustration = land('ridge', {
  gear: gear([0, 'anchor', 0.025], [1, 'hammer', 0.029]),
  draw(g, s) {
    const hill = native(s),
      a = s.hand(s.cast.forgemaster),
      floor = off(hill, 0.011, 0.034),
      lens2 = route(s, a, [1.52, 2.61, floor, 0.027], [7.25, 8.51, a, 0.02]);
    item2(g, 'anchor', lens2, 0.025);
    carry(g, s, 1, 'hammer', 0.029);
    const res = s.window(2.13, 2.69, 6.86, 7.78);
    if (res > 1e-3) {
      g.save();
      g.globalAlpha *= res;
      oval2(g, off(floor, 0, -0.039), 0.042, 0.016, null, '#b8d6bc', 23e-4);
      g.restore();
    }
    for (let i = 0; i < 4; i++) {
      const j = (i + s.v) % 4,
        f = off(hill, (i - 1.6) * 0.022, -0.095 - Math.sin(i * 2) * 0.033),
        shelf = off(floor, (i - 1.4) * 0.018, -0.043 - 8e-3 * (i % 2)),
        slide = off(hill, (j - 1.5) * 0.038, 8e-3 + 9e-3 * (j % 2));
      const u = s.at(1.04 + i * 0.16, 2.37 + i * 0.13),
        v = s.at(5.83 + j * 0.2, 7.22 + j * 0.11);
      const q = arc(arc(f, shelf, u, -0.018), slide, v, 0.02);
      g.save();
      g.globalAlpha *= s.window(1.05 + i * 0.16, 1.4 + i * 0.16, 7.55, 8.07);
      item2(
        g,
        ['earth', 'whetstone', 'rock', 'earth'][i],
        q,
        0.02 + 4e-3 * i,
        i * 0.85 + u * 1.48 + v * 0.7,
      );
      g.restore();
      if (i === s.v) scatter(g, shelf, part(s.p, 2.47, 3.18), ice2, 6, 0.035);
    }
    pulse(g, floor, part(s.p, 2.12, 3.16), ice2, 0.068);
  },
});
export const westGinsengChoosesABasketArt: WorldIllustration = land('forest', {
  gear: gear([0, 'steel', 0.023], [1, 'root', 0.021, 'out']),
  draw(g, s) {
    const bed = native(s),
      h = s.hand(s.cast.scout),
      aim = [s.point('N'), s.point('I'), s.point('J')][s.v];
    const p = route(
      s,
      bed,
      [1.34, 2.06, off(bed, 0.013, -0.023), 8e-3],
      [2.08, 2.68, s.point('L'), 0.031],
      [3.08, 3.67, aim, 0.044],
      [3.93, 4.49, s.point('R'), 0.035],
      [5.05, 5.76, off(s.foot(s.cast.elder), 0.025, 0), 0.025],
      [6.03, 6.65, off(s.foot(s.cast.scout), -0.012, 0), 0.022],
      [6.82, 7.48, h, 0.038],
    );
    if (s.p > 1.11) {
      const u = s.at(1.11, 1.7);
      item2(g, 'root', p, 0.021, u * 0.22 * (1 - s.at(6.3, 7.2)), u);
    }
    for (const [at3, p2] of [
      [2.1, bed],
      [2.66, s.point('L')],
      [3.65, aim],
      [4.48, s.point('R')],
    ])
      scatter(g, p2, part(s.p, at3, at3 + 0.34), '#c5ac79', 4, 0.019);
    const knife = route(
      s,
      s.hand(s.cast.elder),
      [4.28, 5.22, off(bed, -0.02, 0.012), 4e-3],
      [7.53, 8.68, s.hand(s.cast.elder), 9e-3],
    );
    item2(g, 'steel', knife, 0.023);
  },
});
export const westRainWritesBackArt: WorldIllustration = land('water', {
  gear: gear([0, 'brush', 0.026], [1, 'shell', 0.016]),
  draw(g, s) {
    const pen = s.hand(s.cast.calligrapher),
      stone2 = s.hand(s.cast.sage),
      at3 = (n, v) => shore(s, n, v),
      start = at3(-3.7, 0.23),
      end2 = at3(3.9, 0.33);
    const glyph = [start, at3(-1.3, 0.51), at3(1.6, 0.26), end2],
      reverse = [
        end2,
        at3(2 - 0.5 * s.v, 0.65),
        at3(0.4 + 0.7 * s.v, 0.41),
        at3(-1.1 - s.v * 0.76, 0.68),
      ];
    carry(g, s, 0, 'brush', 0.026);
    carry(g, s, 1, 'shell', 0.016);
    const a = s.at(0.75, 2.53),
      f = s.window(0.7, 1.04, 5.84, 6.88);
    if (f > 1e-3) {
      g.save();
      g.globalAlpha *= f;
      const q2 = flow(g, glyph, a, '#e3d4a1', 3e-3);
      if (q2 && a < 1) ribbon2(g, pen, q2, s.t * 0.63, '#b8c7a1', 14e-4);
      const j = s.at(3.19, 4.63);
      if (j > 0) flow(g, reverse, j, '#afe0db', 28e-4);
      g.restore();
    }
    const dest = [pen, stone2, pen][s.v];
    const q = route(
      s,
      reverse.at(-1),
      [4.67, 5.52, off(end2, 6e-3, -0.03), 0.028],
      [5.62, 6.67, dest, 0.032],
    );
    aura(g, q, 0.024, '#b1dcbb', s.window(4.62, 4.99, 6.72, 7.14));
    if (s.p > 4.6 && s.p < 6.75) spark(g, q, ice2, 45e-4);
    for (const t of [1.1, 3.42, 4.79, 5.51])
      waterRing(g, start, part(s.p, t, t + 0.8), 0.045, ice2);
  },
});
export const westSwordInTheScreeArt: WorldIllustration = land('ridge', {
  gear(g, s) {
    carry(g, s, 0, 'hammer', 0.029);
    if (s.returning) {
      if (s.variant === 1) held(g, s, 1, 'sword', 0.033);
      else carry(g, s, 1, s.variant === 0 ? 'steel' : 'blade', 0.033);
    }
  },
  draw(g, s) {
    const rock = native(s),
      h = s.hand(s.cast.rider),
      pick2 = s.v,
      hammer = s.hand(s.cast.forgemaster);
    carry(g, s, 0, 'hammer', 0.029);
    for (let i = 0; i < 3; i++) {
      const q = off(rock, 0.037 * (i - 1), 0.018 * Math.cos(i * 2.5)),
        high = off(q, (i - 1) * 0.015, -0.06 - 0.015 * (i % 2)),
        u = s.at(1.52 + i * 0.27, 2.55 + i * 0.23);
      let blade3 = arc(q, high, u, 0.012);
      const good = i === pick2;
      blade3 = arc(
        blade3,
        good ? h : q,
        good ? s.at(4.87, 6.77) : s.at(4.1 + i * 0.24, 5.2 + i * 0.22),
        good ? 0.05 : 0,
      );
      const shown = u * (good ? 1 : 1 - s.at(4.77 + i * 0.24, 5.45 + i * 0.22));
      if (shown > 0) {
        const angle = (-0.77 + 0.28 * Math.sin(i * 2)) * (1 - (good ? s.at(5.1, 6.78) : 0));
        if (i === 1) {
          g.save();
          g.globalAlpha *= shown;
          relic(g, 'sword', blade3, 0.03 + 3e-3 * s.at(5.1, 6.78), angle);
          g.restore();
        } else
          item2(
            g,
            i === 0 ? 'steel' : 'blade',
            blade3,
            0.03 + 3e-3 * s.at(5.1, 6.78),
            angle,
            shown,
          );
      }
      if (i === pick2) aura(g, blade3, 0.024, '#bcd9e2', s.window(3.62, 4.15, 6.18, 7.43));
      pulse(g, q, part(s.p, 1.48 + i * 0.27, 2.5 + i * 0.27), warm, 0.038);
      if (!good) scatter(g, q, part(s.p, 5.04 + i * 0.24, 5.54 + i * 0.24), warm, 5, 0.021);
    }
    if (s.p > 1.08 && s.p < 1.66) {
      const t = part(s.p, 1.1, 1.62);
      ribbon2(g, hammer, rock, t * 3, warm, 17e-4);
    }
  },
});
export const westEggUnderTheCanopyArt: WorldIllustration = land('forest', {
  gear(g, s) {
    if (!s.returning) carry(g, s, 0, 'egg', 0.02);
    else if (s.variant !== 0) carry(g, s, s.variant === 1 ? 1 : 0, 'wing', 0.018);
  },
  stage(a, s) {
    creature(s, 2, under(s), 1.55, 7.12);
  },
  draw(g, s) {
    const floor = native(s),
      h = s.hand(s.cast.traveller),
      muzzle = off(s.foot(s.cast.grazer), -0.014, -0.038),
      nest = off(floor, 0.027, 3e-3),
      egg = route(s, h, [0.54, 1.43, nest, 0.011]);
    const cracking = s.at(3.23, 4.32),
      gone = s.at(5.76, 6.6);
    item2(g, 'egg', off(egg, 2e-3 * Math.sin(s.t * 12) * cracking, 0), 0.02, 0, 1 - gone);
    if (cracking > 0 && gone < 1)
      ink2(
        g,
        [off(egg, -6e-3, -5e-3), egg, off(egg, -2e-3, 3e-3), off(egg, 4e-3, 7e-3)],
        '#c7aa78',
        11e-4 * (1 - gone),
      );
    const last = s.v === 0 ? muzzle : s.v === 1 ? s.hand(s.cast.hunter) : h,
      path = route(
        s,
        egg,
        [4.24, 5.1, off(egg, 0.025, -0.045), 0.03],
        [5.1, 5.78, off(muzzle, 0, -0.016), 0.034],
        [6.16, 6.97, last, 0.052],
      );
    if (s.p > 4.2)
      item2(
        g,
        'wing',
        path,
        0.018,
        Math.sin(s.t * 12) * 0.54 * (1 - s.at(6.26, 6.98)),
        s.at(4.2, 4.66) * (s.v === 0 ? (s.cast.grazer.alpha ?? 1) : 1),
      );
    if (s.p > 3 && s.p < 5.3) aura(g, egg, 0.023, warm, s.window(3, 3.67, 4.76, 5.29));
  },
});
export const westBreathBeneathTheRiverArt: WorldIllustration = land('water', {
  gear(g, s) {
    carry(g, s, 0, 'shell', 0.019);
    if (s.returning && s.variant !== 2) carry(g, s, s.variant === 1 ? 0 : 1, 'jade', 0.019);
  },
  stage(a, s) {
    const hold = s.window(1.23, 1.7, 6.68, 7.19);
    if (hold <= 0) return;
    const ashore = s.point('I'),
      lip = shore(s, 1, 0.025),
      deep = shore(
        s,
        1 + 2.4 * Math.sin(s.at(2.24, 5.85) * Math.PI),
        0.32 + 0.17 * Math.sin(s.at(2.24, 5.85) * Math.PI),
      );
    const sub = s.window(2.4, 2.99, 5.68, 6.13),
      where = route(
        s,
        ashore,
        [1.36, 1.95, lip],
        [1.95, 2.45, deep],
        [5.9, 6.36, lip],
        [6.36, 6.95, ashore],
      );
    a[1].h *= 1 - hold;
    standAt(s, 1, off(where, 0, 0.015 * sub), hold);
    a[1].alpha = 1 - 0.43 * sub;
    a[1].noGroundShadow = s.p > 1.9 && s.p < 6.4;
  },
  draw(g, s) {
    carry(g, s, 0, 'shell', 0.019);
    const diver = off(s.foot(s.cast.scout), 0, -0.026),
      shell = s.window(1.08, 2.11, 6.2, 7.07),
      squeeze = s.window(3.61, 4.38, 4.61, 5.38);
    if (shell > 0) {
      const x = 0.031 * shell * (1 - 0.4 * squeeze),
        y = 0.04 * shell * (1 - 0.19 * squeeze);
      frame(g, 'prop-ward', diver, 0.45, x * 2.7, 0.89, 0, y * 2.7);
      const b = off(diver, -x * 0.73, -y * 0.33);
      oval2(g, b, 25e-4 * shell, 6e-3 * shell, '#d6e6d7');
    }
    const bed = shore(s, 1.4 + s.v, 0.43),
      last = s.v === 2 ? bed : s.v === 1 ? s.hand(s.cast.invoker) : s.hand(s.cast.scout),
      found = route(
        s,
        bed,
        [3.35, 4.12, s.hand(s.cast.scout), 0.013],
        [6.86, 7.84, last, s.v === 2 ? 0.043 : 0.019],
      );
    item2(g, 'jade', found, 0.019, 0, s.at(2.88, 3.48) * (s.v === 2 ? 1 - s.at(7.63, 8.23) : 1));
    const line2 = off(s.foot(s.cast.scout), 0, -0.016),
      under2 = s.window(2.4, 2.99, 5.68, 6.13);
    if (under2 > 0) {
      g.save();
      g.globalAlpha *= under2 * 0.74;
      bezier(
        g,
        off(line2, -0.022, 0),
        off(line2, -0.012, -3e-3),
        off(line2, 0.011, 4e-3),
        off(line2, 0.022, 0),
        '#c5dedb',
        2e-3,
      );
      g.restore();
    }
    for (const at3 of [2.27, 4.27, 6.37])
      waterRing(g, shore(s, 1, 0.35), part(s.p, at3, at3 + 0.72), 0.06, ice2);
  },
});
