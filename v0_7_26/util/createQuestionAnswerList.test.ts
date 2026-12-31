/**
 * Tests for createQuestionAnswerList — pure utility that builds EventStep[]
 * structures for Q&A dialogue interactions.
 */

import { describe, it, expect } from 'vitest';
import { createQuestionAnswerList } from './createQuestionAnswerList';
import type { QuestionAnswer } from '../types/QuestionAnswer';

// ---------------------------------------------------------------------------
// Minimal helpers
// ---------------------------------------------------------------------------

const makeQA = (question: string): QuestionAnswer => ({
  question,
  answer: [{ kind: 'text', text: `Answer to: ${question}` }],
});

const exitQA: QuestionAnswer = {
  question: 'Leave',
  answer: [{ kind: 'exit' }],
};

// ---------------------------------------------------------------------------
// createQuestionAnswerList
// ---------------------------------------------------------------------------

describe('createQuestionAnswerList', () => {
  it('returns a label step followed by a choice step', () => {
    const steps = createQuestionAnswerList('myKey', [makeQA('Q1')], exitQA);
    expect(steps).toHaveLength(2);
    expect(steps[0].kind).toBe('label');
    expect(steps[1].kind).toBe('choice');
  });

  it('sets the label step name to the key', () => {
    const steps = createQuestionAnswerList('myKey', [makeQA('Q1')], exitQA);
    const labelStep = steps[0] as { kind: 'label'; label: string };
    expect(labelStep.label).toBe('myKey');
  });

  it('includes one choice per question plus the exit choice', () => {
    const questions = [makeQA('Q1'), makeQA('Q2'), makeQA('Q3')];
    const steps = createQuestionAnswerList('key', questions, exitQA);
    const choiceStep = steps[1] as { kind: 'choice'; choices: unknown[] };
    // 3 questions + 1 exit
    expect(choiceStep.choices).toHaveLength(4);
  });

  it('sets each question choice text from the question string', () => {
    const questions = [makeQA('First question'), makeQA('Second question')];
    const steps = createQuestionAnswerList('key', questions, exitQA);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{ text: unknown; showCondition: string }>;
    };
    expect(choiceStep.choices[0].text).toBe('First question');
    expect(choiceStep.choices[1].text).toBe('Second question');
  });

  it('sets showCondition for each question choice to track completion', () => {
    const steps = createQuestionAnswerList('key', [makeQA('Q1'), makeQA('Q2')], exitQA);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{ showCondition: string }>;
    };
    expect(choiceStep.choices[0].showCondition).toBe('keychoice0 == 0');
    expect(choiceStep.choices[1].showCondition).toBe('keychoice1 == 0');
  });

  it('injects a flag step and gotoLabel into each question choice children', () => {
    const steps = createQuestionAnswerList('key', [makeQA('Q1')], exitQA);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{ children: Array<{ kind: string }> }>;
    };
    const children = choiceStep.choices[0].children;
    // flag, answer step, gotoLabel
    expect(children[0].kind).toBe('flag');
    expect(children[children.length - 1].kind).toBe('gotoLabel');
  });

  it('sets the flag step key and value correctly', () => {
    const steps = createQuestionAnswerList('myKey', [makeQA('Q1')], exitQA);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{
        children: Array<{ kind: string; flag?: string; value?: string; global?: boolean }>;
      }>;
    };
    const flagStep = choiceStep.choices[0].children[0];
    expect(flagStep.kind).toBe('flag');
    expect(flagStep.flag).toBe('myKeychoice0');
    expect(flagStep.value).toBe('1');
    expect(flagStep.global).toBe(false);
  });

  it('sets gotoLabel to loop back to the key', () => {
    const steps = createQuestionAnswerList('loopKey', [makeQA('Q1')], exitQA);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{ children: Array<{ kind: string; label?: string }> }>;
    };
    const gotoStep = choiceStep.choices[0].children.at(-1);
    expect(gotoStep?.kind).toBe('gotoLabel');
    expect((gotoStep as { label: string }).label).toBe('loopKey');
  });

  it('sets exit choice text from the exit QuestionAnswer', () => {
    const exit = { question: 'Farewell', answer: [{ kind: 'exit' as const }] };
    const steps = createQuestionAnswerList('key', [makeQA('Q1')], exit);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{ text: unknown }>;
    };
    const lastChoice = choiceStep.choices.at(-1);
    expect(lastChoice?.text).toBe('Farewell');
  });

  it('sets no showCondition on exit choice by default', () => {
    const steps = createQuestionAnswerList('key', [makeQA('Q1')], exitQA);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{ showCondition?: string }>;
    };
    const lastChoice = choiceStep.choices.at(-1);
    expect(lastChoice?.showCondition).toBeUndefined();
  });

  it('sets showCondition on exit choice when showExitOnAllComplete is true', () => {
    const questions = [makeQA('Q1'), makeQA('Q2')];
    const steps = createQuestionAnswerList('key', questions, exitQA, true);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{ showCondition?: string }>;
    };
    const lastChoice = choiceStep.choices.at(-1);
    // The implementation joins with ' == 1 && ' so the last entry has no trailing '== 1'
    expect(lastChoice?.showCondition).toBe('keychoice0 == 1 && keychoice1');
  });

  it('handles an empty question list (only the exit choice)', () => {
    const steps = createQuestionAnswerList('key', [], exitQA);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: unknown[];
    };
    expect(choiceStep.choices).toHaveLength(1);
  });

  it('includes the answer steps between the flag and gotoLabel', () => {
    const answerStep = { kind: 'text' as const, text: 'Custom answer' };
    const qa: QuestionAnswer = { question: 'Q?', answer: [answerStep] };
    const steps = createQuestionAnswerList('key', [qa], exitQA);
    const choiceStep = steps[1] as {
      kind: 'choice';
      choices: Array<{ children: Array<{ kind: string }> }>;
    };
    const children = choiceStep.choices[0].children;
    // [flag, answerStep, gotoLabel]
    expect(children).toHaveLength(3);
    expect(children[1].kind).toBe('text');
  });
});
