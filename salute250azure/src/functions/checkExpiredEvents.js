const { app } = require("@azure/functions");
const { CosmosClient } = require("@azure/cosmos");
const endpoint = process.env.COSMOS_ENDPOINT;
const key = process.env.COSMOS_KEY;
const client = new CosmosClient({ endpoint, key });
const database = client.database("Events");
const container = database.container("data");

app.http("checkExpiredEvents", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(`Http function processed request for url "${request.url}"`);

    const now = new Date();

    try {
      // Query all events (optionally restrict by approved != 'passed')
      const query = `SELECT * FROM c WHERE c.approved != "passed"`;
      const { resources: events } = await container.items
        .query(query)
        .fetchAll();

      for (const evt of events) {
        let endDate;

        // Single-date event → dateTime is string
        if (evt.isSingleDate) {
          endDate = new Date(evt.dateTime);
        }
        // Multi-date event → dateTime[1] is end date
        else if (Array.isArray(evt.dateTime)) {
          endDate = new Date(evt.dateTime[1]);
        }

        if (!endDate || isNaN(endDate)) {
          context.log(`Invalid date for event ${evt.id}, skipping.`);
          continue;
        }

        // Determine whether expired
        if (endDate < now) {
          evt.approved = "passed"; // <-- update field

          // Write back to Cosmos DB
          await container.items.upsert(evt);

          context.log(`Event ${evt.id} marked as passed`);
          return {
            status: 200 /* Defaults to 200 */,
            body: JSON.stringify("Done"),
          };
        }
      }
    } catch (err) {
      context.log.error("Error updating events:", err);
    }
  },
});
