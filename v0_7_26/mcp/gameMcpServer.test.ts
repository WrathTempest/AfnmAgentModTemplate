import { configureStore } from '@reduxjs/toolkit';
import { z } from 'zod';
import { rootReducer } from '../store';
import { readGameState } from './readGameState';
import { listGameFlows, registerGameFlow, runGameFlow } from './gameFlows';
import { listGameActions, registerGameAction, performGameAction } from './gameActions';
import { shopFlow } from './shopFlow';
import { itemMap } from '../data/items/items';
import { addItem, removeMoney } from '../store/slices/inventorySlice';
import { handleRecipeActions } from '../components/game/inventory/actions/recipeActions';
import { afterEach, describe, expect, it } from 'vitest';
import { createServer } from 'node:net';
import { request } from 'node:http';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { GameMcpServer } from '../../electron/main/gameMcpServer';
import type { GameMcpRequest } from '../../shared/gameMcp';

const servers: GameMcpServer[] = [];
afterEach(() => servers.splice(0).forEach((server) => server.stop()));

async function unusedPort() {
  const socket = createServer();
  await new Promise<void>((resolve) => socket.listen(0, '127.0.0.1', resolve));
  const address = socket.address();
  if (!address || typeof address === 'string') throw new Error('Missing port');
  await new Promise<void>((resolve) => socket.close(() => resolve()));
  return address.port;
}

async function start() {
  const requests: GameMcpRequest[] = [];
  const server = new GameMcpServer(async (request) => {
    requests.push(request);
    return { text: JSON.stringify({ received: request }) };
  });
  servers.push(server);
  const status = await server.start(await unusedPort());
  expect(status.enabled).toBe(true);
  return { server, status, requests, url: new URL(`http://127.0.0.1:${status.port}/mcp`) };
}

