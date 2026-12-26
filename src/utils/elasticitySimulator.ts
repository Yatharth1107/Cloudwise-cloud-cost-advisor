
import { SYSTEM_CONFIG } from "@/config/cloudConfig";

interface ElasticityInput {
  traffic: number[];
  instanceCapacity: number;
  hourlyCost: number;
}

export function simulateElasticity({
  traffic,
  instanceCapacity,
  hourlyCost,
}: ElasticityInput) {
  if (
    traffic.length !== 24 ||
    traffic.some((value) => !Number.isFinite(value) || value < 0) ||
    !Number.isFinite(instanceCapacity) ||
    instanceCapacity <= 0 ||
    !Number.isFinite(hourlyCost) ||
    hourlyCost < 0
  ) {
    throw new Error("Invalid elasticity simulation input.");
  }

  const utilization = SYSTEM_CONFIG.targetUtilization;
  const minimum = SYSTEM_CONFIG.minimumInstances;
  const delay = SYSTEM_CONFIG.scaleUpDelay;

  // Instances required to handle traffic at each hour.
  const requiredInstances = traffic.map((requests) =>
    Math.max(
      minimum,
      Math.ceil(requests / (instanceCapacity * utilization))
    )
  );

  // Fixed provisioning: enough instances for peak traffic all day.
  const fixedInstances = Math.max(...requiredInstances);

  const fixedCost = fixedInstances * hourlyCost * traffic.length;

  let elasticCost = 0;
  let totalRequiredInstanceHours = 0;
  let totalProvisionedInstanceHours = 0;
  let totalElasticWaste = 0;
  let slaBreachHours = 0;

  const hourlyResults = traffic.map((requests, hour) => {
    const required = requiredInstances[hour];

    // Scaling up takes the configured number of hours.
    // Scaling down happens immediately.
    const previousRequired =
      hour - delay >= 0
        ? requiredInstances[hour - delay]
        : minimum;

    const provisioned = Math.max(
      minimum,
      Math.min(required, previousRequired)
    );

    const capacity = provisioned * instanceCapacity * utilization;

    const slaBreached = requests > capacity;

    if (slaBreached) {
      slaBreachHours++;
    }

    totalRequiredInstanceHours += required;
    totalProvisionedInstanceHours += provisioned;

    totalElasticWaste += Math.max(0, provisioned - required);

    elasticCost += provisioned * hourlyCost;

    return {
      hour,
      requests,
      requiredInstances: required,
      provisionedInstances: provisioned,
      capacity,
      slaBreached,
    };
  });

  const fixedWastePercent =
    fixedInstances > 0
      ? ((fixedInstances * traffic.length - totalRequiredInstanceHours) /
          (fixedInstances * traffic.length)) *
        100
      : 0;

  const elasticWastePercent =
    totalProvisionedInstanceHours > 0
      ? (totalElasticWaste / totalProvisionedInstanceHours) * 100
      : 0;

  const moneySaved = fixedCost - elasticCost;

  return {
    hourlyResults,
    fixedInstances,
    fixedCost,
    elasticCost,
    moneySaved,
    fixedWastePercent: Number(fixedWastePercent.toFixed(2)),
    elasticWastePercent: Number(elasticWastePercent.toFixed(2)),
    slaBreachHours,
    totalRequiredInstanceHours,
    totalProvisionedInstanceHours,
  };
}
