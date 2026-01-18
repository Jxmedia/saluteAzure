const { app } = require("@azure/functions");

app.timer("testTimer", {
  schedule: "0 0 0 * * *",
  handler: (myTimer, context) => {
    context.log("Timer function processed request.");
    context.log("please work");
  },
});