describe('game MCP HTTP server', () => {
  it('does not reopen a listener when disabled during startup', async () => {
    const server = new GameMcpServer(async () => ({ text: '' }));
    servers.push(server);
    const port = await unusedPort();
    const starting = server.start(port);
    server.stop();
    expect((await starting).enabled).toBe(false);
    expect(server.status().enabled).toBe(false);
    await expect(fetch(`http://127.0.0.1:${port}/mcp`)).rejects.toThrow();
  });
  it('supports SDK initialization, discovery, validated reads and actions without authentication', async () => {
    const { url, requests } = await start();
    const client = new Client({ name: 'test-agent', version: '1' });
    await client.connect(new StreamableHTTPClientTransport(url));
    try {
      const list = await client.listTools();
      expect(list.tools.map((tool) => tool.name)).toEqual([
        'get_screen_flows',
        'perform_screen_flow',
        'get_game_state',
        'search_game_data',
        'configure_stance',
        'configure_combat_style',
        'switch_combat_style',
        'configure_crafting_loadout',
        'list_game_actions',
        'perform_game_action',
      ]);
      expect(
        list.tools.find((tool) => tool.name === 'configure_stance')?.annotations?.readOnlyHint,
      ).toBe(false);
      const read = await client.callTool({
        name: 'get_game_state',
        arguments: { section: 'calendar' },
      });
      expect(read.isError).not.toBe(true);
      expect(requests[0]).toEqual({
        kind: 'query',
        query: { section: 'calendar', path: [], query: '', detail: false, offset: 0, limit: 10 },
      });
      await client.callTool({ name: 'list_game_actions', arguments: {} });
      await client.callTool({ name: 'perform_game_action', arguments: { id: 'action-1' } });
      expect(requests.slice(1)).toEqual([
        { kind: 'listActions', query: { query: '', offset: 0, limit: 10 } },
        { kind: 'act', id: 'action-1' },
      ]);
      const invalid = await client.callTool({
        name: 'get_game_state',
        arguments: { section: 'secret', limit: -1 },
      });
      expect(invalid.isError).toBe(true);
      expect(requests).toHaveLength(3);
      const calls = [
        { name: 'search_game_data', arguments: { section: 'skills', query: 'damage' } },
        {
          name: 'configure_stance',
          arguments: {
            expectedRevision: 'combat-test',
            dryRun: true,
            stance: { name: 'Guard', techniques: ['Qi Block'] },
          },
        },
        {
          name: 'configure_combat_style',
          arguments: {
            expectedRevision: 'combat-test',
            dryRun: true,
            name: 'Style',
            stances: [{ name: 'Guard', techniques: ['Qi Block'] }],
          },
        },
        {
          name: 'configure_crafting_loadout',
          arguments: {
            expectedRevision: 'crafting-test',
            dryRun: true,
            name: 'Craft',
            techniques: [],
          },
        },
        {
          name: 'switch_combat_style',
          arguments: { expectedRevision: 'combat-test', styleId: 'saved-style' },
        },
      ];
      for (const call of calls) expect((await client.callTool(call)).isError).not.toBe(true);
      expect(requests.slice(3).map((request) => request.kind)).toEqual([
        'query',
        'configureStance',
        'configureStyle',
        'configureCraftingLoadout',
        'switchStyle',
      ]);
      expect(
        (
          await client.callTool({
            name: 'get_screen_flows',
            arguments: {
              id: 'flow-1',
              query: 'herb',
              detail: true,
            },
          })
        ).isError,
      ).not.toBe(true);
      expect(requests.at(-1)).toMatchObject({
        kind: 'listFlows',
        query: {
          id: 'flow-1',
          query: 'herb',
          detail: true,
          offset: 0,
          limit: 10,
        },
      });
      expect(
        (
          await client.callTool({
            name: 'perform_screen_flow',
            arguments: {
              id: 'flow-1',
              revision: 'revision',
              dryRun: true,
              input: { items: [{ id: 'herb', quantity: 3 }], maxTotalCost: 10 },
            },
          })
        ).isError,
      ).not.toBe(true);
      expect(requests.at(-1)).toMatchObject({ kind: 'runFlow', input: { dryRun: true } });
    } finally {
      await client.close();
    }
  });

  it('rejects browser-origin, rebinding and oversized requests', async () => {
    const { url, requests } = await start();
    expect(
      (await fetch(url, { method: 'POST', headers: { Origin: 'https://example.com' } })).status,
    ).toBe(403);
    const rebindingStatus = await new Promise<number | undefined>((resolve, reject) => {
      const req = request(
        url,
        { method: 'POST', headers: { Host: 'evil.example' } },
        (response) => {
          response.resume();
          resolve(response.statusCode);
        },
      );
      req.on('error', reject);
      req.end();
    });
    expect(rebindingStatus).toBe(403);
    expect((await fetch(url, { method: 'POST', body: 'x'.repeat(66_000) })).status).toBe(413);
    expect((await fetch(url, { method: 'POST', body: '{' })).status).toBe(400);
    expect((await fetch(url)).status).toBe(405);
    expect(requests).toHaveLength(0);
  });

  it('reports occupied ports and invalid configuration and restarts on the same port', async () => {
    const { server, status, url } = await start();
    const other = new GameMcpServer(async () => ({ text: '' }));
    servers.push(other);
    expect((await other.start(status.port)).error).toContain('EADDRINUSE');
    expect((await other.start(80)).enabled).toBe(false);
    server.stop();
    expect(server.status()).toEqual({ enabled: false, port: status.port });
    await expect(fetch(url)).rejects.toThrow();
    const restarted = await server.start(status.port);
    expect(restarted.enabled).toBe(true);
    expect(restarted.port).toBe(status.port);
  });
});

