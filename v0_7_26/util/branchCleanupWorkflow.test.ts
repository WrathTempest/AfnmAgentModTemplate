import { describe, expect, it, vi } from 'vitest';
import {
  selectBranchesForDeletion,
  withRetry,
  type BranchRef,
  type PullRequestInfo,
} from '../../scripts/ci/branch-cleanup.mjs';

describe('nightly branch cleanup', () => {
  const now = Date.parse('2026-08-19T12:00:00Z');
  const staleMs = 7 * 24 * 60 * 60 * 1000;

  it.each(['claude-sessions/', 'claude/', 'codex/', 'feature/', 'memory/', ''])(
    'deletes stale orphaned branches under %s',
    (prefix) => {
      const branch: BranchRef = {
        name: `${prefix}abandoned-work`,
        committedDate: '2026-06-01T12:00:00Z',
      };

      expect(
        selectBranchesForDeletion({
          branches: [branch],
          alwaysKeep: new Set(),
          openPullRequestBranches: new Set(),
          latestClosedPullRequests: new Map(),
          staleMs,
          now,
        }),
      ).toEqual([
        { name: branch.name, reason: 'stale branch (last commit 79d ago, over 2 months)' },
      ]);
    },
  );

  it.each(['claude-sessions/', 'claude/', 'codex/'])(
    'keeps %s branches with open or recently closed PRs, protection, or recent commits',
    (prefix) => {
      const branches: BranchRef[] = [
        { name: `${prefix}open-pr`, committedDate: '2026-01-01T12:00:00Z' },
        { name: `${prefix}closed-pr`, committedDate: '2026-08-01T12:00:00Z' },
        { name: `${prefix}protected`, committedDate: '2026-01-01T12:00:00Z' },
        { name: `${prefix}recent`, committedDate: '2026-08-18T12:00:00Z' },
        { name: `${prefix}threshold`, committedDate: '2026-06-19T12:00:00Z' },
        { name: `${prefix}unknown-date`, committedDate: null },
        { name: `${prefix}invalid-date`, committedDate: 'invalid' },
      ];

      expect(
        selectBranchesForDeletion({
          branches,
          alwaysKeep: new Set([`${prefix}protected`]),
          openPullRequestBranches: new Set([`${prefix}open-pr`]),
          latestClosedPullRequests: new Map([
            [
              `${prefix}closed-pr`,
              { number: 123, state: 'CLOSED', closedAt: '2026-08-18T12:00:00Z' },
            ],
          ]),
          staleMs,
          now,
        }),
      ).toEqual([]);
    },
  );

  it('uses two calendar months and clamps the cutoff to the last day of the target month', () => {
    expect(
      selectBranchesForDeletion({
        branches: [
          { name: 'older', committedDate: '2026-02-28T11:59:59Z' },
          { name: 'threshold', committedDate: '2026-02-28T12:00:00Z' },
          { name: 'newer', committedDate: '2026-03-01T00:00:00Z' },
        ],
        alwaysKeep: new Set(),
        openPullRequestBranches: new Set(),
        latestClosedPullRequests: new Map(),
        staleMs,
        now: Date.parse('2026-04-30T12:00:00Z'),
      }),
    ).toEqual([{ name: 'older', reason: 'stale branch (last commit 61d ago, over 2 months)' }]);
  });

  it('retries a transient discovery failure without advancing past the failed request', async () => {
    const gatewayError = Object.assign(new Error('502 Bad Gateway'), { status: 502 });
    const request = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(gatewayError)
      .mockResolvedValueOnce('page loaded');
    const sleep = vi.fn<(milliseconds: number) => Promise<void>>().mockResolvedValue(undefined);

    await expect(withRetry(request, { sleep })).resolves.toBe('page loaded');
    expect(request).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledOnce();
  });

  it('deletes a stale branch using the PR found by its head name', () => {
    const now = Date.parse('2026-08-19T12:00:00Z');
    const branches: BranchRef[] = [
      {
        name: 'claude/fix-id-clash-translation-app',
        committedDate: '2026-02-17T07:17:28Z',
        associatedPullRequests: { nodes: [] },
      },
    ];
    const closedPullRequest: PullRequestInfo = {
      number: 1462,
      state: 'CLOSED',
      closedAt: '2026-02-17T15:12:16Z',
    };

    const result = selectBranchesForDeletion({
      branches,
      alwaysKeep: new Set(['main']),
      openPullRequestBranches: new Set(),
      latestClosedPullRequests: new Map([[branches[0].name, closedPullRequest]]),
      staleMs: 7 * 24 * 60 * 60 * 1000,
      now,
    });

    expect(result).toEqual([
      {
        name: 'claude/fix-id-clash-translation-app',
        reason: 'closed PR #1462 (closed 182d ago)',
      },
    ]);
  });

  it('keeps a branch that still has an open PR', () => {
    const branch: BranchRef = {
      name: 'claude/active-work',
      committedDate: '2026-01-01T00:00:00Z',
    };

    const result = selectBranchesForDeletion({
      branches: [branch],
      alwaysKeep: new Set(['main']),
      openPullRequestBranches: new Set([branch.name]),
      latestClosedPullRequests: new Map([
        [
          branch.name,
          {
            number: 100,
            state: 'CLOSED',
            closedAt: '2026-01-02T00:00:00Z',
          },
        ],
      ]),
      staleMs: 7 * 24 * 60 * 60 * 1000,
      now: Date.parse('2026-08-19T12:00:00Z'),
    });

    expect(result).toEqual([]);
  });
});
