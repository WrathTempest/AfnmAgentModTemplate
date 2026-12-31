import type { CombatEntity, EnemyEntity, GhostlyEffect } from '../../../types/entity';
import type { CurrentCombatState } from '../../../types/combat';
import type { Buff } from '../../../types/buff';
import type { Technique } from '../../../types/technique';
import { techniquePriorities } from '../../../types/technique';
import type { CombatVfxCue } from '../../../types/combatVfx';
import { getVariablesFromEntity } from '../../../util/getVariablesFromEntity';
import { evalExpNoFloor } from '../../../util/evalExpNoFloor';
import type { ExtraHealthOrb } from '../ExtraHealthOrbs';
import { techniqueElements } from '../../../types/element';
import { getBuffCombatImage } from '../../../util/buffCombatImage';
import { puppetFlag } from '../../../data/techniques/weapon/weapon';

export type ArenaPose =
  'idle' | 'support' | 'defensive' | 'utility' | 'aggressive' | 'offensive' | 'hit';
export interface ArenaPortrait {
  image: string;
  scale: number;
  imageOffset?: { x: number; y: number };
}
export interface ArenaActor {
  id: string;
  name: string;
  instance: number;
  side: 'player' | 'enemy';
  kind: 'root' | 'party' | 'companion' | 'guardian' | 'reserve' | 'artefact';
  owner?: string;
  slot: number;
  waiting: boolean;
  hp: number;
  alive: boolean;
  maxHp?: number;
  barrier?: number;
  maxBarrier?: number;
  temphp?: number;
  portraits: Record<ArenaPose, ArenaPortrait>;
  scale: number;
  weightScale?: number;
  techniques: readonly Technique[];
  buffs: readonly Buff[];
  ghostly?: GhostlyEffect;
  beastPuppet?: boolean;
  isPuppet?: boolean;
  isGuardianInterceptor?: boolean;
  isCreature?: boolean;
  isCultivator?: boolean;
  disableBreathing?: boolean;
  stationary?: boolean;
  droplets?: number;
  orbs?: readonly ExtraHealthOrb[];
}
export interface ArenaScene {
  actors: readonly ArenaActor[];
  player?: string;
  enemy?: string;
  round: number;
  enemyPhase?: number;
}
export interface ArenaRelease {
  source: string;
  target: string;
  cue?: CombatVfxCue;
  pose: ArenaPose;
  attack: boolean;
  dodged: boolean;
}

export function arenaPortraits(
  entity: CombatEntity | EnemyEntity,
): Record<ArenaPose, ArenaPortrait> {
  const scale = 'renderScale' in entity ? entity.renderScale : entity.imageScale;
  const idle = {
    image: entity.image,
    scale: scale || 1,
    imageOffset: entity.imageOffset,
  };
  const slot = (
    pose:
      | {
          image: string;
          scale?: number;
          imageOffset?: { x: number; y: number };
        }
      | undefined,
  ): ArenaPortrait => (pose ? { ...pose, scale: pose.scale ?? scale ?? 1 } : idle);
  return {
    idle,
    support: slot(entity.supportImage),
    defensive: slot(entity.defensiveImage),
    utility: slot(entity.utilityImage),
    aggressive: slot(entity.aggressiveImage),
    offensive: slot(entity.offensiveImage),
    hit: slot(entity.hitImage),
  };
}

