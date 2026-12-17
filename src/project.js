const commonWords = new Set(
  'able ability about across and are can experience for from have into must our preferred required should strong that the their these this through were will with work working years your'.split(' '),
);

function terms(text) {
  return new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((word) => word.length >= 3 && !commonWords.has(word)));
}

function overlap(left, right) {
  return [...left].filter((word) => right.has(word)).length;
}

function excerpts(text) {
  return text.split(/\r?\n|(?<=[.!?])\s+(?=[A-Z])/)
    .map((part) => part.trim())
    .filter((part) => part && !part.endsWith(':'));
}

function mentions(text, skill) {
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('(?:^|[^\\p{L}\\p{N}])' + escaped + '(?=$|[^\\p{L}\\p{N}])', 'iu').test(text);
}

const artifactPatterns = [
  {
    match: /\b(?:SLOs?|SLIs?|incident response|reliability|error budget|on[- ]call|observability)\b/i,
    name: 'Service reliability drill',
    build: 'Simulate successful, slow and failed requests against a local service. Set one availability objective and graph the error budget.',
    starter: 'Start with 1,000 synthetic requests, including 12 failures. At 99% availability the allowance is 10 failures, so the alert should fire.',
    check: 'Inject a five-minute outage and check alert timing and budget consumption against a manual calculation. Record recovery time.',
  },
  {
    match: /\b(?:latency|time to first (?:byte|audio|token)|inference performance|tail latency)\b/i,
    name: 'Latency benchmark and trace viewer',
    build: 'Replay synthetic requests at two concurrency levels. Separate queue, processing and network time. Compare a baseline with one change.',
    starter: 'Create a trace with 20 ms in queue, 80 ms processing and 40 ms network. Check the total is 140 ms, then add 50 ms to processing only.',
    check: 'Report sample size, p50, p95 and error rate for both runs. Inject a slow dependency and check which stage regresses.',
  },
  {
    match: /\b(?:product designers?|product design|usability|interaction design|wireframes?|prototyping)\b/i,
    name: 'Tested workflow prototype',
    build: 'Map one task, prototype its happy path and one recovery path, and write a neutral task prompt for a walkthrough.',
    starter: 'Sketch a review screen, a confirmation and an undo state. Define a successful trial as completing the action and recovering from one mistake without prompting.',
    check: 'Walk through task completion and recovery using the prompt. Record any confusing step and label assumptions that need testing with users.',
  },
  {
    match: /\b(?:experimentation|a\/b test|activation|event instrumentation|conversion funnel)\b/i,
    name: 'Activation experiment and event audit',
    build: 'Define an activation event and a guardrail. Compare two synthetic cohorts using a reproducible event query.',
    starter: 'Create four fictional users, two per variant. Both in A activate and only one in B activates. Duplicate that event and verify that B stays at 50%.',
    check: 'Check a hand-counted cohort, inject duplicates and late events and explain the impact on the decision.',
  },
  {
    match: /\b(?:recruit\w*|candidate sourcing|talent acquisition|interview scorecard)\b/i,
    name: 'Candidate screening scorecard',
    build: 'Define job-related criteria and score three fictional candidate profiles with written rationales.',
    starter: 'Choose one hiring criterion, define observable evidence and score one strong, one ambiguous and one unrelated fictional example.',
    check: 'Rescore the profiles using the rubric and flag criteria that produce inconsistent decisions.',
  },
  {
    match: /\b(?:sales|prospect\w*|account executive|pipeline generation|lead qualification)\b/i,
    name: 'Account qualification brief',
    build: 'Compare three fictional accounts using explicit qualification criteria and write a discovery question for the top account.',
    starter: 'Create three accounts with a known gap, an unknown gap and a confirmed mismatch. Record the decision before and after uncovering budget constraints.',
    check: 'Trace the account ranking to the stated criteria and show what new information would change it.',
  },
  {
    match: /\b(?:financial|budget\w*|forecast\w*|fp&a|variance analysis)\b/i,
    name: 'Budget variance workbook',
    build: 'Use synthetic figures to build a budget-to-actual comparison with a driver breakdown.',
    starter: 'Start with 10 units budgeted at 20 and 12 purchased at 22. Check the 64 variance against 40 from volume and 24 from price.',
    check: 'Reconcile the driver totals to the overall variance and check one manually calculated case.',
  },
  {
    match: /\b(?:customer success|customer onboarding|customer support|renewal\w*)\b/i,
    name: 'Customer onboarding plan',
    build: 'Define milestones, owners, and escalation triggers for one fictional customer.',
    starter: 'Draft a timeline for a fictional client who imported data but has no active users after seven days. Identify the next action and its owner.',
    check: 'Walk through a missed milestone and verify the plan identifies who acts and when.',
  },
  {
    match: /\b(?:campaign\w*|marketing|content strategy|copywriting)\b/i,
    name: 'Campaign experiment brief',
    build: 'Define a fictional audience, write two variants, and specify how to compare them.',
    starter: 'Write two headlines for the same audience. For 100 synthetic visits per variant and 4 versus 6 signups, check the two-point difference. Do not claim a real uplift.',
    check: 'Check that the variants test one change and that the success metric can be computed.',
  },
  {
    match: /\b(?:analytics|dashboard\w*|data analy\w*|sql|reporting)\b/i,
    name: 'Metric analysis notebook',
    build: 'Use a small synthetic dataset to compute one metric and show the steps from raw values to the result.',
    starter: 'Create a five-row fixture with one repeated event and one missing identifier. Write the expected count by hand before writing a query.',
    check: 'Compare the output with hand-calculated values and check a missing-data case.',
  },
  {
    match: /\b(?:software|api|backend|frontend|full[ -]?stack|typescript|javascript|python|kubernetes|react|unit test\w*)\b/i,
    name: 'Runnable repository for one workflow',
    build: 'Implement one input-to-output workflow with local sample data and include run instructions in the repository.',
    starter: 'Write the smallest valid input and expected output, then remove one required field and specify the error before implementing the handler.',
    check: 'Run an expected case and an invalid-input case and record the observed results in the repository.',
  },
];

