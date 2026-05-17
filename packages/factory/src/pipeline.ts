import type { FactoryPipelineItem, TrinityState } from "@trinity/shared";
import { publishAgent } from "./publish";

const STAGES: FactoryPipelineItem["stage"][] = [
  "spec",
  "generate",
  "test",
  "redteam",
  "package",
  "publish",
];

const STAGE_PROGRESS: Record<FactoryPipelineItem["stage"], number> = {
  spec: 10,
  generate: 25,
  test: 50,
  redteam: 68,
  package: 85,
  publish: 100,
};

function agentIdFromPipelineId(pipelineId: string): string | null {
  if (!pipelineId.startsWith("pipe_")) return null;
  return pipelineId.slice(5);
}

export function advancePipelineItem(
  item: FactoryPipelineItem,
): FactoryPipelineItem {
  const stageIndex = STAGES.indexOf(item.stage);
  if (stageIndex < STAGES.length - 1) {
    const nextStage = STAGES[stageIndex + 1];
    return {
      ...item,
      stage: nextStage,
      progress: STAGE_PROGRESS[nextStage],
    };
  }
  return { ...item, progress: 100 };
}

export function advanceFactoryPipelines(state: TrinityState): TrinityState {
  if (state.pipeline.length === 0) return state;

  let next = { ...state };
  const remaining: FactoryPipelineItem[] = [];

  for (const item of state.pipeline) {
    const advanced = advancePipelineItem(item);

    if (advanced.progress >= 100 && advanced.stage === "publish") {
      const agentId = agentIdFromPipelineId(item.id);
      if (agentId) {
        const { nextState } = publishAgent(next, agentId);
        next = nextState;
        const agent = next.agents.find((a) => a.id === agentId);
        if (agent) {
          next.agents = next.agents.map((a) =>
            a.id === agentId
              ? { ...a, status: "deployed", updatedAt: new Date().toISOString() }
              : a,
          );
        }
        continue;
      }
    }

    if (advanced.progress < 100) {
      remaining.push(advanced);
    }
  }

  next.pipeline = remaining;
  next.orchestrator = {
    ...next.orchestrator,
    activeBuilds: remaining.length,
  };

  return next;
}