function entityActor(
  entity: CombatEntity,
  id: string,
  side: ArenaActor['side'],
  slot: number,
  alive: boolean,
): ArenaActor {
  const buffs: Buff[] = entity.buffs
    .filter(
      (buff) =>
        (buff.combatImage ||
          buff.vfxState ||
          buff.buffType === 'Profane' ||
          buff.name === 'Splinter Bore') &&
        buff.stacks > 0,
    )
    .map((buff) => {
      const combatImage = getBuffCombatImage(buff, entity.buffs);
      return {
        name: buff.name,
        uniqueId: buff.uniqueId,
        icon: buff.icon,
        canStack: buff.canStack,
        stacks: buff.stacks,
        type: buff.type,
        noneType: buff.noneType,
        buffType: buff.buffType,
        flag: buff.flag,
        vfx: buff.vfx,
        vfxState: buff.vfxState,
        internalState: buff.internalState ? { ...buff.internalState } : undefined,
        allowMultipleInstances: buff.allowMultipleInstances,
        stats: undefined,
        guardianHp: buff.guardianHp,
        guardianMaxHp: buff.guardianMaxHp,
        combatImage: combatImage ? { ...combatImage, animations: undefined } : undefined,
      };
    });
  const pack = arenaPortraits(entity);
  const orbBuffs = buffs.filter(
    (buff) => buff.stacks > 0 && buff.combatImage?.position === 'healthOrb',
  );
  const variables = getVariablesFromEntity(entity);
  const orbs: ExtraHealthOrb[] = [];
  for (const buff of orbBuffs) {
    const image = buff.combatImage;
    if (image?.position !== 'healthOrb' || !variables) continue;
    const vars: Record<string, number> = {};
    for (const [name, expression] of Object.entries(image.variables ?? {}))
      vars[name] = evalExpNoFloor(expression, variables);
    orbs.push({
      key: buff.uniqueId ?? buff.name,
      max: evalExpNoFloor(image.max, variables),
      segments: image.segments.map((segment) => ({
        ...segment,
        value: evalExpNoFloor(segment.amount, variables),
      })),
      colour: image.colour ?? '#8B0000',
      tooltip: image.tooltip,
      vars,
    });
  }
  const transform = buffs.findLast(
    (buff) => buff.stacks > 0 && buff.combatImage?.position === 'transformation',
  );
  if (transform?.combatImage?.position === 'transformation') {
    const image = transform.combatImage;
    const override = image.imageOverrides?.findLast((entry) => entry.stacks <= transform.stacks);
    const idle = override?.idle ?? image.idle;
    const choices: Array<'support' | 'defensive' | 'utility' | 'aggressive' | 'offensive'> = [
      'support',
      'defensive',
      'utility',
      'aggressive',
      'offensive',
    ];
    const available = choices.map((pose) => override?.[pose] ?? image[pose]);
    pack.idle = { ...idle, scale: idle.scale ?? 1 };
    choices.forEach((pose, index) => {
      const closest =
        available[index] ??
        available
          .map((entry, i) => ({ entry, distance: Math.abs(i - index) }))
          .filter((entry) => entry.entry)
          .sort((a, b) => a.distance - b.distance)[0]?.entry ??
        idle;
      pack[pose] = { ...closest, scale: closest.scale ?? 1 };
    });
    const hit = override?.hit ?? image.hit ?? idle;
    pack.hit = { ...hit, scale: hit.scale ?? 1 };
  }
  return {
    id,
    name: entity.name ?? id,
    instance: entity.partyMemberIndex ?? 0,
    side,
    kind: entity.isPartyMember ? 'party' : 'root',
    slot,
    waiting: false,
    hp: entity.stats.hp,
    alive,
    maxHp: variables.get('maxhp') ?? 0,
    barrier: entity.stats.barrier,
    maxBarrier: variables.get('maxbarrier') ?? 0,
    temphp: entity.stats.temphp,
    portraits: pack,
    scale: transform ? pack.idle.scale : entity.renderScale,
    // Enlarging the player's artwork must not slow their movement or weaken recoil.
    weightScale: !transform && entity.entityType === 'Player' ? 1 : undefined,
    techniques: [...entity.stance.techniques],
    buffs,
    ghostly: entity.ghostly ?? (entity.isPartyMember ? 'blue' : undefined),
    beastPuppet: entity.isBeastPuppet,
    isCreature: side === 'enemy' && !entity.isCharacter,
    isCultivator: entity.entityType === 'Player' || Boolean(entity.isCharacter),
    disableBreathing: entity.disableBreathing,
    stationary: entity.stationary,
    droplets: entity.stats.qiDroplets,
    orbs,
  };
}

