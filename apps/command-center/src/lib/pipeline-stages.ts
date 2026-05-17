import type { FactoryPipelineItem } from "@trinity/shared";

export const PIPELINE_STAGES: FactoryPipelineItem["stage"][] = [
  "spec",
  "generate",
  "test",
  "redteam",
  "package",
  "publish",
];

export const STAGE_META: Record<
  FactoryPipelineItem["stage"],
  { label: string; description: string }
> = {
  spec: {
    label: "Specification",
    description: "Policy check and agent brief drafted",
  },
  generate: {
    label: "Generate",
    description: "System prompt and runtime config built",
  },
  test: {
    label: "Test",
    description: "Smoke tests against quality gates",
  },
  redteam: {
    label: "Red team",
    description: "Safety and abuse scenarios evaluated",
  },
  package: {
    label: "Package",
    description: "Pricing, listing copy, and entitlements prepared",
  },
  publish: {
    label: "Publish",
    description: "Ready for marketplace — publish from Fleet",
  },
};

export function agentIdFromPipelineId(pipelineId: string): string | null {
  if (!pipelineId.startsWith("pipe_")) return null;
  return pipelineId.slice(5);
}

export function stageIndex(stage: FactoryPipelineItem["stage"]): number {
  return PIPELINE_STAGES.indexOf(stage);
}
