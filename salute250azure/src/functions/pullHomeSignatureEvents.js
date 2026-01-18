const { app } = require("@azure/functions");
const { CosmosClient } = require("@azure/cosmos");
const endpoint = process.env.COSMOS_ENDPOINT;
const key = process.env.COSMOS_KEY;
const client = new CosmosClient({ endpoint, key });
const database = client.database("Events");
const container = database.container("data");

app.http("pullHomeSignatureEvents", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    ////////pull items///
    //
    //
    //
    const querySpec = {
      query:
        "SELECT * FROM c WHERE c.eventTier = @tier AND c.approved = true ORDER BY c._created DESC", // Query to select all items from the container
      parameters: [{ name: "@tier", value: "Signature" }],
    };

    const documents = await container.items.query(querySpec).fetchAll();

    // return { body: `Hello, ${name}!` };

    return {
      // status: 200, /* Defaults to 200 */
      body: JSON.stringify(await documents.resources),
    };
  },
});
