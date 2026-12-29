const app = require("./app");
const { env, getConfigWarnings } = require("./config/env");

const warnings = getConfigWarnings();
if (warnings.length) {
  console.warn("[Saarthi Config Warnings]", warnings.join(" | "));
}

app.listen(env.PORT, () => {
  console.log(`Saarthi API listening on http://localhost:${env.PORT}`);
});
