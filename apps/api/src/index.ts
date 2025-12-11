import "./utils/string.extensions";
import { createServer } from "./server";
import { createServerIO } from "./server_io";

const app = createServer();
const port = process.env.PORT || 3000;
const server = app.listen(port, () => {
  console.log(`api running on ${port}`);
});

// *** Websocket *** //
const io = createServerIO(server);
