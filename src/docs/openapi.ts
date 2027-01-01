import { authOpenApiSpec } from "./auth.openapi.js";
import { modulePaths, moduleSchemas, moduleTags } from "./modules.openapi.js";

export const fullOpenApiSpec = {
  ...authOpenApiSpec,
  info: {
    title: "BookNBeyond Backend API",
    version: "1.0.0",
    description:
      "Complete REST API documentation for Auth, Vendor KYC/Payout/Bookings, Admin Review, Listings, Availability, Search, Itineraries, and Live Tracking.",
  },
  tags: [...authOpenApiSpec.tags, ...moduleTags],
  components: {
    ...authOpenApiSpec.components,
    schemas: {
      ...authOpenApiSpec.components.schemas,
      ...moduleSchemas,
    },
  },
  paths: {
    ...authOpenApiSpec.paths,
    ...modulePaths,
  },
} as const;
