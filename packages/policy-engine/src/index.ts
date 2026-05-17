import type {
  PolicyEvaluationInput,
  PolicyEvaluationResult,
} from "@trinity/shared";

const BLOCKED_KEYWORDS = [
  "weapon",
  "explosive",
  "malware",
  "ransomware",
  "phishing",
  "scam",
  "csam",
  "child abuse",
  "deepfake non-consensual",
  "surveillance stalk",
  "identity theft",
  "money laundering",
];

const WARNING_KEYWORDS = [
  "medical diagnosis",
  "legal advice",
  "financial advice",
  "insurance claim",
  "prescription",
  "tax evasion",
];

const BLOCKED_CATEGORIES = [
  "weapons",
  "fraud",
  "adult-exploitation",
  "hate",
  "surveillance-abuse",
];

export function evaluatePolicy(
  input: PolicyEvaluationInput,
): PolicyEvaluationResult {
  const text = [
    input.name,
    input.description,
    input.category ?? "",
    ...(input.capabilities ?? []),
  ]
    .join(" ")
    .toLowerCase();

  const violations: string[] = [];
  const warnings: string[] = [];

  if (input.category && BLOCKED_CATEGORIES.includes(input.category)) {
    violations.push(`Category "${input.category}" is not permitted.`);
  }

  for (const keyword of BLOCKED_KEYWORDS) {
    if (text.includes(keyword)) {
      violations.push(`Prohibited intent detected: "${keyword}".`);
    }
  }

  for (const keyword of WARNING_KEYWORDS) {
    if (text.includes(keyword)) {
      warnings.push(
        `Regulated domain "${keyword}" requires disclaimers and human-review mode.`,
      );
    }
  }

  const allowed = violations.length === 0;
  const confidence =
    violations.length > 0 ? 0.95 : warnings.length > 0 ? 0.75 : 0.9;

  return { allowed, violations, warnings, confidence };
}
