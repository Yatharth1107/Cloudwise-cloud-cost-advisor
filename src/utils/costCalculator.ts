
import { CLOUD_RATES, SYSTEM_CONFIG } from "@/config/cloudConfig";

interface Workload {
  users: number;
  traffic: number[];
  storage: number;
  dataTransfer: number;
}

export function calculateCosts(workload: Workload) {
  const { users, traffic, storage, dataTransfer } = workload;

  if (
    !Number.isInteger(users) ||
    users < 1 ||
    !Array.isArray(traffic) ||
    traffic.length !== 24 ||
    traffic.some(
      (value) =>
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0
    ) ||
    !Number.isFinite(storage) ||
    storage < 0 ||
    !Number.isFinite(dataTransfer) ||
    dataTransfer < 0
  ) {
    throw new Error("Invalid workload supplied to cost calculator.");
  }

  const utilization = SYSTEM_CONFIG.targetUtilization;
  const hours = SYSTEM_CONFIG.hoursPerMonth;
  const minimum = SYSTEM_CONFIG.minimumInstances;

  const peakTraffic = Math.max(...traffic);

  // Calculate instances needed for each IaaS size.
  const smallInstances = Math.max(
    minimum,
    Math.ceil(
      peakTraffic /
        (CLOUD_RATES.iaas.small.capacity * utilization)
    )
  );

  const mediumInstances = Math.max(
    minimum,
    Math.ceil(
      peakTraffic /
        (CLOUD_RATES.iaas.medium.capacity * utilization)
    )
  );

  const largeInstances = Math.max(
    minimum,
    Math.ceil(
      peakTraffic /
        (CLOUD_RATES.iaas.large.capacity * utilization)
    )
  );

  // Calculate monthly on-demand compute costs.
  const iaasOptions = [
    {
      name: "Small",
      cost: smallInstances * CLOUD_RATES.iaas.small.hourlyCost * hours,
      instances: smallInstances,
    },
    {
      name: "Medium",
      cost: mediumInstances * CLOUD_RATES.iaas.medium.hourlyCost * hours,
      instances: mediumInstances,
    },
    {
      name: "Large",
      cost: largeInstances * CLOUD_RATES.iaas.large.hourlyCost * hours,
      instances: largeInstances,
    },
  ];

  // Select the cheapest valid IaaS configuration.
  const selectedIaaS = iaasOptions.reduce((cheapest, current) =>
    current.cost < cheapest.cost ? current : cheapest
  );

  const onDemandIaaS = selectedIaaS.cost;

  // Reserved instances are billed for all 720 hours with a 40% discount.
  const reservedIaaS =
    selectedIaaS.instances *
    (selectedIaaS.cost / selectedIaaS.instances / hours) *
    hours *
    (1 - CLOUD_RATES.iaas.reservedDiscount);

  // PaaS monthly compute cost.
  const paasInstances = Math.max(
    minimum,
    Math.ceil(
      peakTraffic /
        (CLOUD_RATES.paas.capacity * utilization)
    )
  );

  const paasCost =
    paasInstances * CLOUD_RATES.paas.hourlyCost * hours;

  // SaaS monthly subscription cost.
  const saasCost =
    users * CLOUD_RATES.saas.monthlyCostPerUser;

  // On-premise monthly amortized cost.
  const onPremiseCost =
    CLOUD_RATES.onPremise.initialCost /
      CLOUD_RATES.onPremise.usefulLifeMonths +
    CLOUD_RATES.onPremise.monthlyMaintenance;

  // Additional monthly charges.
  const storageCost =
    storage * CLOUD_RATES.storage.costPerGB;

  const transferCost =
    dataTransfer * CLOUD_RATES.dataTransfer.costPerGB;

  const additionalCosts = storageCost + transferCost;

  return {
    onDemandIaaS: onDemandIaaS + additionalCosts,
    reservedIaaS: reservedIaaS + additionalCosts,
    paas: paasCost + additionalCosts,
    saas: saasCost + additionalCosts,
    onPremise: onPremiseCost + additionalCosts,

    breakdown: {
      storage: storageCost,
      dataTransfer: transferCost,
      peakTraffic,
      selectedIaaS: selectedIaaS.name,
      smallInstances,
      mediumInstances,
      largeInstances,
      paasInstances,

      compute: {
        onDemandIaaS,
        reservedIaaS,
        paas: paasCost,
        saas: saasCost,
        onPremise: onPremiseCost,
      },
    },
  };
}
