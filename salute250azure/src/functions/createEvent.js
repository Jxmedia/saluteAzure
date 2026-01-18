const { app } = require("@azure/functions");
const { CosmosClient } = require("@azure/cosmos");
const endpoint = process.env.COSMOS_ENDPOINT;
const key = process.env.COSMOS_KEY;
const client = new CosmosClient({ endpoint, key });
const database = client.database("Events");
const container = database.container("data");

app.http("createEvent", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(`Http function processed request for url "${request.url}"`);

    const data = await request.json();
    context.log(data, "data");
    //
    // Creation Date - azure edits date based on updates
    //
    const today = new Date();
    const day = String(today.getDate()).padStart(2, "0");
    const month = String(today.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = today.getFullYear();
    //
    //
    //
    const newDocument = {
      ...data,
      SAAID: (Date.now() % 10000000000) + Math.floor(Math.random() * 1000),
      created: `${year}-${month}-${day}`,
      approved: false,
    };
    const creation = await container.items.create(newDocument);

    context.log(creation, "creation");

    return {
      // status: 200, /* Defaults to 200 */
      body: JSON.stringify(await creation.resource.id),
    };
  },
});