it('pilots a buy, inspect and learn sequence over the real SDK transport and game reducers', async () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
  });
  const recipe = Object.values(itemMap).find(
    (item) =>
      item.kind === 'recipe' &&
      !store.getState().inventory.recipes.some((known) => known.name === item.name),
  );
  if (!recipe) throw new Error('Missing recipe fixture');
  const balance = store.getState().inventory.money;
  const disposeFlow = registerGameFlow(() =>
    shopFlow({
      mode: 'buy',
      currency: 'money',
      balance: store.getState().inventory.money,
      cartOccupied: false,
      options: [
        {
          id: recipe.name,
          name: recipe.name,
          kind: recipe.kind,
          realm: recipe.realm,
          rarity: recipe.rarity,
          quantity: 1,
          maxQuantity: 1,
          unitCost: 0,
          bundle: false,
        },
      ],
      item: (id) => (id === recipe.name ? recipe : undefined),
      purchase: (items, _costs, cost) => {
        items.forEach((item) => store.dispatch(addItem(item)));
        store.dispatch(removeMoney(cost));
      },
    }),
  );
  let closeItem = false;
  const disposeAction = registerGameAction(() => {
    if (closeItem || !store.getState().inventory.items.some((item) => item.name === recipe.name))
      return;
    const state = store.getState();
    const learn = handleRecipeActions({
      item: { ...recipe, stacks: 1 },
      player: state.player.player,
      inventory: state.inventory,
      breakthrough: state.breakthrough,
      knownManuals: [],
      flags: {},
      dispatch: store.dispatch,
      setResult: () => {},
      setClicked: (value) => {
        closeItem = !value;
      },
      playSfx: () => {},
      usageRestricted: false,
    }).groups[0]?.buttons[0];
    return learn && !learn.disabled
      ? { label: 'Learn recipe', priority: 0, run: learn.onClick }
      : undefined;
  });
  const server = new GameMcpServer(async (request) => {
    switch (request.kind) {
      case 'query':
        return readGameState(store.getState(), request.query);
      case 'listFlows':
        return listGameFlows(request.query);
      case 'runFlow':
        return runGameFlow(request.input);
      case 'listActions':
        return listGameActions(request.query);
      case 'act':
        return performGameAction(request.id);
      default:
        return { text: 'Unsupported in fixture', isError: true };
    }
  });
  servers.push(server);
  const status = await server.start(await unusedPort());
  const client = new Client({ name: 'gameplay-test', version: '1' });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${status.port}/mcp`)),
  );
  const call = async (name: string, args: Record<string, unknown>) => {
    const result = await client.callTool({ name, arguments: args });
    expect(result.isError).not.toBe(true);
    const content = z
      .array(z.object({ type: z.literal('text'), text: z.string() }))
      .parse(result.content);
    return JSON.parse(content[0].text);
  };
  try {
    const list = await call('get_screen_flows', {});
    const id = z.string().parse(list.data['0'].id);
    const inspected = await call('get_screen_flows', { id, detail: true });
    const input = { items: [{ id: recipe.name, quantity: 1 }], maxTotalCost: 0 };
    await call('perform_screen_flow', { id, revision: inspected.revision, input, dryRun: true });
    expect(store.getState().inventory.items.some((item) => item.name === recipe.name)).toBe(false);
    await call('perform_screen_flow', { id, revision: inspected.revision, input });
    const bag = await call('get_game_state', { section: 'inventory', query: recipe.name });
    expect(bag.total).toBeGreaterThan(0);
    // Simulated animation completion, without sending input or bypassing a game rule.
    await new Promise<void>((resolve) => setTimeout(resolve, 360));
    const actions = await call('list_game_actions', { query: 'Learn recipe' });
    await call('perform_game_action', { id: actions.actions[0].id });
    expect(store.getState().inventory.recipes.some((known) => known.name === recipe.name)).toBe(
      true,
    );
    expect(store.getState().inventory.items.some((item) => item.name === recipe.name)).toBe(false);
    expect(store.getState().inventory.money).toBe(balance);
  } finally {
    await client.close();
    disposeFlow();
    disposeAction();
  }
});
