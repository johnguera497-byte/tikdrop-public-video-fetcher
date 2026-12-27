import { defineSchedule, every, registerWorkflows } from "@lovable.dev/workflows-sdk";
import { providerHealth } from "./provider-health";

const providerHealthSchedule = defineSchedule({
  id: "provider-health-30m",
  workflow: providerHealth,
  cadence: every({ minutes: 30 }),
  timeZone: "UTC",
  input: {},
  overlapPolicy: "skip",
});

export default registerWorkflows({ workflows: [providerHealth], triggers: [providerHealthSchedule] });