/** Copies only presentation data. Burst simulation mutates its owned state after every callback. */
export function captureArenaScene(state: CurrentCombatState, initialEnemies: number): ArenaScene {
  const ordinal = initialEnemies - state.enemies.length;
  const enemy = `enemy:${Math.min(initialEnemies - 1, ordinal)}`;
  const actors: ArenaActor[] = [];
  const append = (entity: CombatEntity | undefined, id: string, side: ArenaActor['side']) => {
    if (!entity) return;
    const alive = side === 'player' ? state.defeatReason !== 'death' : entity.stats.hp > 0;
    actors.push({
      ...entityActor(entity, id, side, 0, alive),
      name:
        side === 'player' && state.player
          ? `${state.player.forename} ${state.player.surname}`
          : (entity.name ?? id),
      instance: side === 'enemy' ? ordinal : 0,
    });
    entity.party?.forEach((member, index) => {
      actors.push({
        ...entityActor(
          member,
          `${id}:party:${member.partyId ?? member.partyMemberIndex ?? index}`,
          side,
          index + 1,
          member.stats.hp > 0,
        ),
        owner: id,
        kind: 'party',
      });
    });
    // Lifeforms and companion buffs share the back line. Guardians have their
    // own positions in front of the owner.
    let companionSlot = entity.party?.length ?? 0;
    let guardianSlot = 0;
    const buffSlots = new Map<string, number>();
    const namedInstances = new Map<string, number>();
    const appendBuffs = (owner: CombatEntity, ownerId: string) =>
      owner.buffs.forEach((buff) => {
        const image = getBuffCombatImage(buff);
        if (
          buff.stacks <= 0 ||
          !image ||
          (image.position !== 'companion' && image.position !== 'guardian')
        )
          return;
        // Horde companions are the actual upcoming enemies, not additional summoned copies.
        if (side === 'enemy' && /^Ally \d+: /.test(buff.name)) return;
        const count = image.position === 'guardian' ? Math.min(12, buff.stacks) : 1;
        const identity = `${ownerId}:buff:${buff.uniqueId ?? buff.name}`;
        const instance = buffSlots.get(identity) ?? 0;
        buffSlots.set(identity, instance + 1);
        for (let i = 0; i < count; i++) {
          const namedInstance = namedInstances.get(buff.name) ?? 0;
          namedInstances.set(buff.name, namedInstance + 1);
          const idle = {
            image:
              image.imageOverrides?.findLast((entry) => entry.stacks <= buff.stacks)?.image ??
              image.image,
            scale: image.scale ?? 1,
          };
          const execute = image.executeImage ?? idle;
          const attack = image.attackImage
            ? { ...image.attackImage, scale: image.attackImage.scale ?? idle.scale }
            : execute;
          actors.push({
            id: `${identity}:${instance}:${i}`,
            name: buff.name,
            instance: namedInstance,
            side,
            kind: image.position,
            isPuppet: buff.buffType === puppetFlag,
            isGuardianInterceptor: buff.guardianIntercept !== undefined,
            owner: ownerId,
            slot: image.position === 'companion' ? ++companionSlot : ++guardianSlot,
            waiting: false,
            hp: buff.guardianHp ?? 1,
            alive: (buff.guardianHp ?? 1) > 0,
            maxHp: buff.guardianMaxHp,
            portraits: {
              idle,
              support: execute,
              defensive: idle,
              utility: execute,
              aggressive: attack,
              offensive: attack,
              hit: idle,
            },
            scale:
              (image.scale ?? 1) *
              Math.min(1.6, 1 + Math.max(0, buff.stacks - 1) * (image.stacksScale ?? 0)),
            techniques: [],
            buffs: [],
            ghostly: owner.ghostly ?? (owner.isPartyMember ? 'blue' : undefined),
          });
        }
      });
    appendBuffs(entity, id);
    entity.party?.forEach((member, index) =>
      appendBuffs(member, `${id}:party:${member.partyId ?? member.partyMemberIndex ?? index}`),
    );
    entity.artefacts.forEach((artefact, index) => {
      const idle = { image: artefact.icon, scale: 1 };
      actors.push({
        id: `${id}:artefact:${artefact.name}`,
        name: artefact.name,
        instance: index,
        owner: id,
        side,
        kind: 'artefact',
        slot: index + 1,
        waiting: false,
        hp: 1,
        alive: true,
        portraits: {
          idle,
          support: idle,
          defensive: idle,
          utility: idle,
          aggressive: idle,
          offensive: idle,
          hit: idle,
        },
        scale: 0.6,
        techniques: [],
        buffs: [],
      });
    });
  };
  append(state.playerState, 'player', 'player');
  append(state.enemyState, enemy, 'enemy');
  state.enemies.slice(1, 13).forEach((entity, index) => {
    actors.push({
      id: `enemy:${ordinal + index + 1}`,
      name: entity.name,
      instance: ordinal + index + 1,
      side: 'enemy',
      kind: 'reserve',
      slot: index + 1,
      waiting: index >= 4,
      hp: 1,
      alive: true,
      portraits: arenaPortraits(entity),
      scale: entity.imageScale,
      techniques: [],
      buffs: [],
      ghostly: entity.ghostly,
      beastPuppet: entity.isBeastPuppet,
      isCreature: !entity.isCharacter,
      isCultivator: Boolean(entity.isCharacter),
      disableBreathing: entity.disableBreathing,
      stationary: entity.stationary,
    });
  });
  return {
    actors,
    player: state.playerState ? 'player' : undefined,
    enemy: state.enemyState ? enemy : undefined,
    round: state.roundNum,
    enemyPhase: state.currentPhase,
  };
}

