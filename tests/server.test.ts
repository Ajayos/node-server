import SERVER from "../src";
import axios from "axios";

let server: SERVER;
let baseURL: string;

describe("@ajayos/server", () => {
  beforeAll(async () => {
    server = new SERVER({
      port: 0, // random free port
      cors: true,
      helmet: true,
      bodyParser: true,
    });

    server.get("/", (req, res) => {
      res.send("OK");
    });

    server.get("/json", (req, res) => {
      res.json({ status: "ok" });
    });

    server.start();

    // grab dynamic port
    const address = server.server.address();
    const port = typeof address === "object" && address ? address.port : 0;

    baseURL = `http://127.0.0.1:${port}`;
  });

  afterAll((done) => {
    server.server.close(done);
  });

  test("server starts and responds to GET /", async () => {
    const res = await axios.get(baseURL);
    expect(res.status).toBe(200);
    expect(res.data).toBe("OK");
  });

  test("JSON response works", async () => {
    const res = await axios.get(`${baseURL}/json`);
    expect(res.data).toEqual({ status: "ok" });
  });

  test("CORS headers are present", async () => {
    const res = await axios.get(baseURL);
    expect(res.headers).toHaveProperty("access-control-allow-origin");
  });

  test("Helmet headers are present", async () => {
    const res = await axios.get(baseURL);
    expect(res.headers).toHaveProperty("x-dns-prefetch-control");
  });

  test("memory usage returns expected shape", () => {
    const mem = server.getMemoryUsage();
    expect(mem).toHaveProperty("rss");
    expect(mem).toHaveProperty("heapUsed");
  });

  test("network interfaces returns object", () => {
    const nets = server.getActiveNetworkInterfaces();
    expect(typeof nets).toBe("object");
  });
});
