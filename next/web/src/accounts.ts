import type { components } from "./generated/directory";
export type Protocol = "smtp" | "imap";
type Connection = Omit<
  components["schemas"]["Connection"],
  "password" | "port"
> & {
  port: string;
  status: "passed" | "failed" | "pending";
  credential: boolean;
  checked: string;
};
export type Account = Record<Protocol, Connection> & {
  email: string;
  name: string;
  active: boolean;
};
export function sample(
  email: string,
  name: string,
  status: "new" | "error" | "ready",
  time = "",
): Account {
  function connection(k: Protocol): Connection {
    const smtp = k === "smtp";
    return {
      host: email ? k + ".example" : "",
      port: smtp ? "587" : "993",
      tls: smtp ? "starttls" : "implicit",
      username: email,
      status:
        status === "new"
          ? "pending"
          : smtp || status === "ready"
            ? "passed"
            : "failed",
      credential: status === "ready" || (status === "error" && smtp),
      checked: time,
    };
  }
  return {
    email,
    name,
    active: status === "ready",
    smtp: connection("smtp"),
    imap: connection("imap"),
  };
}