const attackAnimation = (name: string) => name === 'attack' || name.startsWith('attack_');
const poseFor = (animations: readonly string[], cue?: CombatVfxCue): ArenaPose => {
  if (animations.includes('Offensive')) return 'offensive';
  if (animations.includes('Aggressive')) return 'aggressive';
  if (animations.includes('Defensive') || animations.includes('block')) return 'defensive';
  if (animations.includes('Support') || animations.includes('heal')) return 'support';
  if (animations.includes('Utility')) return 'utility';
  return cue?.attack || animations.some(attackAnimation) ? 'offensive' : 'support';
};

/** Drains the same cosmetic fields the old combat view drained. Never advances a simulation step. */
export function collectArenaReleases(state: CurrentCombatState, scene: ArenaScene): ArenaRelease[] {
  const releases: ArenaRelease[] = [];
  const visit = (entity: CombatEntity | undefined, root: string | undefined) => {
    if (!entity || !root) return;
    const target =
      (scene.actors.find((actor) => actor.id === root)?.side === 'player'
        ? scene.enemy
        : scene.player) ?? root;
    const add = (
      source: string,
      animations: readonly string[],
      cues: readonly CombatVfxCue[] = [],
      legacyEmitter?: CombatVfxCue['emitter'],
      legacyVfx?: Technique['vfx'],
    ) => {
      for (const queuedCue of cues) {
        // Party buff cues historically use the avatar anchor. Their independent
        // pictures now live on the battlefield and need their own release anchor.
        const buff = entity.buffs.find((entry) => entry.name === queuedCue.technique.name);
        const image = buff ? getBuffCombatImage(buff) : undefined;
        const emitter: CombatVfxCue['emitter'] =
          !queuedCue.emitter &&
          buff &&
          queuedCue.technique.vfxResources?.includes(buff.name) &&
          image &&
          !image.animateOnEntity &&
          [
            'scatter',
            'floating',
            'ground',
            'arc',
            'halo',
            'companion',
            'guardian',
            'shield',
          ].includes(image.position)
            ? {
                kind: 'buff',
                name: buff.name,
                avatar: image.position === 'companion' || image.position === 'guardian',
              }
            : queuedCue.emitter;
        let cue = emitter === queuedCue.emitter ? queuedCue : { ...queuedCue, emitter };
        const body =
          emitter?.kind === 'buff'
            ? scene.actors.find(
                (actor) =>
                  actor.id.startsWith(`${source}:buff:`) &&
                  (actor.id.startsWith(`${source}:buff:${emitter.name}:`) ||
                    entity.buffs.some(
                      (buff) =>
                        buff.name === emitter.name &&
                        actor.id.startsWith(`${source}:buff:${buff.uniqueId ?? buff.name}:`),
                    )),
              )?.id
            : undefined;
        const horde = emitter?.kind === 'buff' ? /^Ally (\d+): /.exec(emitter.name) : null;
        if (horde) {
          // Ally damage is a synthetic buff with no school. Recover presentation
          // from that monster's authored attacks instead of the generic Qi fallback.
          const attack = state.enemies[Number(horde[1])]?.stances
            .flatMap((stance) => stance.techniques)
            .find((technique) => technique.effects.some((effect) => effect.kind === 'damage'));
          const damage = attack?.effects.find((effect) => effect.kind === 'damage');
          if (attack)
            cue = {
              ...cue,
              technique: {
                ...cue.technique,
                type: attack.type,
                noneType: attack.noneType,
                vfx: attack.vfx,
                // Synthetic ally damage is an absolute HP amount, not a technique
                // power coefficient. It must not turn every hit into maximum-intensity art.
                effects: cue.technique.effects.map((effect) =>
                  effect.kind === 'damage' && damage?.kind === 'damage'
                    ? { ...effect, amount: damage.amount, hits: damage.hits }
                    : effect,
                ),
              },
            };
        }
        const actualSource = horde
          ? scene.actors.find(
              (actor) => actor.kind === 'reserve' && actor.slot === Number(horde[1]),
            )?.id
          : emitter?.kind === 'artefact'
            ? `${root}:artefact:${emitter.name}`
            : body;
        // A represented buff or horde body is a fighter in its own right.
        // Its simulation emitter type must not suppress its unit choreography.
        if ((body || horde) && cue.emitter && !cue.emitter.avatar)
          cue = { ...cue, emitter: { ...cue.emitter, avatar: true } };
        releases.push({
          source: actualSource ?? source,
          target,
          cue,
          pose: poseFor(animations, cue),
          attack: cue.attack,
          dodged: false,
        });
      }
      if (
        !cues.length &&
        animations.some(
          (name) =>
            attackAnimation(name) ||
            techniquePriorities.some((priority) => priority !== '' && priority === name) ||
            name === 'heal' ||
            name === 'block',
        )
      ) {
        releases.push({
          source,
          target,
          // Some native effects still emit only attack_* flags. Preserve their
          // school and independently drawn emitter in the new VFX pipeline.
          cue: animations.some(attackAnimation)
            ? {
                attack: true,
                emitter: legacyEmitter,
                technique: {
                  name: legacyEmitter?.name ?? source,
                  icon: '',
                  type:
                    techniqueElements.find((element) => animations.includes(`attack_${element}`)) ??
                    'none',
                  vfx: legacyVfx,
                  effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
                },
              }
            : undefined,
          pose: poseFor(animations),
          attack: animations.some(attackAnimation),
          dodged: false,
        });
      }
    };
    add(root, entity.animations, entity.vfxCues);
    entity.animations = [];
    entity.vfxCues = undefined;
    entity.party?.forEach((member, index) => {
      const id = `${root}:party:${member.partyId ?? member.partyMemberIndex ?? index}`;
      visit(member, id);
    });
    entity.buffs.forEach((buff) => {
      const image = getBuffCombatImage(buff);
      if (!image?.animations?.length) return;
      // A proper technique cue already carries the buff's own release and audio.
      if (!releases.some((release) => release.cue?.emitter?.name === buff.name)) {
        const horde = /^Ally (\d+): /.exec(buff.name);
        const source = horde
          ? scene.actors.find(
              (actor) => actor.kind === 'reserve' && actor.slot === Number(horde[1]),
            )?.id
          : scene.actors.find((actor) =>
              actor.id.startsWith(`${root}:buff:${buff.uniqueId ?? buff.name}:`),
            )?.id;
        add(
          source ?? root,
          image.animations,
          [],
          {
            kind: 'buff',
            name: buff.name,
            avatar: image.position === 'companion' || image.position === 'guardian',
          },
          buff.vfx,
        );
      }
      image.animations = [];
    });
    entity.artefacts.forEach((artefact) => {
      if (!releases.some((release) => release.source === `${root}:artefact:${artefact.name}`))
        add(
          `${root}:artefact:${artefact.name}`,
          artefact.animations,
          [],
          { kind: 'artefact', name: artefact.name, avatar: false },
          artefact.vfx,
        );
      artefact.animations = [];
    });
  };
  visit(state.playerState, scene.player);
  visit(state.enemyState, scene.enemy);
  return releases;
}