const workSample = {
  name: 'Worked decision memo',
  build: 'Choose one fictional scenario that exercises the selected responsibility and document the inputs, decision, and rationale.',
  starter: 'List two options, a constraint and a measurable decision rule. Change the constraint and predict which option should win.',
  check: 'Trace the decision back to the stated criteria and test whether changing one input changes the outcome.',
};

/** Select one work sample. Text matches surface leads for the candidate to confirm. */
export function planProject({ listing, evidence = "", skills = [], goal }) {
  const { title, text } = listing;
  const goalText = goal?.trim();
  const goalTerms = terms(goalText ?? '');
  const candidateWork = excerpts(evidence).map((quote) => ({ quote, terms: terms(quote) }));
  const ranked = excerpts(text).map((quote) => {
    const quoteTerms = terms(quote);
    const work = candidateWork
      .map((item) => ({ quote: item.quote, score: overlap(quoteTerms, item.terms) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);
    return { quote, work, goalScore: overlap(quoteTerms, goalTerms) };
  }).sort((a, b) => b.goalScore - a.goalScore || (b.work[0]?.score ?? 0) - (a.work[0]?.score ?? 0));

  const selected = ranked[0];
  const requirementQuote = selected?.quote ?? null;
  const candidateEvidence = selected?.work.slice(0, 2).map((item) => item.quote) ?? [];
  const listedSkills = [...new Map(skills.map((skill) => skill.trim()).filter(Boolean)
    .map((skill) => [skill.toLowerCase(), skill])).values()];
  const requirementSkills = listedSkills.filter((skill) => requirementQuote && mentions(requirementQuote, skill));
  const otherListedSkills = listedSkills.filter((skill) => !requirementSkills.includes(skill));
  const pattern = artifactPatterns.find((item) => item.match.test(requirementQuote ?? ''))
    ?? workSample;

  const questions = [];
  if (!requirementQuote) questions.push('Which exact requirement from the posting should this sample demonstrate?');
  if (!candidateEvidence.length) {
    questions.push('What existing project or work sample shows a related task, and what did you personally deliver?');
  } else {
    questions.push('Which part of the quoted work did you personally deliver, and what can you share or recreate?');
  }
  if (requirementQuote && !requirementSkills.length) {
    questions.push('Which listed skill would transfer to this requirement, and what would you need to learn or practice?');
  }

  return {
    title,
    ...(goalText ? { goal: goalText } : {}),
    requirementQuote,
    candidateEvidence,
    requirementSkills,
    otherListedSkills,
    artifact: pattern.name,
    syntheticStart: pattern.starter,
    buildSteps: [
      requirementQuote
        ? 'Pick one observable behavior from the quoted requirement and define what a successful example would show.'
        : 'Confirm one requirement from the posting before defining the sample.',
      candidateEvidence.length
        ? 'Reuse one confirmed technique from the quoted work and identify what the new sample adds.'
        : 'Identify a transferable technique from your own work or mark the technique as new practice.',
      pattern.build,
    ],
    validation: pattern.check,
    demo: 'Show the quoted requirement, the sample in use, and one validation result. Explain what you reused and what you built for the demo.',
    status: 'proposal_only',
    questions,
  };
}
