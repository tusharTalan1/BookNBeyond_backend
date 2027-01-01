export const moduleTags = [
  { name: "Vendor", description: "Vendor KYC application, payout onboarding, and incoming bookings" },
  { name: "Admin", description: "Region-scoped vendor KYC review and audit actions" },
  { name: "Listings", description: "Vendor inventory CRUD and room management" },
  { name: "Availability", description: "Real-time listing availability queries" },
  { name: "Search", description: "Unified destination search across stays, buses, cabs, and packages" },
  { name: "Itineraries", description: "Tour package booking, multi-leg checkout, and partial-failure recovery" },
  { name: "Tracking", description: "Live cab and bus tracking over REST and Socket.IO" },
] as const;

export const moduleSchemas = {
  VendorPayoutRequest: {
    oneOf: [
      {
        type: "object",
        required: ["method", "accountHolderName", "ifscCode", "accountNumber", "otp"],
        properties: {
          method: { type: "string", enum: ["BANK_ACCOUNT"] },
          accountHolderName: { type: "string", minLength: 2, maxLength: 100 },
          ifscCode: { type: "string", example: "HDFC0001234" },
          accountNumber: { type: "string", example: "50100123456789" },
          otp: { type: "string", pattern: "^\\d{6}$", example: "123456" },
        },
      },
      {
        type: "object",
        required: ["method", "accountHolderName", "upiId", "otp"],
        properties: {
          method: { type: "string", enum: ["UPI"] },
          accountHolderName: { type: "string", minLength: 2, maxLength: 100 },
          upiId: { type: "string", example: "vendor@okaxis" },
          otp: { type: "string", pattern: "^\\d{6}$", example: "123456" },
        },
      },
    ],
  },
  RejectApplicationRequest: {
    type: "object",
    required: ["rejectionReason"],
    properties: {
      rejectionReason: { type: "string", minLength: 10, maxLength: 500 },
    },
  },
  CreateListingRequest: {
    type: "object",
    required: ["type", "title", "description", "city", "state"],
    properties: {
      type: { type: "string", enum: ["ACCOMMODATION", "BUS", "CAB", "PACKAGE"] },
      title: { type: "string", minLength: 3, maxLength: 160, example: "Pine View Resort" },
      description: { type: "string", minLength: 10, maxLength: 5000 },
      city: { type: "string", example: "Manali" },
      state: { type: "string", example: "Himachal Pradesh" },
      images: { type: "array", items: { type: "string", format: "uri" } },
      isActive: { type: "boolean", default: true },
      accommodationType: { type: "string", example: "Resort" },
      roomTypes: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            capacity: { type: "integer" },
            totalRooms: { type: "integer" },
            pricePerNight: { type: "integer" },
          },
        },
      },
      operatorName: { type: "string" },
      busType: { type: "string" },
      sourceCity: { type: "string" },
      destinationCity: { type: "string" },
      departureTime: { type: "string", format: "date-time" },
      arrivalTime: { type: "string", format: "date-time" },
      seats: {
        type: "array",
        items: {
          type: "object",
          properties: {
            seatNumber: { type: "string" },
            seatClass: { type: "string" },
            price: { type: "integer" },
          },
        },
      },
      vehicleType: { type: "string" },
      seatingCapacity: { type: "integer" },
      baseFare: { type: "integer" },
      perKmRate: { type: "integer" },
      durationDays: { type: "integer" },
      startDate: { type: "string", format: "date-time" },
      endDate: { type: "string", format: "date-time" },
      maxGroupSize: { type: "integer" },
      pricePerPerson: { type: "integer" },
    },
  },
  UpdateListingRequest: {
    type: "object",
    properties: {
      title: { type: "string", minLength: 3, maxLength: 160 },
      description: { type: "string", minLength: 10, maxLength: 5000 },
      city: { type: "string" },
      state: { type: "string" },
      isActive: { type: "boolean" },
      isAvailable: { type: "boolean" },
    },
  },
  UpdateRoomTypeRequest: {
    type: "object",
    properties: {
      name: { type: "string", minLength: 2, maxLength: 100 },
      capacity: { type: "integer", minimum: 1, maximum: 20 },
      totalRooms: { type: "integer", minimum: 0, maximum: 500 },
      pricePerNight: { type: "integer", minimum: 1 },
      amenities: { type: "array", items: { type: "string" } },
    },
  },
  ItineraryLegInput: {
    type: "object",
    required: ["listingId"],
    properties: {
      listingId: { type: "string", format: "uuid" },
      quantity: { type: "integer", minimum: 1, maximum: 20, default: 1 },
      startDate: { type: "string", format: "date-time" },
      endDate: { type: "string", format: "date-time" },
      selectedRoomTypeId: { type: "string", format: "uuid" },
      selectedSeatIds: { type: "array", items: { type: "string", format: "uuid" } },
    },
  },
  CreateItineraryRequest: {
    type: "object",
    required: ["title", "legs"],
    properties: {
      title: { type: "string", minLength: 2, maxLength: 160, example: "Manali Winter Trip" },
      idempotencyKey: { type: "string" },
      legs: {
        type: "array",
        minItems: 1,
        items: { $ref: "#/components/schemas/ItineraryLegInput" },
      },
    },
  },
  CreateTrackingRequest: {
    type: "object",
    required: ["listingId"],
    properties: {
      listingId: { type: "string", format: "uuid" },
      bookingRef: { type: "string" },
      etaMinutes: { type: "integer", minimum: 0 },
      checkpoints: {
        type: "array",
        items: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string" },
            stage: { type: "string" },
            latitude: { type: "number" },
            longitude: { type: "number" },
            scheduledAt: { type: "string", format: "date-time" },
          },
        },
      },
    },
  },
  UpdateLocationRequest: {
    type: "object",
    required: ["latitude", "longitude"],
    properties: {
      latitude: { type: "number", minimum: -90, maximum: 90, example: 32.2432 },
      longitude: { type: "number", minimum: -180, maximum: 180, example: 77.1892 },
      etaMinutes: { type: "integer", minimum: 0, example: 45 },
    },
  },
} as const;

