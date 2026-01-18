const { app } = require("@azure/functions");
const { CosmosClient } = require("@azure/cosmos");
const endpoint = process.env.COSMOS_ENDPOINT;
const key = process.env.COSMOS_KEY;
const client = new CosmosClient({ endpoint, key });
const database = client.database("Events");
const container = database.container("data");

app.http("deleteEvent", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(`Http function processed request for url "${request.url}"`);

    const data = await request.json();
    context.log(data, "data");
    //
    //
    context.log(data.eventID, "param order id");

    ////////pull items///
    //
    //
    const documents = await container.items
      .query({
        query: "SELECT * FROM c WHERE c.id = @id",
        parameters: [{ name: "@id", value: data.eventID }],
      })
      .fetchAll();

    context.log("Fetched items:", documents);

    const deleteResult = await container.item(eventID, eventID).delete();

    return {
      // status: 200, /* Defaults to 200 */
      body: JSON.stringify(await result.resource),
    };
  },
});
