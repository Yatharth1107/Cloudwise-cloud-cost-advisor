
export const SYSTEM_CONFIG = {
  targetUtilization: 0.70,
  minimumInstances: 1,
  scaleUpDelay: 1,
  hoursPerMonth: 720,
};

export const CLOUD_RATES = {
  iaas: {
    small: {
      vcpu: 2,
      ram: 4,
      capacity: 100,
      hourlyCost: 4,
    },
    medium: {
      vcpu: 4,
      ram: 8,
      capacity: 200,
      hourlyCost: 8,
    },
    large: {
      vcpu: 8,
      ram: 16,
      capacity: 400,
      hourlyCost: 16,
    },
    reservedDiscount: 0.40,
  },

  paas: {
    capacity: 150,
    hourlyCost: 6,
  },

  saas: {
    monthlyCostPerUser: 150,
  },

  onPremise: {
    initialCost: 240000,
    usefulLifeMonths: 36,
    monthlyMaintenance: 3000,
  },

  storage: {
    costPerGB: 2,
  },

  dataTransfer: {
    costPerGB: 5,
  },
};
