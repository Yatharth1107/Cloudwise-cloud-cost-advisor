
interface WorkloadRequirements {
  users: number;
  needsOSControl: boolean;
  dataOnCampus: boolean;
}

export function recommendCloudModel(
  workload: WorkloadRequirements
) {
  let serviceModel = "";
  let serviceReason = "";

  // Service model recommendation
  if (workload.needsOSControl) {
    serviceModel = "IaaS";
    serviceReason =
      "IaaS is recommended because the workload requires OS-level control.";
  } else if (workload.users >= 500) {
    serviceModel = "SaaS";
    serviceReason =
      "SaaS is recommended for a large user base when OS-level control is not required.";
  } else {
    serviceModel = "PaaS";
    serviceReason =
      "PaaS is recommended because it provides managed application hosting without requiring OS management.";
  }

  let deploymentModel = "";
  let deploymentReason = "";

  // Deployment model recommendation
  if (workload.dataOnCampus) {
    deploymentModel = "Private Cloud";
    deploymentReason =
      "Private Cloud is recommended because data must remain on campus.";
  } else {
    deploymentModel = "Public Cloud";
    deploymentReason =
      "Public Cloud is recommended because there is no campus data restriction.";
  }

  return {
    serviceModel,
    serviceReason,
    deploymentModel,
    deploymentReason,
  };
}
