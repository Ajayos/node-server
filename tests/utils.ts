import axios from "axios";

export async function waitForServer(url: string, retries = 10): Promise<void> {
  for (let i = 0; i < retries; i++) {
    try {
      await axios.get(url);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error("Server did not start in time");
}