export const modulePaths = {
  "/vendor/applications": {
    post: {
      tags: ["Vendor"],
      summary: "Submit vendor KYC application (multipart/form-data)",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              required: ["document", "gstin", "addressLine", "city"],
              properties: {
                document: { type: "string", format: "binary" },
                gstin: { type: "string", minLength: 15, maxLength: 15 },
                addressLine: { type: "string" },
                city: { type: "string" },
                postalCode: { type: "string" },
                idempotencyKey: { type: "string" },
              },
            },
          },
        },
      },
      responses: {
        "201": { description: "Application submitted" },
        "400": { description: "Validation or GSTIN error" },
        "401": { description: "Unauthorized" },
      },
    },
  },
  "/vendor/payout": {
    get: {
      tags: ["Vendor"],
      summary: "Get masked vendor payout account",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { description: "Payout account details" },
        "401": { description: "Unauthorized" },
      },
    },
    put: {
      tags: ["Vendor"],
      summary: "Set or update vendor payout account (OTP verified)",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/VendorPayoutRequest" },
          },
        },
      },
      responses: {
        "200": { description: "Payout account saved and verified" },
        "400": { description: "Invalid OTP or IFSC" },
        "401": { description: "Unauthorized" },
      },
    },
  },
  "/vendor/payout/otp": {
    post: {
      tags: ["Vendor"],
      summary: "Request email OTP to verify vendor payout setup",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { description: "OTP sent" },
        "429": { description: "Cooldown active" },
      },
    },
  },
  "/vendor/bookings": {
    get: {
      tags: ["Vendor"],
      summary: "List incoming bookings for authenticated vendor",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "status", in: "query", schema: { type: "string", enum: ["RESERVED", "CONFIRMED", "FAILED", "SWAPPED", "CANCELLED", "COMPLETED"] } },
        { name: "category", in: "query", schema: { type: "string", enum: ["ACCOMMODATION", "BUS", "CAB", "PACKAGE"] } },
        { name: "page", in: "query", schema: { type: "integer", default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
      ],
      responses: {
        "200": { description: "Paginated vendor bookings" },
        "401": { description: "Unauthorized" },
      },
    },
  },
  "/vendor/bookings/{legId}/complete": {
    post: {
      tags: ["Vendor"],
      summary: "Mark confirmed booking leg completed and release escrow",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "legId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Booking completed" },
        "400": { description: "Invalid booking status" },
        "403": { description: "Forbidden" },
        "404": { description: "Booking leg not found" },
      },
    },
  },
  "/admin/vendor-applications": {
    get: {
      tags: ["Admin"],
      summary: "List vendor applications in admin's assigned regions",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "status", in: "query", schema: { type: "string", enum: ["PENDING", "VERIFIED", "REJECTED"] } },
        { name: "cursor", in: "query", schema: { type: "string", format: "uuid" } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
      ],
      responses: {
        "200": { description: "Vendor applications queue" },
        "403": { description: "Forbidden" },
      },
    },
  },
  "/admin/vendor-applications/{id}": {
    get: {
      tags: ["Admin"],
      summary: "Get vendor application details and signed document URL",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Application details" },
        "404": { description: "Not found" },
      },
    },
  },
  "/admin/vendor-applications/{id}/approve": {
    post: {
      tags: ["Admin"],
      summary: "Approve vendor KYC application",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Application approved" },
        "404": { description: "Not found" },
      },
    },
  },
  "/admin/vendor-applications/{id}/reject": {
    post: {
      tags: ["Admin"],
      summary: "Reject vendor KYC application",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/RejectApplicationRequest" },
          },
        },
      },
      responses: {
        "200": { description: "Application rejected" },
        "400": { description: "Validation error" },
      },
    },
  },
  "/listings": {
    post: {
      tags: ["Listings"],
      summary: "Create a listing (KYC-verified vendor only)",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateListingRequest" },
          },
        },
      },
      responses: {
        "201": { description: "Listing created" },
        "403": { description: "Vendor not KYC-verified or service not enabled" },
      },
    },
  },
  "/listings/me": {
    get: {
      tags: ["Listings"],
      summary: "List vendor's own listings",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "type", in: "query", schema: { type: "string", enum: ["ACCOMMODATION", "BUS", "CAB", "PACKAGE"] } },
        { name: "isActive", in: "query", schema: { type: "string", enum: ["true", "false"] } },
        { name: "page", in: "query", schema: { type: "integer", default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
      ],
      responses: {
        "200": { description: "Vendor listings" },
      },
    },
  },
  "/listings/{id}": {
    get: {
      tags: ["Listings"],
      summary: "Get public listing details",
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Listing details" },
        "404": { description: "Listing not found" },
      },
    },
    patch: {
      tags: ["Listings"],
      summary: "Update listing owned by vendor",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateListingRequest" },
          },
        },
      },
      responses: {
        "200": { description: "Listing updated" },
        "403": { description: "Forbidden" },
      },
    },
    delete: {
      tags: ["Listings"],
      summary: "Delete listing owned by vendor",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Listing deleted" },
        "403": { description: "Forbidden" },
      },
    },
  },
  "/listings/{id}/rooms/{roomId}": {
    patch: {
      tags: ["Listings"],
      summary: "Update room type pricing or inventory for an accommodation listing",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "roomId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateRoomTypeRequest" },
          },
        },
      },
      responses: {
        "200": { description: "Room type updated" },
        "403": { description: "Forbidden" },
        "404": { description: "Not found" },
      },
    },
  },
  "/listings/{id}/availability": {
    get: {
      tags: ["Availability"],
      summary: "Query real-time availability for a listing",
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "startDate", in: "query", schema: { type: "string", format: "date" } },
        { name: "endDate", in: "query", schema: { type: "string", format: "date" } },
      ],
      responses: {
        "200": { description: "Availability summary" },
        "400": { description: "Invalid or missing date range" },
        "404": { description: "Listing not found" },
      },
    },
  },
  "/search": {
    get: {
      tags: ["Search"],
      summary: "Unified destination search across accommodations, buses, cabs, and packages",
      parameters: [
        { name: "type", in: "query", schema: { type: "string", enum: ["ALL", "ACCOMMODATION", "BUS", "CAB", "PACKAGE"], default: "ALL" } },
        { name: "source", in: "query", schema: { type: "string" } },
        { name: "destination", in: "query", schema: { type: "string" } },
        { name: "q", in: "query", schema: { type: "string" } },
        { name: "date", in: "query", schema: { type: "string", format: "date" } },
        { name: "guests", in: "query", schema: { type: "integer", minimum: 1 } },
        { name: "minPrice", in: "query", schema: { type: "integer", minimum: 0 } },
        { name: "maxPrice", in: "query", schema: { type: "integer", minimum: 0 } },
        { name: "minRating", in: "query", schema: { type: "number", minimum: 0, maximum: 5 } },
        { name: "sortBy", in: "query", schema: { type: "string", enum: ["price_asc", "price_desc", "rating_desc", "newest"], default: "rating_desc" } },
        { name: "page", in: "query", schema: { type: "integer", default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
      ],
      responses: {
        "200": { description: "Grouped or paginated search results" },
        "400": { description: "Validation error" },
      },
    },
  },
  "/itineraries": {
    post: {
      tags: ["Itineraries"],
      summary: "Reserve a tour package or multi-leg itinerary atomically",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateItineraryRequest" },
          },
        },
      },
      responses: {
        "201": { description: "Itinerary reserved (10m hold)" },
        "200": { description: "Idempotent replay returned existing itinerary" },
        "409": { description: "Seats, rooms, cab, or package slots unavailable" },
      },
    },
    get: {
      tags: ["Itineraries"],
      summary: "List traveller's itineraries",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "status", in: "query", schema: { type: "string", enum: ["RESERVED", "CONFIRMED", "PARTIALLY_FAILED", "CANCELLED", "COMPLETED"] } },
        { name: "page", in: "query", schema: { type: "integer", default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
      ],
      responses: {
        "200": { description: "Paginated itineraries" },
      },
    },
  },
  "/itineraries/{id}": {
    get: {
      tags: ["Itineraries"],
      summary: "Get itinerary details with all legs",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Itinerary details" },
        "404": { description: "Not found" },
      },
    },
  },
  "/itineraries/{id}/confirm": {
    post: {
      tags: ["Itineraries"],
      summary: "Confirm reserved itinerary and hold escrow per leg",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: { paymentRef: { type: "string" } },
            },
          },
        },
      },
      responses: {
        "200": { description: "Itinerary confirmed" },
      },
    },
  },
  "/itineraries/{id}/legs/{legId}/fail": {
    post: {
      tags: ["Itineraries"],
      summary: "Mark a single leg failed and release its inventory",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "legId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["failureReason"],
              properties: { failureReason: { type: "string", minLength: 3, maxLength: 500 } },
            },
          },
        },
      },
      responses: {
        "200": { description: "Leg marked failed" },
      },
    },
  },
  "/itineraries/{id}/legs/{legId}/swap": {
    post: {
      tags: ["Itineraries"],
      summary: "Swap a failed leg with a replacement listing",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "legId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ItineraryLegInput" },
          },
        },
      },
      responses: {
        "200": { description: "Failed leg swapped" },
      },
    },
  },
  "/itineraries/{id}/legs/{legId}/cancel": {
    post: {
      tags: ["Itineraries"],
      summary: "Cancel a single leg and trigger partial refund/release",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        { name: "legId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Leg cancelled" },
      },
    },
  },
  "/tracking": {
    post: {
      tags: ["Tracking"],
      summary: "Initialize live tracking session for a BUS or CAB listing",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/CreateTrackingRequest" },
          },
        },
      },
      responses: {
        "201": { description: "Tracking session created" },
      },
    },
  },
  "/tracking/{id}": {
    get: {
      tags: ["Tracking"],
      summary: "Get tracking timeline, current GPS coordinates, and ETA",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      responses: {
        "200": { description: "Tracking session details" },
        "404": { description: "Not found" },
      },
    },
  },
  "/tracking/{id}/location": {
    patch: {
      tags: ["Tracking"],
      summary: "Update live vehicle GPS coordinates and ETA (broadcasts tracking:location)",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/UpdateLocationRequest" },
          },
        },
      },
      responses: {
        "200": { description: "Location updated" },
      },
    },
  },
  "/tracking/{id}/advance": {
    post: {
      tags: ["Tracking"],
      summary: "Advance to next stop/ride stage (broadcasts tracking:milestone or tracking:completed)",
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
      ],
      requestBody: {
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                etaMinutes: { type: "integer", minimum: 0 },
                latitude: { type: "number" },
                longitude: { type: "number" },
              },
            },
          },
        },
      },
      responses: {
        "200": { description: "Milestone advanced" },
      },
    },
  },
} as const;
