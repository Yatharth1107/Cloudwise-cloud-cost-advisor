import mongoose, { Schema, models, model } from "mongoose";

const ScenarioSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },

    users: {
      type: Number,
      required: true,
    },

    traffic: {
      type: [Number],
      required: true,
    },

    storage: {
      type: Number,
      required: true,
    },

    dataTransfer: {
      type: Number,
      required: true,
    },

    needsOSControl: {
      type: Boolean,
      required: true,
    },

    dataOnCampus: {
      type: Boolean,
      required: true,
    },
  },
  { timestamps: true }
);

const Scenario =
  models.Scenario || model("Scenario", ScenarioSchema);

export default Scenario;